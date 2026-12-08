import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { Admin } from '../models/Admin.js';
import { Organization } from '../models/Organization.js';
import { Event } from '../models/Event.js';
import { Registration } from '../models/Registration.js';
import {
  ADMIN_COOKIE,
  authenticateAdmin,
  clearAuthCookie,
  setAuthCookie,
  signToken,
} from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimit.js';

const router = Router();

router.post('/login', authLimiter, async (req, res, next) => {
  try {
    const cleanEmail = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    if (!cleanEmail || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const admin = await Admin.findOne({ email: cleanEmail }).select('+passwordHash');
    if (!admin) {
      return res.status(401).json({ message: 'Invalid admin credentials.' });
    }

    const ok = await bcrypt.compare(password, admin.passwordHash);
    if (!ok) {
      return res.status(401).json({ message: 'Invalid admin credentials.' });
    }

    const token = signToken({ sub: admin._id.toString(), type: 'admin' });
    setAuthCookie(res, ADMIN_COOKIE, token);

    res.json({ admin, token });
  } catch (err) {
    next(err);
  }
});

router.post('/logout', (_req, res) => {
  clearAuthCookie(res, ADMIN_COOKIE);
  res.setHeader('Clear-Site-Data', '"cookies", "storage"');
  res.json({ message: 'Admin signed out.' });
});

router.get('/me', authenticateAdmin, (req, res) => {
  res.json({ admin: req.admin });
});

router.get('/overview', authenticateAdmin, async (_req, res, next) => {
  try {
    const [organizations, events, totalRegistrations] = await Promise.all([
      Organization.find().sort({ createdAt: -1 }),
      Event.find().sort({ createdAt: -1 }).populate('organizationId', 'name email isActive'),
      Registration.countDocuments(),
    ]);

    const eventCountByOrg = new Map();
    const regCountByOrg = new Map();

    for (const ev of events) {
      const oid = ev.organizationId?._id?.toString() || ev.organizationId?.toString();
      if (!oid) continue;
      eventCountByOrg.set(oid, (eventCountByOrg.get(oid) || 0) + 1);
      regCountByOrg.set(oid, (regCountByOrg.get(oid) || 0) + (ev.totalRegistrations || 0));
    }

    const enrichedOrgs = organizations.map((org) => ({
      ...org.toJSON(),
      eventCount: eventCountByOrg.get(org._id.toString()) || 0,
      registrationCount: regCountByOrg.get(org._id.toString()) || 0,
    }));

    res.json({
      stats: {
        totalOrganizations: organizations.length,
        activeOrganizations: organizations.filter((o) => o.isActive).length,
        totalEvents: events.length,
        publishedEvents: events.filter((e) => e.status === 'published').length,
        takenDownEvents: events.filter((e) => e.status === 'taken_down').length,
        totalRegistrations,
      },
      organizations: enrichedOrgs,
      events,
    });
  } catch (err) {
    next(err);
  }
});

router.patch('/organizations/:orgId/status', authenticateAdmin, async (req, res, next) => {
  try {
    const org = await Organization.findById(req.params.orgId);
    if (!org) {
      return res.status(404).json({ message: 'Organization not found.' });
    }

    const nextActive = typeof req.body.isActive === 'boolean' ? req.body.isActive : !org.isActive;
    org.isActive = nextActive;
    org.deactivatedReason = nextActive ? '' : String(req.body.reason || 'Deactivated by platform admin').trim();
    await org.save();

    res.json({ organization: org });
  } catch (err) {
    next(err);
  }
});

router.patch('/events/:eventId/takedown', authenticateAdmin, async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.eventId);
    if (!event) {
      return res.status(404).json({ message: 'Event not found.' });
    }

    const shouldTakeDown = req.body.takeDown !== false;
    if (shouldTakeDown) {
      event.status = 'taken_down';
      event.takedownReason = String(
        req.body.reason || 'Removed due to policy violation or report review'
      ).trim();
    } else {
      event.status = 'draft';
      event.takedownReason = '';
    }

    await event.save();
    res.json({ event });
  } catch (err) {
    next(err);
  }
});

export default router;
