import { Router } from 'express';
import mongoose from 'mongoose';
import { authenticateOrg } from '../middleware/auth.js';
import { Event } from '../models/Event.js';
import { Registration } from '../models/Registration.js';
import { buildParticipantsCsv } from '../services/csvService.js';
import {
  createDefaultFormFields,
  createDefaultSections,
  createDefaultTicketCategories,
} from '../utils/eventDefaults.js';
import { generateUniqueSlug } from '../utils/slugify.js';

const router = Router();

router.use(authenticateOrg);

async function loadOwnedEvent(eventId, orgId) {
  if (!mongoose.isValidObjectId(eventId)) {
    const err = new Error('Invalid event ID.');
    err.statusCode = 400;
    throw err;
  }
  const event = await Event.findById(eventId);
  if (!event) {
    const err = new Error('Event not found.');
    err.statusCode = 404;
    throw err;
  }
  if (event.organizationId.toString() !== orgId.toString()) {
    const err = new Error('Access denied: you can only manage your own organization events.');
    err.statusCode = 403;
    throw err;
  }
  return event;
}

function validateTicketCategoriesPayload(categories, maxRegistrations) {
  if (!Array.isArray(categories) || categories.length === 0) {
    return 'At least one ticket category is required.';
  }
  for (const cat of categories) {
    if (!cat.name || !String(cat.name).trim()) {
      return 'Every ticket category must have a name.';
    }
    const qty = Number(cat.quantity);
    if (!Number.isFinite(qty) || qty < 1) {
      return `Ticket category "${cat.name}" must have quantity of at least 1.`;
    }
  }
  const maxCap = Number(maxRegistrations);
  if (!Number.isFinite(maxCap) || maxCap < 1) {
    return 'Maximum registration limit per event must be at least 1.';
  }
  return null;
}

router.get('/', async (req, res, next) => {
  try {
    const query = { organizationId: req.org._id };
    if (req.query.status) {
      query.status = req.query.status;
    }
    const events = await Event.find(query).sort({ createdAt: -1 });
    res.json({ events });
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const {
      name,
      slug: desiredSlug,
      description,
      category,
      date,
      endDate,
      startTime,
      endTime,
      mode,
      venue,
      organizerDetails,
      contactInfo,
      media,
      landingPage,
      formFields,
      ticketCategories,
      maxRegistrations,
      registrationStartDate,
      registrationEndDate,
    } = req.body;

    if (!name || !String(name).trim()) {
      return res.status(400).json({ message: 'Event name is required.' });
    }
    if (!description || !String(description).trim()) {
      return res.status(400).json({ message: 'Event description is required.' });
    }
    if (!date || Number.isNaN(Date.parse(date))) {
      return res.status(400).json({ message: 'Valid event date is required.' });
    }
    if (!startTime || !endTime) {
      return res.status(400).json({ message: 'Start time and end time are required.' });
    }

    const categoriesToUse =
      Array.isArray(ticketCategories) && ticketCategories.length > 0
        ? ticketCategories
        : createDefaultTicketCategories();

    const maxCap = Number(maxRegistrations || 200);
    const catErr = validateTicketCategoriesPayload(categoriesToUse, maxCap);
    if (catErr) {
      return res.status(400).json({ message: catErr });
    }

    const uniqueSlug = await generateUniqueSlug(desiredSlug || name);

    const event = await Event.create({
      organizationId: req.org._id,
      name: String(name).trim(),
      slug: uniqueSlug,
      description: String(description).trim(),
      category: category || 'Conference',
      date: new Date(date),
      endDate: endDate ? new Date(endDate) : null,
      startTime: String(startTime).trim(),
      endTime: String(endTime).trim(),
      mode: mode || 'offline',
      venue: venue || {},
      organizerDetails: {
        displayName: organizerDetails?.displayName || req.org.name,
        tagline: organizerDetails?.tagline || '',
        bio: organizerDetails?.bio || req.org.description || '',
      },
      contactInfo: {
        email: contactInfo?.email || req.org.email,
        phone: contactInfo?.phone || req.org.phone,
        website: contactInfo?.website || '',
      },
      media: media || {},
      landingPage: landingPage || {
        template: 'swiss-grid',
        hero: {
          eyebrow: `${category || 'EVENT'} // FREE REGISTRATION`,
          heading: String(name).trim(),
          subheading: String(description).trim().slice(0, 180),
          ctaText: 'Claim Free Pass',
          highlights: [
            { label: 'Format', value: (mode || 'offline').toUpperCase() },
            { label: 'Entry', value: '100% Free' },
            { label: 'Capacity', value: `${maxCap} Seats` },
          ],
        },
        sections: createDefaultSections(String(name).trim()),
      },
      formFields:
        Array.isArray(formFields) && formFields.length > 0
          ? formFields
          : createDefaultFormFields(),
      ticketCategories: categoriesToUse.map((c) => ({
        name: String(c.name).trim(),
        description: String(c.description || '').trim(),
        badge: String(c.badge || 'FREE PASS').trim(),
        quantity: Number(c.quantity),
        registeredCount: 0,
        perks: Array.isArray(c.perks) ? c.perks : [],
      })),
      maxRegistrations: maxCap,
      registrationStartDate: registrationStartDate ? new Date(registrationStartDate) : new Date(),
      registrationEndDate: registrationEndDate ? new Date(registrationEndDate) : new Date(date),
      status: 'draft',
    });

    res.status(201).json({ event });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const event = await loadOwnedEvent(req.params.id, req.org._id);
    res.json({ event });
  } catch (err) {
    next(err);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const event = await loadOwnedEvent(req.params.id, req.org._id);
    const body = req.body;

    if (body.name !== undefined) {
      if (!String(body.name).trim()) {
        return res.status(400).json({ message: 'Event name cannot be empty.' });
      }
      event.name = String(body.name).trim();
    }

    if (body.slug !== undefined && body.slug !== event.slug) {
      event.slug = await generateUniqueSlug(body.slug, event._id);
    }

    const scalarFields = [
      'description',
      'category',
      'startTime',
      'endTime',
      'mode',
      'venue',
      'organizerDetails',
      'contactInfo',
      'media',
    ];
    for (const key of scalarFields) {
      if (body[key] !== undefined) {
        event[key] = body[key];
      }
    }

    if (body.date !== undefined) {
      if (Number.isNaN(Date.parse(body.date))) {
        return res.status(400).json({ message: 'Invalid event date.' });
      }
      event.date = new Date(body.date);
    }
    if (body.endDate !== undefined) {
      event.endDate = body.endDate ? new Date(body.endDate) : null;
    }
    if (body.registrationStartDate !== undefined) {
      event.registrationStartDate = body.registrationStartDate
        ? new Date(body.registrationStartDate)
        : null;
    }
    if (body.registrationEndDate !== undefined) {
      event.registrationEndDate = body.registrationEndDate
        ? new Date(body.registrationEndDate)
        : null;
    }

    if (body.landingPage !== undefined) {
      event.landingPage = body.landingPage;
    }
    if (body.formFields !== undefined) {
      if (!Array.isArray(body.formFields) || body.formFields.length === 0) {
        return res.status(400).json({ message: 'Registration form must contain at least one field.' });
      }
      event.formFields = body.formFields;
    }

    if (body.maxRegistrations !== undefined) {
      const nextMax = Number(body.maxRegistrations);
      if (!Number.isFinite(nextMax) || nextMax < event.totalRegistrations || nextMax < 1) {
        return res.status(400).json({
          message: `Maximum registration limit cannot be less than current registrations (${event.totalRegistrations}).`,
        });
      }
      event.maxRegistrations = nextMax;
    }

    if (body.ticketCategories !== undefined) {
      const catErr = validateTicketCategoriesPayload(
        body.ticketCategories,
        event.maxRegistrations
      );
      if (catErr) {
        return res.status(400).json({ message: catErr });
      }

      const existingMap = new Map(
        event.ticketCategories.map((c) => [c._id.toString(), c])
      );

      const nextCategories = [];
      for (const incoming of body.ticketCategories) {
        const existing = incoming._id ? existingMap.get(String(incoming._id)) : null;
        const currentRegistered = existing ? existing.registeredCount : 0;
        const nextQty = Number(incoming.quantity);
        if (nextQty < currentRegistered) {
          return res.status(400).json({
            message: `Quantity for "${incoming.name}" cannot be less than already registered (${currentRegistered}).`,
          });
        }
        nextCategories.push({
          ...(existing ? { _id: existing._id } : {}),
          name: String(incoming.name).trim(),
          description: String(incoming.description || '').trim(),
          badge: String(incoming.badge || 'FREE PASS').trim(),
          quantity: nextQty,
          registeredCount: currentRegistered,
          perks: Array.isArray(incoming.perks) ? incoming.perks : [],
        });
      }
      event.ticketCategories = nextCategories;
    }

    await event.save();
    res.json({ event });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/status', async (req, res, next) => {
  try {
    const event = await loadOwnedEvent(req.params.id, req.org._id);
    if (event.status === 'taken_down') {
      return res.status(403).json({
        message: 'This event has been taken down by platform administration and cannot be published.',
        reason: event.takedownReason,
      });
    }

    const action = req.body.action || req.body.status;
    const mapActionToStatus = {
      publish: 'published',
      published: 'published',
      reopen: 'published',
      unpublish: 'draft',
      draft: 'draft',
      close: 'closed',
      closed: 'closed',
      cancel: 'cancelled',
      cancelled: 'cancelled',
    };

    const nextStatus = mapActionToStatus[action];
    if (!nextStatus) {
      return res.status(400).json({ message: 'Invalid status action.' });
    }

    if (nextStatus === 'published') {
      if (!event.ticketCategories.length) {
        return res.status(400).json({ message: 'Add at least one ticket category before publishing.' });
      }
      if (!event.formFields.length) {
        return res.status(400).json({ message: 'Add at least one registration form field before publishing.' });
      }
      if (!event.publishedAt) {
        event.publishedAt = new Date();
      }
    }

    event.status = nextStatus;
    await event.save();
    res.json({ event });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const event = await loadOwnedEvent(req.params.id, req.org._id);
    await Registration.deleteMany({ eventId: event._id });
    await Event.deleteOne({ _id: event._id });
    res.json({ message: 'Event and associated registrations deleted.' });
  } catch (err) {
    next(err);
  }
});

router.get('/:id/analytics', async (req, res, next) => {
  try {
    const event = await loadOwnedEvent(req.params.id, req.org._id);
    const registrations = await Registration.find({ eventId: event._id })
      .select('ticketCategoryName checkedIn createdAt')
      .sort({ createdAt: 1 });

    const checkedInCount = registrations.filter((r) => r.checkedIn).length;

    const categoryBreakdown = event.ticketCategories.map((cat) => ({
      _id: cat._id,
      name: cat.name,
      badge: cat.badge,
      quantity: cat.quantity,
      registeredCount: cat.registeredCount,
      remainingSeats: Math.max(0, cat.quantity - cat.registeredCount),
    }));

    const dailyMap = new Map();
    for (const reg of registrations) {
      const dayKey = new Date(reg.createdAt).toISOString().slice(0, 10);
      dailyMap.set(dayKey, (dailyMap.get(dayKey) || 0) + 1);
    }
    const registrationsOverTime = Array.from(dailyMap.entries()).map(([date, count]) => ({
      date,
      count,
    }));

    res.json({
      stats: {
        totalRegistrations: event.totalRegistrations,
        maxRegistrations: event.maxRegistrations,
        seatsRemaining: Math.max(0, event.maxRegistrations - event.totalRegistrations),
        checkedInCount,
        fillRate: Math.min(
          100,
          Math.round((event.totalRegistrations / Math.max(1, event.maxRegistrations)) * 100)
        ),
      },
      categoryBreakdown,
      registrationsOverTime,
    });
  } catch (err) {
    next(err);
  }
});

function buildRegistrationFilter(eventId, queryParams) {
  const filter = { eventId };

  if (queryParams.ticketCategoryId) {
    filter.ticketCategoryId = queryParams.ticketCategoryId;
  }

  if (queryParams.from || queryParams.to) {
    filter.createdAt = {};
    if (queryParams.from && !Number.isNaN(Date.parse(queryParams.from))) {
      filter.createdAt.$gte = new Date(queryParams.from);
    }
    if (queryParams.to && !Number.isNaN(Date.parse(queryParams.to))) {
      const endOfDay = new Date(queryParams.to);
      endOfDay.setHours(23, 59, 59, 999);
      filter.createdAt.$lte = endOfDay;
    }
    if (Object.keys(filter.createdAt).length === 0) {
      delete filter.createdAt;
    }
  }

  if (queryParams.search && String(queryParams.search).trim()) {
    const escaped = String(queryParams.search)
      .trim()
      .replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');
    filter.$or = [
      { participantName: regex },
      { participantEmail: regex },
      { participantPhone: regex },
      { registrationId: regex },
    ];
  }

  return filter;
}

router.get('/:id/registrations', async (req, res, next) => {
  try {
    const event = await loadOwnedEvent(req.params.id, req.org._id);
    const filter = buildRegistrationFilter(event._id, req.query);

    const page = Math.max(1, Number(req.query.page || 1));
    const limit = Math.min(200, Math.max(1, Number(req.query.limit || 50)));
    const skip = (page - 1) * limit;

    const [registrations, total] = await Promise.all([
      Registration.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Registration.countDocuments(filter),
    ]);

    res.json({
      registrations,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/registrations/:regId/checkin', async (req, res, next) => {
  try {
    const event = await loadOwnedEvent(req.params.id, req.org._id);
    const query = mongoose.isValidObjectId(req.params.regId)
      ? { _id: req.params.regId, eventId: event._id }
      : { registrationId: req.params.regId.toUpperCase(), eventId: event._id };

    const reg = await Registration.findOne(query);
    if (!reg) {
      return res.status(404).json({ message: 'Participant registration not found for this event.' });
    }

    const nextChecked =
      typeof req.body.checkedIn === 'boolean' ? req.body.checkedIn : !reg.checkedIn;
    reg.checkedIn = nextChecked;
    reg.checkedInAt = nextChecked ? new Date() : null;
    await reg.save();

    res.json({ registration: reg });
  } catch (err) {
    next(err);
  }
});

router.get('/:id/registrations/export', async (req, res, next) => {
  try {
    const event = await loadOwnedEvent(req.params.id, req.org._id);
    const filter = buildRegistrationFilter(event._id, req.query);
    const registrations = await Registration.find(filter).sort({ createdAt: -1 });

    const csv = buildParticipantsCsv(event, registrations);
    const safeFileName = `${event.slug}-participants.csv`;

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${safeFileName}"`);
    res.send(csv);
  } catch (err) {
    next(err);
  }
});

export default router;
