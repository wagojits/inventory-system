import request from 'supertest';
import {
  describe,
  it,
  expect,
  beforeAll,
  beforeEach,
  afterEach,
  vi,
} from 'vitest';
import { ProductModel } from '../../inventory/models/product.model';
import { OrderModel } from '../models/order.model';
import { registerHandlers } from '../../../shared/infrastructure/register-handlers';
import { Server } from '../../../server';

const server = new Server();
const app = server.app;

beforeAll(() => {
  try {
    registerHandlers();
  } catch (e) {}
});

describe('Holiday Pricing Logic', () => {
  let electronicsId: string;
  let generalId: string;

  beforeEach(async () => {
    const laptop = await ProductModel.create({
      name: 'Pro Laptop',
      description: 'High end',
      price: 1000,
      stock: 10,
      category: 'electronics',
    });
    electronicsId = laptop._id.toString();

    const water = await ProductModel.create({
      name: 'Water Bottle',
      description: 'H2O',
      price: 10,
      stock: 50,
      category: 'general',
    });
    generalId = water._id.toString();

    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-06T12:00:00Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should apply 15% discount on Electronics during Holiday', async () => {
    const res = await request(app)
      .post('/api/inventory/orders')
      .send({
        customerId: 'US_TestUser',
        items: [{ productId: electronicsId, quantity: 1 }],
      });

    expect(res.status).toBe(201);

    const order = await OrderModel.findById(res.body.id);

    expect(order?.totalAmount).toBe(850);
    expect(order?.discountName).toBe('Holiday Sale');
    expect(order?.discountAmount).toBe(150);
  });

  it('should NOT apply discount to General items during Holiday', async () => {
    const res = await request(app)
      .post('/api/inventory/orders')
      .send({
        customerId: 'US_TestUser',
        items: [{ productId: generalId, quantity: 1 }],
      });

    expect(res.status).toBe(201);

    const order = await OrderModel.findById(res.body.id);

    expect(order?.totalAmount).toBe(10);
    expect(order?.discountName).toBe('None');
  });

  it('should apply discount ONLY to the eligible portion of a mixed cart', async () => {
    const res = await request(app)
      .post('/api/inventory/orders')
      .send({
        customerId: 'US_TestUser',
        items: [
          { productId: electronicsId, quantity: 1 },
          { productId: generalId, quantity: 1 },
        ],
      });

    expect(res.status).toBe(201);

    const order = await OrderModel.findById(res.body.id);

    expect(order?.totalAmount).toBe(860);
    expect(order?.discountAmount).toBe(150);
  });
});
