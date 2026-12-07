import { FastifyInstance } from 'fastify';
import { adminAuthGuard } from '../auth/auth.guard';
import {
  addInquiryNote,
  createInquiry,
  exportInquiriesCsv,
  findAllInquiries,
  findOneInquiry,
  updateInquiryStatus,
} from './inquiries.service';

export async function inquiriesRoutes(app: FastifyInstance) {
  app.post('/inquiries', { schema: { tags: ['inquiries'] } }, async (request, reply) => {
    const forwarded = request.headers['x-forwarded-for'];
    const ip =
      request.ip ||
      (typeof forwarded === 'string' ? forwarded : Array.isArray(forwarded) ? forwarded[0] : '') ||
      '127.0.0.1';
    const userAgentHeader = request.headers['user-agent'];
    const userAgent = typeof userAgentHeader === 'string' ? userAgentHeader : undefined;

    const result = await createInquiry(request.body, ip, userAgent);
    return reply.status(201).send(result);
  });

  app.get<{
    Querystring: {
      status?: string;
      serviceType?: string;
      search?: string;
      page?: number;
      limit?: number;
    };
  }>(
    '/inquiries/admin',
    { preHandler: adminAuthGuard, schema: { tags: ['inquiries'] } },
    async (request) => {
      const { status, serviceType, search, page, limit } = request.query;
      return findAllInquiries({ status, serviceType, search, page, limit });
    }
  );

  app.get(
    '/inquiries/admin/export.csv',
    { preHandler: adminAuthGuard, schema: { tags: ['inquiries'] } },
    async (_request, reply) => {
      const csvData = await exportInquiriesCsv();
      return reply
        .header('Content-Type', 'text/csv')
        .header(
          'Content-Disposition',
          `attachment; filename="pinnaclestride_inquiries_${Date.now()}.csv"`
        )
        .send(csvData);
    }
  );

  app.get<{ Params: { id: string } }>(
    '/inquiries/admin/:id',
    { preHandler: adminAuthGuard, schema: { tags: ['inquiries'] } },
    async (request) => {
      return findOneInquiry(request.params.id);
    }
  );

  app.patch<{ Params: { id: string }; Body: { status?: unknown } }>(
    '/inquiries/admin/:id/status',
    { preHandler: adminAuthGuard, schema: { tags: ['inquiries'] } },
    async (request) => {
      return updateInquiryStatus(request.params.id, request.body?.status);
    }
  );

  app.post<{ Params: { id: string }; Body: { body?: unknown } }>(
    '/inquiries/admin/:id/notes',
    { preHandler: adminAuthGuard, schema: { tags: ['inquiries'] } },
    async (request) => {
      return addInquiryNote(request.params.id, request.body?.body, request.user?.sub);
    }
  );
}
