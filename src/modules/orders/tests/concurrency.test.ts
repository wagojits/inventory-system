import request from 'supertest';
import { describe, it, expect, beforeAll, beforeEach } from 'vitest';
import { ProductModel } from '../../inventory/models/product.model';
import { registerHandlers } from '../../../shared/infrastructure/register-handlers';
import { Server } from '../../../server';

const server = new Server();
const app = server.app;

beforeAll(() => {
  try {
    registerHandlers();
  } catch (e) {}
});

describe('Concurrency Tests', () => {
  beforeEach(async () => {
    await ProductModel.deleteMany({});
  });

  it('should prevent overselling when multiple requests happen simultaneously', async () => {
    const product = await ProductModel.create({
      name: 'Hot Item',
      description: 'desc',
      price: 100,
      stock: 1,
    });

    const CONCURRENCY_COUNT = 5;

    const requests = Array(CONCURRENCY_COUNT)
      .fill(null)
      .map(() =>
        request(app)
          .post('/api/inventory/orders')
          .send({
            customerId: 'US_User',
            items: [{ productId: product._id.toString(), quantity: 1 }],
          })
      );

    const responses = await Promise.all(requests);

    const successCount = responses.filter((r) => r.status === 201).length;

    const failCount = responses.filter(
      (r) => r.status === 409 || r.status === 400
    ).length;

    expect(successCount).toBe(1);
    expect(failCount).toBe(CONCURRENCY_COUNT - 1);
  }, 10000);
});
