import mongoose from 'mongoose';
import { env } from './env.js';

let memoryServer = null;

/**
 * Connects Mongoose to MONGODB_URI if configured, or spins up an in-memory MongoDB
 * server in development/test when MONGODB_URI is blank or USE_MEMORY_DB=true.
 */
export async function connectDatabase() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  let uri = env.mongodbUri;

  if (!uri || env.useMemoryDb) {
    if (env.isProd && !env.useMemoryDb) {
      throw new Error('MONGODB_URI is required in production mode.');
    }
    const { MongoMemoryServer } = await import('mongodb-memory-server');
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
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
