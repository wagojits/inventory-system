import mongoose from 'mongoose';
import { beforeAll, afterAll, afterEach } from 'vitest';
import { config } from '../shared/infrastructure/config';

beforeAll(async () => {
  const testUri = config.MONGO_URI.replace('inventory_db', 'inventory_test_db');
  await mongoose.connect(testUri);
});

afterEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany({});
  }
});

afterAll(async () => {
  await mongoose.connection.close();
});
