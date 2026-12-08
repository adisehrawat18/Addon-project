import { connectDatabase } from '../server/src/config/db.js';
import { createApp } from '../server/src/app.js';
import { env } from '../server/src/config/env.js';
import { seedDemoData } from '../server/src/seed/seedData.js';

const app = createApp();
let readyPromise = null;

async function ensureReady() {
  if (!readyPromise) {
    readyPromise = (async () => {
      await connectDatabase();
      if (env.autoSeed) {
        await seedDemoData({ quiet: true });
      }
    })().catch((err) => {
      readyPromise = null;
      throw err;
    });
  }
  return readyPromise;
}

export default async function handler(req, res) {
  try {
    await ensureReady();
    return app(req, res);
  } catch (err) {
    console.error('[Vercel API Handler]', err);
    return res.status(500).json({
      message: err.message || 'Server initialization failed.',
    });
  }
}
