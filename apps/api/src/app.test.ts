import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from './app.js';

describe('API application', () => {
  const app = createApp();

  it('GET /health/live returns ok', async () => {
    const response = await request(app).get('/health/live');
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'ok' });
  });

  it('GET /api/v1 returns API info', async () => {
    const response = await request(app).get('/api/v1');
    expect(response.status).toBe(200);
    expect(response.body.data.name).toBe('Learnverse API');
    expect(response.body.data.version).toBe('v1');
    expect(response.body.data.documentation).toBe('/api/docs');
  });

  it('GET /unknown returns 404', async () => {
    const response = await request(app).get('/unknown-route');
    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe('NOT_FOUND');
  });
});
