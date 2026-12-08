import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { Organization } from '../models/Organization.js';
import { Admin } from '../models/Admin.js';

export const ORG_COOKIE = 'sp_org_token';
export const ADMIN_COOKIE = 'sp_admin_token';

function extractToken(req, cookieName) {
  if (req.cookies && req.cookies[cookieName]) {
    return req.cookies[cookieName];
  }
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
}

export function signToken(payload) {
  if (!env.jwtSecret) {
    throw new Error('JWT_SECRET is not configured');
  }
  return jwt.sign(payload, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
}

export function setAuthCookie(res, cookieName, token) {
  const isVercel = Boolean(process.env.VERCEL);
  const isSecure = env.isProd || isVercel;
  const isCrossSiteProd =
    !isVercel && env.isProd && env.clientUrl && !env.clientUrl.includes('localhost');
  res.cookie(cookieName, token, {
    httpOnly: true,
    secure: isSecure,
    sameSite: isCrossSiteProd ? 'none' : 'lax',
    path: '/',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

export function clearAuthCookie(res, cookieName) {
  const isVercel = Boolean(process.env.VERCEL);
  const isSecure = env.isProd || isVercel;
  const isCrossSiteProd =
    !isVercel && env.isProd && env.clientUrl && !env.clientUrl.includes('localhost');
  res.clearCookie(cookieName, {
    httpOnly: true,
    secure: isSecure,
    sameSite: isCrossSiteProd ? 'none' : 'lax',
    path: '/',
  });
}

export async function authenticateOrg(req, res, next) {
  try {
    const token = extractToken(req, ORG_COOKIE);
    if (!token) {
      return res.status(401).json({ message: 'Authentication required. Please sign in.' });
    }

    const decoded = jwt.verify(token, env.jwtSecret);
    if (decoded.type !== 'org') {
      return res.status(401).json({ message: 'Invalid organization session token.' });
    }

    const org = await Organization.findById(decoded.sub);
    if (!org) {
      return res.status(401).json({ message: 'Organization account no longer exists.' });
    }
    if (!org.isActive) {
      return res.status(403).json({
        message: 'Your organization account has been deactivated by platform administration.',
        reason: org.deactivatedReason || 'Contact platform support for review.',
      });
    }

    req.org = org;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired session. Please sign in again.' });
  }
}

export async function optionalOrg(req, _res, next) {
  try {
    const token = extractToken(req, ORG_COOKIE);
    if (!token) return next();
    const decoded = jwt.verify(token, env.jwtSecret);
    if (decoded.type !== 'org') return next();
    const org = await Organization.findById(decoded.sub);
    if (org && org.isActive) {
      req.org = org;
    }
  } catch {
    // Ignore invalid optional tokens on public preview endpoints
  }
  next();
}

export async function authenticateAdmin(req, res, next) {
  try {
    const token = extractToken(req, ADMIN_COOKIE);
    if (!token) {
      return res.status(401).json({ message: 'Admin authentication required.' });
    }

    const decoded = jwt.verify(token, env.jwtSecret);
    if (decoded.type !== 'admin') {
      return res.status(403).json({ message: 'Admin privileges required.' });
    }

    const admin = await Admin.findById(decoded.sub);
    if (!admin) {
      return res.status(401).json({ message: 'Admin account not found.' });
    }

    req.admin = admin;
    next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired admin session.' });
  }
}
