import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { Organization } from '../models/Organization.js';
import {
  ORG_COOKIE,
  authenticateOrg,
  clearAuthCookie,
  setAuthCookie,
  signToken,
} from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimit.js';

const router = Router();
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.post('/register', authLimiter, async (req, res, next) => {
  try {
    const { name, email, phone, password, logoUrl = '', description = '' } = req.body;

    if (!name || String(name).trim().length < 2) {
      return res.status(400).json({ message: 'Organization name must be at least 2 characters.' });
    }
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!EMAIL_RE.test(cleanEmail)) {
      return res.status(400).json({ message: 'Please provide a valid organization email address.' });
    }
    const cleanPhone = String(phone || '').trim();
    if (cleanPhone.replace(/\D/g, '').length < 7) {
      return res.status(400).json({ message: 'Please provide a valid phone number.' });
    }
    if (!password || String(password).length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters long.' });
    }

    const existing = await Organization.findOne({ email: cleanEmail });
    if (existing) {
      return res.status(409).json({ message: 'An organization with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(String(password), 12);
    const org = await Organization.create({
      name: String(name).trim(),
      email: cleanEmail,
      phone: cleanPhone,
      passwordHash,
      logoUrl: String(logoUrl || '').trim(),
      description: String(description || '').trim(),
    });

    const token = signToken({ sub: org._id.toString(), type: 'org' });
    setAuthCookie(res, ORG_COOKIE, token);

    res.status(201).json({
      message: 'Organization registered successfully.',
      organization: org,
      token,
    });
  } catch (err) {
    next(err);
  }
});

router.post('/login', authLimiter, async (req, res, next) => {
  try {
    const cleanEmail = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    if (!cleanEmail || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const org = await Organization.findOne({ email: cleanEmail }).select('+passwordHash');
    if (!org) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, org.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    if (!org.isActive) {
      return res.status(403).json({
        message: 'This organization account is deactivated.',
        reason: org.deactivatedReason || 'Please contact platform administration.',
      });
    }

    const token = signToken({ sub: org._id.toString(), type: 'org' });
    setAuthCookie(res, ORG_COOKIE, token);

    res.json({
      message: 'Signed in successfully.',
      organization: org,
      token,
    });
  } catch (err) {
    next(err);
  }
});

router.post('/logout', (_req, res) => {
  clearAuthCookie(res, ORG_COOKIE);
  res.setHeader('Clear-Site-Data', '"cookies", "storage"');
  res.json({ message: 'Signed out successfully.' });
});

router.get('/me', authenticateOrg, (req, res) => {
  res.json({ organization: req.org });
});

router.put('/me', authenticateOrg, async (req, res, next) => {
  try {
    const { name, phone, description, logoUrl } = req.body;
    if (name !== undefined) {
      if (String(name).trim().length < 2) {
        return res.status(400).json({ message: 'Organization name must be at least 2 characters.' });
      }
      req.org.name = String(name).trim();
    }
    if (phone !== undefined) {
      if (String(phone).replace(/\D/g, '').length < 7) {
        return res.status(400).json({ message: 'Please provide a valid phone number.' });
      }
      req.org.phone = String(phone).trim();
    }
    if (description !== undefined) req.org.description = String(description).trim();
    if (logoUrl !== undefined) req.org.logoUrl = String(logoUrl).trim();

    await req.org.save();
    res.json({ organization: req.org });
  } catch (err) {
    next(err);
  }
});

export default router;
