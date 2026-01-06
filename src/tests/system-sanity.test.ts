import request from 'supertest';
import { describe, it, expect, beforeAll } from 'vitest';
import { Server } from '../server';
import { registerHandlers } from '../shared/infrastructure/register-handlers';

const server = new Server();
const app = server.app;

describe('System Health & Sanity', () => {
  beforeAll(() => {
    try {
      registerHandlers();
    } catch (e) {}
  });

  it('should return 200 UP from the health endpoint', async () => {
    const res = await request(app).get('/health');

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('status', 'UP');
    expect(res.body).toHaveProperty('timestamp');
  });

  it('should return 404 with a structured error for non-existent routes', async () => {
    const res = await request(app).get('/api/inventory/non-existent-route');

    expect(res.status).toBe(404);
    expect(res.body).toEqual({
      status: 'error',
      message: expect.stringContaining('Route not found'),
    });
  });

  it('should return 400 for malformed JSON payloads', async () => {
    const res = await request(app)
      .post('/api/inventory/products')
      .set('Content-Type', 'application/json')
      .send('{"name": "Broken JSON",}');

    expect(res.status).toBe(400);
    expect(res.body.message).toContain('Invalid JSON format');
  });

  it('should include the global prefix in API routes', async () => {
    const res = await request(app).get('/api/inventory/products');

    expect(res.status).toBe(200);
  });
});
