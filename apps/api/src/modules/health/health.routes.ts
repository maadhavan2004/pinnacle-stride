import { FastifyInstance } from 'fastify';
import { checkDatabaseReady } from '../../db';

export async function healthRoutes(app: FastifyInstance) {
  app.get('/health/live', { schema: { tags: ['health'] } }, async (_request, reply) => {
    return reply.status(200).send({
      status: 'UP',
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/health/ready', { schema: { tags: ['health'] } }, async (_request, reply) => {
    const check = checkDatabaseReady();
    if (check.ready) {
      return reply.status(200).send({
        status: 'READY',
        database: 'CONNECTED',
        timestamp: new Date().toISOString(),
      });
    }

    return reply.status(503).send({
      status: 'DEGRADED',
      database: 'DISCONNECTED',
      error: check.error,
      timestamp: new Date().toISOString(),
    });
  });
}
