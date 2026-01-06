import request from 'supertest';
import { describe, it, expect, beforeAll, beforeEach } from 'vitest';
import { Server } from '../../../server';
import { ProductModel } from '../models/product.model';
import { registerHandlers } from '../../../shared/infrastructure/register-handlers';

const server = new Server();
const app = server.app;

beforeAll(() => {
  try {
    registerHandlers();
  } catch (e) {}
});

describe('Stock Management Endpoints', () => {
  let productId: string;

  beforeEach(async () => {
    const product = await ProductModel.create({
      name: 'Stock Test Item',
      description: 'Testing inventory flow',
      price: 50,
      stock: 10,
    });
    productId = product._id.toString();
  });

  describe('POST /products/:id/restock', () => {
    it('should increase stock correctly', async () => {
      const res = await request(app)
        .post(`/api/inventory/products/${productId}/restock`)
        .send({ amount: 5 });

      expect(res.status).toBe(200);
      expect(res.body.message).toContain('Stock increased');

      const updatedProduct = await ProductModel.findById(productId);
      expect(updatedProduct?.stock).toBe(15);
    });

    it('should return 400 for negative amounts', async () => {
      const res = await request(app)
        .post(`/api/inventory/products/${productId}/restock`)
        .send({ amount: -5 });

      expect(res.status).toBe(400);
    });
  });

  describe('POST /products/:id/sell', () => {
    it('should decrease stock when sufficient', async () => {
      const res = await request(app)
        .post(`/api/inventory/products/${productId}/sell`)
        .send({ amount: 3 });

      expect(res.status).toBe(200);

      const updatedProduct = await ProductModel.findById(productId);
      expect(updatedProduct?.stock).toBe(7);
    });

    it('should return 400 when stock is insufficient', async () => {
      const res = await request(app)
        .post(`/api/inventory/products/${productId}/sell`)
        .send({ amount: 20 });

      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(/insufficient/i);

      const product = await ProductModel.findById(productId);
      expect(product?.stock).toBe(10);
    });

    it('should return 404 for non-existent product', async () => {
      const fakeId = '507f1f77bcf86cd799439011';
      const res = await request(app)
        .post(`/api/inventory/products/${fakeId}/sell`)
        .send({ amount: 1 });

      expect(res.status).toBe(404);
    });
  });
});
