import mongoose from 'mongoose';
import { env } from './env.js';

let memoryServer = null;

/**
 * Connects Mongoose to MONGODB_URI if configured, caching the connection promise
 * across serverless invocations, or boots an in-memory MongoDB in local dev/test.
 */
export async function connectDatabase() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (globalThis.__stagepressDbPromise) {
    return globalThis.__stagepressDbPromise;
  }

  globalThis.__stagepressDbPromise = (async () => {
    let uri = env.mongodbUri;

    if (!uri || env.useMemoryDb) {
      if (env.isProd || process.env.VERCEL) {
        throw new Error(
          'MONGODB_URI is required in production/Vercel deployments. Please configure a MongoDB Atlas connection string.'
        );
      }
      // Variable specifier prevents serverless bundlers (nft) from tracing dev-only memory server
      const memoryPkg = 'mongodb-memory-server';
      const { MongoMemoryServer } = await import(memoryPkg);
      memoryServer = await MongoMemoryServer.create({
        instance: { dbName: 'stagepress', launchTimeout: 60000 },
      });
      uri = memoryServer.getUri();
      console.log('[DB] Booted local mongodb-memory-server for zero-config runtime.');
    }

    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 8000,
    });

    console.log(`[DB] Connected to MongoDB (${mongoose.connection.name})`);
    return mongoose.connection;
  })().catch((err) => {
    globalThis.__stagepressDbPromise = null;
    throw err;
  });

  return globalThis.__stagepressDbPromise;
}

export async function disconnectDatabase() {
  globalThis.__stagepressDbPromise = null;
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
