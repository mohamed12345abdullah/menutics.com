import mongoose from 'mongoose';

const globalCache = globalThis.__mongooseCache ?? {
  conn: null,
  promise: null,
  listenersRegistered: false,
  isShuttingDown: false,
};

globalThis.__mongooseCache = globalCache;

const registerConnectionListeners = () => {
  if (globalCache.listenersRegistered) {
    return;
  }

  mongoose.connection.on('error', (error) => {
    console.error('MongoDB connection error:', error.message);
  });

  mongoose.connection.on('disconnected', () => {
    const wasConnected = Boolean(globalCache.conn);
    globalCache.conn = null;
    if (wasConnected && !globalCache.isShuttingDown) {
      console.error('MongoDB disconnected unexpectedly.');
    }
  });

  mongoose.connection.on('reconnected', () => {
    globalCache.conn = mongoose.connection;
    console.log('MongoDB reconnected successfully.');
  });

  globalCache.listenersRegistered = true;
};

/**
 * Establishes or reuses a cached MongoDB connection using process.env.MONGO_URI.
 * Safe for both long-running local servers and serverless invocations.
 */
export const connectDatabase = async () => {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    throw new Error('MONGO_URI is not defined in environment variables');
  }

  if (globalCache.conn && mongoose.connection.readyState === 1) {
    return globalCache.conn;
  }

  globalCache.isShuttingDown = false;
  registerConnectionListeners();

  if (!globalCache.promise) {
    globalCache.promise = mongoose
      .connect(mongoUri, {
        serverSelectionTimeoutMS: 5000,
      })
      .then((mongooseInstance) => {
        console.log(
          `MongoDB connected successfully (database: ${mongooseInstance.connection.name})`
        );
        return mongooseInstance;
      })
      .catch((error) => {
        globalCache.promise = null;
        throw error;
      });
  }

  globalCache.conn = await globalCache.promise;
  return globalCache.conn;
};

/**
 * Closes the active MongoDB connection gracefully.
 */
export const disconnectDatabase = async () => {
  globalCache.isShuttingDown = true;

  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
    globalCache.conn = null;
    globalCache.promise = null;
    console.log('MongoDB connection closed gracefully.');
  }
};
