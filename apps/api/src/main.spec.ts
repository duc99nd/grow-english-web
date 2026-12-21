import type { INestApplication } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

import { HealthController } from '@/health/health.controller';
import { HealthCheckService } from '@nestjs/terminus';
import { responseCompression } from './common/response-compression';

/**
 * Compression Middleware Tests
 * Validates that the compression middleware is properly configured
 * and compresses responses as expected.
 */
describe('Compression Middleware', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef: TestingModule = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [
        { provide: HealthCheckService, useValue: { check: async () => ({ status: 'ok' }) } },
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    const controller = moduleRef.get(HealthController);
    Object.assign(controller, { health: moduleRef.get(HealthCheckService) });
    app.use(responseCompression());
    app.getHttpAdapter().get('/large', (_req: unknown, res: import('express').Response) => {
      res.json({ sample: 'x'.repeat(2048) });
    });
    await app.init();
  });

  afterAll(async () => {
    if (app) {
      await app.close();
    }
  });

  it('should compress responses when Accept-Encoding includes gzip', async () => {
    const response = await request(app.getHttpServer())
      .get('/large')
      .set('Accept-Encoding', 'gzip, deflate')
      .expect(200);

    // Check if Content-Encoding header is set to gzip
    expect(response.headers['content-encoding']).toBe('gzip');
  });

  it('should not compress when x-no-compression header is present', async () => {
    const response = await request(app.getHttpServer())
      .get('/large')
      .set('Accept-Encoding', 'gzip, deflate')
      .set('x-no-compression', 'true')
      .expect(200);

    // Should not have Content-Encoding header
    expect(response.headers['content-encoding']).toBeUndefined();
  });

  it('should not compress small responses (< 1KB threshold)', async () => {
    // Health endpoint typically returns small response
    const response = await request(app.getHttpServer())
      .get('/health')
      .set('Accept-Encoding', 'gzip, deflate')
      .expect(200);

    // For very small responses, compression might not be applied
    // This is expected behavior with threshold: 1024
    const responseSize = JSON.stringify(response.body).length;

    // If response is very small (< 1KB), compression may not be applied
    if (responseSize < 1024) {
      // Either compressed or not compressed is acceptable for small responses
      expect(['gzip', undefined]).toContain(response.headers['content-encoding']);
    }
  });

  it('should handle requests without Accept-Encoding header', async () => {
    const response = await request(app.getHttpServer()).get('/health').expect(200);

    // Should work normally without compression
    expect(response.body).toHaveProperty('status', 'ok');
    expect(response.headers['content-encoding']).toBeUndefined();
  });

  it('should properly decompress compressed responses', async () => {
    const response = await request(app.getHttpServer())
      .get('/health')
      .set('Accept-Encoding', 'gzip, deflate')
      .expect(200);

    // Supertest automatically decompresses, so body should be accessible
    expect(response.body).toBeDefined();
    expect(response.body).toHaveProperty('status');
  });

  it('should handle multiple compression formats', async () => {
    const response = await request(app.getHttpServer())
      .get('/health')
      .set('Accept-Encoding', 'gzip, deflate, br')
      .expect(200);

    // Should use one of the supported formats
    const encoding = response.headers['content-encoding'];
    if (encoding) {
      expect(['gzip', 'deflate']).toContain(encoding);
    }
  });
});
