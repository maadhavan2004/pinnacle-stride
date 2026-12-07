import { FastifyInstance } from 'fastify';
import {
  getServices,
  getServiceBySlug,
  getProjects,
  getProjectBySlug,
  getProducts,
  getProductBySlug,
  getTeam,
  getTechnologies,
  getFaqs,
} from './content.service';

export async function contentRoutes(app: FastifyInstance) {
  app.get('/services', { schema: { tags: ['content'] } }, async () => {
    return getServices();
  });

  app.get<{ Params: { slug: string } }>(
    '/services/:slug',
    { schema: { tags: ['content'] } },
    async (request) => {
      return getServiceBySlug(request.params.slug);
    }
  );

  app.get<{ Querystring: { category?: string } }>(
    '/projects',
    { schema: { tags: ['content'] } },
    async (request) => {
      return getProjects(request.query.category);
    }
  );

  app.get<{ Params: { slug: string } }>(
    '/projects/:slug',
    { schema: { tags: ['content'] } },
    async (request) => {
      return getProjectBySlug(request.params.slug);
    }
  );

  app.get('/products', { schema: { tags: ['content'] } }, async () => {
    return getProducts();
  });

  app.get<{ Params: { slug: string } }>(
    '/products/:slug',
    { schema: { tags: ['content'] } },
    async (request) => {
      return getProductBySlug(request.params.slug);
    }
  );

  app.get('/team', { schema: { tags: ['content'] } }, async () => {
    return getTeam();
  });

  app.get('/technologies', { schema: { tags: ['content'] } }, async () => {
    return getTechnologies();
  });

  app.get('/faqs', { schema: { tags: ['content'] } }, async () => {
    return getFaqs();
  });
}
