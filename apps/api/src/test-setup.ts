import { randomBytes } from 'node:crypto';
process.env.JWT_SECRET = randomBytes(32).toString('hex');
process.env.CSRF_SECRET = randomBytes(32).toString('hex');
process.env.DATABASE_URL = 'postgresql://localhost:5432/test';
process.env.JWT_ACCESS_TOKEN_EXPIRES_IN = '15m';
process.env.JWT_REFRESH_TOKEN_EXPIRES_IN = '7d';
process.env.REDIS_URL = 'redis://localhost:6379';
process.env.CAPTCHA_ENABLED = 'false';
