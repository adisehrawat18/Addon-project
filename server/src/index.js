import { env } from './config/env.js';
import { connectDatabase } from './config/db.js';
import { createApp } from './app.js';
import { seedDemoData } from './seed/seedData.js';

async function bootstrap() {
  await connectDatabase();

  if (env.autoSeed) {
    await seedDemoData({ quiet: false });
  }

  const app = createApp();
  app.listen(env.port, () => {
    console.log(`[API] StagePress server running at http://localhost:${env.port}`);
  });
}

bootstrap().catch((err) => {
  console.error('[Fatal] Failed to start StagePress server:', err);
  process.exit(1);
});
