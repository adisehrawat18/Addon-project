import { Router } from 'express';
import { authenticateOrg } from '../middleware/auth.js';
import { Event } from '../models/Event.js';
import { Registration } from '../models/Registration.js';

const router = Router();

router.use(authenticateOrg);

router.get('/dashboard', async (req, res, next) => {
  try {
    const orgId = req.org._id;
    const events = await Event.find({ organizationId: orgId }).sort({ date: 1, createdAt: -1 });

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const upcomingEvents = [];
    const pastEvents = [];
    let activeEvents = 0;
    let totalRegistrations = 0;
    let totalCapacity = 0;

    for (const ev of events) {
      totalRegistrations += ev.totalRegistrations || 0;
      totalCapacity += ev.maxRegistrations || 0;
      const evDate = new Date(ev.endDate || ev.date);
      const isUpcoming = evDate >= startOfToday;

      if (ev.status === 'published' && isUpcoming) {
        activeEvents += 1;
      }

      if (isUpcoming) {
        upcomingEvents.push(ev);
      } else {
        pastEvents.push(ev);
      }
    }

    pastEvents.sort((a, b) => new Date(b.date) - new Date(a.date));

    const recentRegistrations = await Registration.find({ organizationId: orgId })
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('eventId', 'name slug date');

    res.json({
      organization: req.org,
      stats: {
        totalEvents: events.length,
        activeEvents,
        totalRegistrations,
        totalCapacity,
      },
      upcomingEvents,
      pastEvents,
      recentRegistrations,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
