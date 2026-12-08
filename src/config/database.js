import mongoose from 'mongoose';

let hasConnected = false;
let isShuttingDown = false;
let listenersRegistered = false;

const registerConnectionListeners = () => {
  if (listenersRegistered) {
    return;
  }

  mongoose.connection.on('error', (error) => {
    console.error('MongoDB connection error:', error.message);
  });

  mongoose.connection.on('disconnected', () => {
    if (hasConnected && !isShuttingDown) {
      console.error('MongoDB disconnected unexpectedly.');
    }
  });

  mongoose.connection.on('reconnected', () => {
    console.log('MongoDB reconnected successfully.');
  });

  listenersRegistered = true;
};

/**
 * Establishes a connection to MongoDB using process.env.MONGO_URI.
 */
export const connectDatabase = async () => {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    throw new Error('MONGO_URI is not defined in environment variables');
  }

  hasConnected = false;
  isShuttingDown = false;
  registerConnectionListeners();

  const connection = await mongoose.connect(mongoUri, {
    serverSelectionTimeoutMS: 5000,
  });

  hasConnected = true;

  console.log(
    `MongoDB connected successfully: ${connection.connection.host}/${connection.connection.name}`
  );

  return connection;
};

/**
 * Closes the active MongoDB connection gracefully.
 */
export const disconnectDatabase = async () => {
  isShuttingDown = true;

  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
    hasConnected = false;
    console.log('MongoDB connection closed gracefully.');
  }
};
