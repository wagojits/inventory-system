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

describe('Advanced Pricing & Logic', () => {
  let productId: string;
  const basePrice = 100;

  beforeEach(async () => {
    const product = await ProductModel.create({
      name: 'Generic Item',
      description: 'Test',
      price: basePrice,
      stock: 100,
      category: 'general',
    });
    productId = product._id.toString();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should apply 30% Volume Discount when buying 50+ items', async () => {
    const quantity = 50;
    const res = await request(app)
      .post('/api/inventory/orders')
      .send({
        customerId: 'US_HighVolume',
        items: [{ productId, quantity }],
      });

    expect(res.status).toBe(201);
    const order = await OrderModel.findById(res.body.id);

    expect(order?.totalAmount).toBe(3500);
    expect(order?.discountName).toBe('Volume Discount');
  });

  it('should increase base price by 15% for EU customers (Location Logic)', async () => {
    const res = await request(app)
      .post('/api/inventory/orders')
      .send({
        customerId: 'EU_Customer',
        items: [{ productId, quantity: 1 }],
      });

    expect(res.status).toBe(201);
    const order = await OrderModel.findById(res.body.id);

    expect(order?.totalAmount).toBe(115);
  });

  it('should choose the highest discount when multiple apply (Volume 30% vs Black Friday 25%)', async () => {
    // Set date to Black Friday
    vi.setSystemTime(new Date('2026-11-27T10:00:00Z'));

    const quantity = 50;

    const res = await request(app)
      .post('/api/inventory/orders')
      .send({
        customerId: 'US_VolumeShopper',
        items: [{ productId, quantity }],
      });

    const order = await OrderModel.findById(res.body.id);

    expect(order?.discountName).toBe('Volume Discount');
    expect(order?.totalAmount).toBe(3500);
  });

  it('should deduct stock when order is placed', async () => {
    const startStock = 100;
    const orderQty = 5;

    await request(app)
      .post('/api/inventory/orders')
      .send({
        customerId: 'US_StockCheck',
        items: [{ productId, quantity: orderQty }],
      });

    const updatedProduct = await ProductModel.findById(productId);
    expect(updatedProduct?.stock).toBe(startStock - orderQty);
  });
});
