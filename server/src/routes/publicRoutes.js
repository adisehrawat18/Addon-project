import crypto from 'node:crypto';
import { Router } from 'express';
import { Event } from '../models/Event.js';
import { Organization } from '../models/Organization.js';
import { Registration } from '../models/Registration.js';
import { EmailLog } from '../models/EmailLog.js';
import { optionalOrg } from '../middleware/auth.js';
import { publicRegisterLimiter } from '../middleware/rateLimit.js';
import { persistUploadedFile, uploadParticipantFiles } from '../middleware/upload.js';
import { generateTicketQrDataUrl } from '../services/qrService.js';
import { sendRegistrationConfirmationEmail } from '../services/emailService.js';
import { validateDynamicSubmission } from '../utils/validateDynamicForm.js';

const router = Router();

function computeAvailability(event) {
  const now = new Date();
  const totalRemaining = Math.max(0, (event.maxRegistrations || 0) - (event.totalRegistrations || 0));

  const categories = (event.ticketCategories || []).map((cat) => ({
    _id: cat._id,
    name: cat.name,
    description: cat.description,
    badge: cat.badge,
    quantity: cat.quantity,
    registeredCount: cat.registeredCount,
    remainingSeats: Math.max(0, cat.quantity - cat.registeredCount),
    perks: cat.perks || [],
  }));

  const anyCategorySeats = categories.some((c) => c.remainingSeats > 0);
  let canRegister = true;
  let availabilityReason = 'Registrations open';

  if (event.status === 'draft') {
    canRegister = false;
    availabilityReason = 'Preview Mode — Event is not published yet';
  } else if (event.status === 'closed') {
    canRegister = false;
    availabilityReason = 'Registrations closed by organizer';
  } else if (event.status === 'cancelled') {
    canRegister = false;
    availabilityReason = 'This event has been cancelled';
  } else if (event.status === 'taken_down') {
    canRegister = false;
    availabilityReason = 'This event has been removed';
  } else if (event.registrationStartDate && now < new Date(event.registrationStartDate)) {
    canRegister = false;
    availabilityReason = `Registrations open on ${new Date(event.registrationStartDate).toLocaleString()}`;
  } else if (event.registrationEndDate && now > new Date(event.registrationEndDate)) {
    canRegister = false;
    availabilityReason = 'Registration deadline has passed';
  } else if (totalRemaining <= 0 || !anyCategorySeats) {
    canRegister = false;
    availabilityReason = 'All seats are sold out';
  }

  return {
    canRegister,
    availabilityReason,
    totalSeatsRemaining: totalRemaining,
    categories,
  };
}

function generateRegistrationCode() {
  const year = new Date().getFullYear();
  const token = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `STG-${year}-${token}`;
}

router.get('/events', async (_req, res, next) => {
  try {
    const events = await Event.find({ status: 'published' })
      .sort({ date: 1 })
      .populate('organizationId', 'name logoUrl isActive');

    const visibleEvents = events
      .filter((ev) => ev.organizationId && ev.organizationId.isActive !== false)
      .map((ev) => {
        const availability = computeAvailability(ev);
        return {
          _id: ev._id,
          name: ev.name,
          slug: ev.slug,
          description: ev.description,
          category: ev.category,
          date: ev.date,
          endDate: ev.endDate,
          startTime: ev.startTime,
          endTime: ev.endTime,
          mode: ev.mode,
          venue: ev.venue,
          media: ev.media,
          landingPage: {
            template: ev.landingPage?.template,
            theme: ev.landingPage?.theme,
          },
          organization: {
            name: ev.organizationId.name,
            logoUrl: ev.organizationId.logoUrl,
          },
          availability,
        };
      });

    res.json({ events: visibleEvents });
  } catch (err) {
    next(err);
  }
});

router.get('/events/:slug', optionalOrg, async (req, res, next) => {
  try {
    const event = await Event.findOne({ slug: String(req.params.slug).toLowerCase() }).populate(
      'organizationId',
      'name email phone logoUrl description isActive'
    );

    if (!event) {
      return res.status(404).json({ message: 'Event not found.' });
    }

    const isOwner =
      req.org && event.organizationId && event.organizationId._id.toString() === req.org._id.toString();

    if (event.status === 'taken_down') {
      return res.status(410).json({
        message: 'This event has been taken down by platform administration.',
        reason: event.takedownReason,
      });
    }

    if (event.organizationId && !event.organizationId.isActive && !isOwner) {
      return res.status(404).json({ message: 'Event is currently unavailable.' });
    }

    if (event.status === 'draft' && !isOwner) {
      return res.status(404).json({ message: 'This event is not published yet.' });
    }

    const availability = computeAvailability(event);
    res.json({
      event,
      organization: event.organizationId,
      availability,
      isOwnerPreview: event.status === 'draft' && isOwner,
    });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/events/:slug/register',
  publicRegisterLimiter,
  uploadParticipantFiles.any(),
  async (req, res, next) => {
    try {
      const event = await Event.findOne({ slug: String(req.params.slug).toLowerCase() });
      if (!event) {
        return res.status(404).json({ message: 'Event not found.' });
      }

      const org = await Organization.findById(event.organizationId);
      if (!org || !org.isActive) {
        return res.status(403).json({ message: 'This event organization is currently inactive.' });
      }

      const availability = computeAvailability(event);
      if (!availability.canRegister) {
        return res.status(409).json({ message: availability.availabilityReason });
      }

      const ticketCategoryId = req.body.ticketCategoryId;
      if (!ticketCategoryId) {
        return res.status(400).json({ message: 'Please select a ticket category.' });
      }

      const chosenCat = event.ticketCategories.id(ticketCategoryId);
      if (!chosenCat) {
        return res.status(400).json({ message: 'Selected ticket category does not exist.' });
      }

      // Parse dynamic answers (JSON string when multipart/form-data is used, or plain object)
      let rawAnswers = req.body.answers;
      if (typeof rawAnswers === 'string') {
        try {
          rawAnswers = JSON.parse(rawAnswers);
        } catch {
          return res.status(400).json({ message: 'Invalid registration payload format.' });
        }
      }
      if (!rawAnswers || typeof rawAnswers !== 'object') {
        rawAnswers = { ...req.body };
        delete rawAnswers.ticketCategoryId;
      }

      const filesByFieldId = new Map();
      for (const file of req.files || []) {
        await persistUploadedFile(file, 'participants');
        const cleanField = file.fieldname.replace(/^file_/, '');
        filesByFieldId.set(cleanField, file);
      }

      const validation = validateDynamicSubmission(
        event.formFields,
        rawAnswers,
        filesByFieldId
      );

      if (!validation.isValid) {
        const firstErr = Object.values(validation.fieldErrors)[0];
        return res.status(400).json({
          message: firstErr || 'Please review highlighted registration fields.',
          fieldErrors: validation.fieldErrors,
        });
      }

      const participantEmail =
        validation.participantEmail || String(req.body.fallbackEmail || '').trim().toLowerCase();
      const participantName =
        validation.participantName ||
        String(req.body.fallbackName || '').trim() ||
        'Event Attendee';
      const participantPhone =
        validation.participantPhone || String(req.body.fallbackPhone || '').trim();

      if (!participantEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(participantEmail)) {
        return res.status(400).json({
          message: 'A valid email address is required to issue your pass.',
        });
      }

      // Atomic conditional seat reservation to prevent overselling under concurrent requests
      const reservedEvent = await Event.findOneAndUpdate(
        {
          _id: event._id,
          status: 'published',
          totalRegistrations: { $lt: event.maxRegistrations },
          ticketCategories: {
            $elemMatch: {
              _id: chosenCat._id,
              registeredCount: { $lt: chosenCat.quantity },
            },
          },
        },
        {
          $inc: {
            totalRegistrations: 1,
            'ticketCategories.$.registeredCount': 1,
          },
        },
        { new: true }
      );

      if (!reservedEvent) {
        return res.status(409).json({
          message: `Sorry, "${chosenCat.name}" or overall event capacity just sold out.`,
        });
      }

      const registrationId = generateRegistrationCode();
      const qrPayload = JSON.stringify({
        registrationId,
        eventSlug: event.slug,
        eventId: event._id.toString(),
        ticket: chosenCat.name,
        attendee: participantName,
      });

      const qrDataUrl = await generateTicketQrDataUrl(qrPayload);

      const registration = await Registration.create({
        registrationId,
        eventId: event._id,
        organizationId: event.organizationId,
        ticketCategoryId: chosenCat._id,
        ticketCategoryName: chosenCat.name,
        participantName,
        participantEmail,
        participantPhone,
        responses: validation.normalizedResponses,
        uploadedFiles: validation.uploadedFiles,
        qrPayload,
      });

      const emailResult = await sendRegistrationConfirmationEmail({
        event: reservedEvent,
        organization: org,
        registration,
        qrDataUrl,
      });

      registration.emailStatus = emailResult.emailStatus;
      registration.emailLogId = emailResult.emailLogId;
      await registration.save();

      res.status(201).json({
        message: 'Registration confirmed!',
        registration,
        qrDataUrl,
        emailStatus: emailResult.emailStatus,
        emailLogId: emailResult.emailLogId,
      });
    } catch (err) {
      next(err);
    }
  }
);

router.get('/registrations/:registrationId', async (req, res, next) => {
  try {
    const registration = await Registration.findOne({
      registrationId: String(req.params.registrationId).trim().toUpperCase(),
    }).populate({
      path: 'eventId',
      select: 'name slug date endDate startTime endTime mode venue media contactInfo organizerDetails organizationId',
      populate: { path: 'organizationId', select: 'name logoUrl email' },
    });

    if (!registration) {
      return res.status(404).json({ message: 'Ticket / Registration ID not found.' });
    }

    const qrDataUrl = await generateTicketQrDataUrl(registration.qrPayload);
    const emailLog = registration.emailLogId
      ? await EmailLog.findById(registration.emailLogId).select('subject html mode to createdAt')
      : null;

    res.json({
      registration,
      event: registration.eventId,
      qrDataUrl,
      emailPreview: emailLog,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
