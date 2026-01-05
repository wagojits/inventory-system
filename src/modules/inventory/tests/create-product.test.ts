import request from 'supertest';
import { describe, it, expect, beforeAll } from 'vitest';
import { Server } from '../../../server';
import { ProductModel } from '../models/product.model';
import { registerHandlers } from '../../../shared/infrastructure/register-handlers';

// Initialize the app
const server = new Server();
const app = server.app;

// Register handlers before running tests
beforeAll(() => {
  registerHandlers();
});

describe('POST /api/inventory/products', () => {
  it('should create a new product', async () => {
    const newProduct = {
      name: 'Test Product',
      description: 'Test Description',
      price: 100,
      stock: 50,
    };

    const response = await request(app)
      .post('/api/inventory/products')
      .send(newProduct);

    expect(response.status).toBe(201);
    expect(response.body).toHaveProperty('id');

    // Verify DB
    const dbProduct = await ProductModel.findById(response.body.id);
    expect(dbProduct?.name).toBe('Test Product');
  });

  it('should return 400 if price is negative', async () => {
    const invalidProduct = {
      name: 'Bad Product',
      description: 'Desc',
      price: -50, // Invalid
      stock: 10,
    };

    const response = await request(app)
      .post('/api/inventory/products')
      .send(invalidProduct);

    expect(response.status).toBe(400);
    expect(response.body.status).toBe('error');
    // Check if Zod error formatting works
    expect(response.body.errors[0].message).toContain('Price must be positive');
  });
});
