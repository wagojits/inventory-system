import mongoose from 'mongoose';
import { config } from './config';

export const connectDatabase = async (): Promise<void> => {
  try {
    mongoose.connection.on('connected', () =>
      console.log('MongoDB connected successfully')
    );
    mongoose.connection.on('error', (err) =>
      console.error('MongoDB error:', err)
    );

    await mongoose.connect(config.MONGO_URI, {
      dbName: config.MONGO_DB_NAME,
    });
  } catch (error) {
    console.error('Could not connect to MongoDB', error);
    process.exit(1);
  }
};
