import dotenv from 'dotenv';
import path from 'node:path';
import Fastify from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import { problemDetailsErrorHandler } from './common/errors';
import { healthRoutes } from './modules/health/health.routes';
import { authRoutes } from './modules/auth/auth.routes';
import { inquiriesRoutes } from './modules/inquiries/inquiries.routes';
import { contentRoutes } from './modules/content/content.routes';
import { checkDatabaseReady } from './db';

dotenv.config({ path: path.resolve(__dirname, '../../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config();

async function bootstrap() {
  const app = Fastify({
    logger: {
      level: 'error',
    },
  });

  app.setErrorHandler(problemDetailsErrorHandler);

  await app.register(helmet, {
    contentSecurityPolicy: false,
  });

  await app.register(rateLimit, {
    max: 100,
    timeWindow: 60_000,
  });

  const configuredOrigins = (process.env.APP_URL || 'http://localhost:3000')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  if (process.env.NODE_ENV !== 'production') {
    configuredOrigins.push('http://127.0.0.1:3000', 'http://localhost:3000');
  }

  await app.register(cors, {
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      if (configuredOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS origin not allowed: ${origin}`), false);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
  });

  await app.register(swagger, {
    openapi: {
      info: {
        title: 'PinnacleStride API',
        description: 'REST API for PinnacleStride public website and operations portal',
        version: '1.0',
      },
      tags: [
        { name: 'health', description: 'Liveness & readiness probes' },
        { name: 'inquiries', description: 'Lead and inquiry management' },
        { name: 'content', description: 'Public services, projects, products, and team' },
        { name: 'auth', description: 'Administrative session authentication' },
      ],
    },
  });

  await app.register(swaggerUi, {
    routePrefix: '/api/docs',
  });

  await app.register(
    async (api) => {
      await api.register(healthRoutes);
      await api.register(authRoutes);
      await api.register(inquiriesRoutes);
      await api.register(contentRoutes);
    },
    { prefix: '/api/v1' }
  );

  const dbCheck = checkDatabaseReady();
  if (!dbCheck.ready) {
    app.log.error(`SQLite connection error: ${dbCheck.error}`);
  }

  const port = Number(process.env.PORT) || 4000;
  await app.listen({ port, host: '0.0.0.0' });
}

bootstrap().catch((err) => {
  console.error('Failed to start PinnacleStride API:', err);
  process.exit(1);
});
