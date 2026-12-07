import { FastifyInstance } from 'fastify';
import { loginAdmin } from './auth.service';
import { adminAuthGuard } from './auth.guard';

export async function authRoutes(app: FastifyInstance) {
  app.post('/auth/login', { schema: { tags: ['auth'] } }, async (request, reply) => {
    const result = await loginAdmin(request.body);

    const isProd = process.env.NODE_ENV === 'production';
    reply.header(
      'Set-Cookie',
      `ps_session=${encodeURIComponent(result.token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800${
        isProd ? '; Secure' : ''
      }`
    );

    return reply.status(200).send(result);
  });

  app.post('/auth/logout', { schema: { tags: ['auth'] } }, async (_request, reply) => {
    reply.header('Set-Cookie', 'ps_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0');
    return reply.status(200).send({ message: 'Successfully logged out.' });
  });

  app.get(
    '/auth/me',
    { preHandler: adminAuthGuard, schema: { tags: ['auth'] } },
    async (request) => {
      return { user: request.user };
    }
  );
}
