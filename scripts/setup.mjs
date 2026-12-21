import { randomBytes } from 'node:crypto';
import { existsSync, writeFileSync } from 'node:fs';

const files = ['.env', 'apps/api/.env', 'packages/database/.env'];
if (files.some(file => existsSync(file))) {
  throw new Error('Local configuration already exists. No files were changed.');
}
const secret = () => randomBytes(32).toString('hex');
const password = secret();
const database = `DATABASE_URL=postgresql://grow:${password}@127.0.0.1:55432/grow_demo\n`;
const create = (path, content) => writeFileSync(path, content, { flag: 'wx', mode: 0o600 });
create('.env', `POSTGRES_PASSWORD=${password}\n`);
create('packages/database/.env', database);
create('apps/api/.env', database + `JWT_SECRET=${secret()}
CSRF_SECRET=${secret()}
REDIS_URL=redis://127.0.0.1:56379
CORS_ORIGIN=http://localhost:3000
PORT=4000
`);
console.log('Created local configuration for Docker Compose, Prisma and the API.');
