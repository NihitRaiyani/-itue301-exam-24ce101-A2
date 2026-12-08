import mongoose from 'mongoose';
import env from './env.js';

export const connectDB = async (uri = env.MONGO_URI) => {
  if (!uri) {
    throw new Error('MONGO_URI environment variable is not configured.');
  }

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    throw error;
  }
};

export default connectDB;
