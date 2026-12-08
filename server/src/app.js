import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';

import { env } from './config/env.js';
import { FileAsset } from './models/FileAsset.js';
import { UPLOADS_DIR } from './middleware/upload.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

import authRoutes from './routes/authRoutes.js';
import orgRoutes from './routes/orgRoutes.js';
import eventRoutes from './routes/eventRoutes.js';
import publicRoutes from './routes/publicRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      contentSecurityPolicy: false,
    })
  );

  const allowedOrigins = new Set(
    [
      env.clientUrl,
      `http://localhost:${env.port}`,
      `http://127.0.0.1:${env.port}`,
      'http://localhost:5173',
      'http://127.0.0.1:5173',
      process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '',
      process.env.VERCEL_PROJECT_PRODUCTION_URL
        ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
        : '',
    ].filter(Boolean)
  );

  app.use(
    cors((req, callback) => {
      const origin = req.header('Origin');
      const host = req.header('Host');
      const isSameOrigin =
        origin &&
        host &&
        (origin === `https://${host}` || origin === `http://${host}`);

      if (!origin || isSameOrigin || allowedOrigins.has(origin)) {
        return callback(null, { origin: true, credentials: true });
      }
      return callback(new Error('Not allowed by CORS policy'));
    })
  );

  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true, limit: '2mb' }));
  app.use(cookieParser());

  // Serve MongoDB-persisted uploads on serverless (Vercel) with local disk fallback
  app.get('/uploads/:subdir/:filename', async (req, res, next) => {
    try {
      const { subdir, filename } = req.params;
      if (!['images', 'participants'].includes(subdir)) {
        return next();
      }
      if (subdir === 'participants') {
        res.setHeader('Content-Security-Policy', "default-src 'none'; sandbox");
      }
      res.setHeader('X-Content-Type-Options', 'nosniff');

      const asset = await FileAsset.findOne({ subdir, filename });
      if (asset) {
        res.setHeader('Content-Type', asset.mimeType);
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        return res.send(asset.data);
      }
      return next();
    } catch (err) {
      return next(err);
    }
  });

  // Harden local disk participant uploads with sandbox CSP + nosniff
  app.use(
    '/uploads/participants',
    (_req, res, next) => {
      res.setHeader('Content-Security-Policy', "default-src 'none'; sandbox");
      res.setHeader('X-Content-Type-Options', 'nosniff');
      next();
    },
    express.static(path.join(UPLOADS_DIR, 'participants'))
  );

  app.use('/uploads', express.static(UPLOADS_DIR));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'stagepress-api', timestamp: new Date().toISOString() });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/org', orgRoutes);
  app.use('/api/events', eventRoutes);
  app.use('/api/public', publicRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/uploads', uploadRoutes);

  // Serve built React client as a single unified website (local unified mode)
  if (!process.env.VERCEL) {
    const clientDistDir = path.resolve(__dirname, '../../client/dist');
    if (fs.existsSync(clientDistDir)) {
      app.use(express.static(clientDistDir));
      app.get('*', (req, res, next) => {
        if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
          return next();
        }
        res.sendFile(path.join(clientDistDir, 'index.html'));
      });
    }
  }

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
