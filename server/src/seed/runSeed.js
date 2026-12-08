import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { seedDemoData } from './seedData.js';

async function run() {
  await connectDatabase();
  await seedDemoData({ quiet: false });
  await disconnectDatabase();
}

run().catch((err) => {
  console.error('[Seed] Failed:', err);
  process.exit(1);
});
