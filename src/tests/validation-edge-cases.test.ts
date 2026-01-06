import request from 'supertest';
import { describe, it, expect, beforeAll } from 'vitest';
import { Server } from '../server';
import { ProductModel } from '../modules/inventory/models/product.model';
import { registerHandlers } from '../shared/infrastructure/register-handlers';

const server = new Server();
const app = server.app;

beforeAll(() => {
  try {
    registerHandlers();
  } catch (e) {}
});

describe('Validation Edge Cases', () => {
  describe('Product Validation (POST /products)', () => {
    it('should reject product names longer than 50 characters', async () => {
      const longName = 'A'.repeat(51);

      const res = await request(app).post('/api/inventory/products').send({
        name: longName,
        description: 'Valid description',
        price: 10,
        stock: 10,
      });

      expect(res.status).toBe(400);
      expect(JSON.stringify(res.body).toLowerCase()).toContain(
        'validation failed'
      );
    });

    it('should reject extra fields not defined in the schema', async () => {
      const res = await request(app).post('/api/inventory/products').send({
        name: 'Valid Name',
        description: 'Valid Desc',
        price: 10,
        stock: 10,
        isAdmin: true, // Malicious or accidental extra field
      });

      expect(res.status).toBe(400);
      expect(JSON.stringify(res.body).toLowerCase()).toContain(
        'unrecognized key'
      );
    });
  });

  describe('Order Validation (POST /orders)', () => {
    let productId: string;

    beforeAll(async () => {
      const product = await ProductModel.create({
        name: 'Validation Item',
        description: 'Test',
        price: 50,
        stock: 100,
      });
      productId = product._id.toString();
    });

    it('should fail when ordering duplicate Product IDs in one request', async () => {
      const res = await request(app)
        .post('/api/inventory/orders')
        .send({
          customerId: 'US_Tester',
          items: [
            { productId: productId, quantity: 1 },
            { productId: productId, quantity: 2 },
          ],
        });

      expect(res.status).toBe(404);
      expect(res.body.message).toContain('One or more products not found');
    });

    it('should reject invalid MongoDB ObjectIds', async () => {
      const res = await request(app)
        .post('/api/inventory/orders')
        .send({
          customerId: 'US_Tester',
          items: [{ productId: 'invalid-id-123', quantity: 1 }],
        });

      expect(res.status).toBe(400);
      expect(JSON.stringify(res.body).toLowerCase()).toContain(
        'validation failed'
      );
    });

    it('should reject zero or negative quantities', async () => {
      const res = await request(app)
        .post('/api/inventory/orders')
        .send({
          customerId: 'US_Tester',
          items: [{ productId: productId, quantity: 0 }],
        });

      expect(res.status).toBe(400);
      expect(JSON.stringify(res.body).toLowerCase()).toContain(
        'validation failed'
      );
    });
  });
});
