import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';

const isTest = env.nodeEnv === 'test';

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: isTest ? 1000 : 40,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many authentication attempts. Please wait a few minutes and try again.' },
});

export const publicRegisterLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: isTest ? 1000 : 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many registration requests from this IP. Please try again shortly.' },
});
