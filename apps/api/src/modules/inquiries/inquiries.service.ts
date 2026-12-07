import crypto from 'node:crypto';
import { and, count, desc, eq, isNull, ne, or, sql, type SQL } from 'drizzle-orm';
import { inquirySchema, InquiryStatus, InquiryStatusEnum } from '@ps/schemas';
import { db, isDatabaseSchemaReady } from '../../db';
import {
  consentRecords,
  inquiries,
  inquiryNotes,
  inquiryStatusValues,
  serviceTypeValues,
  users,
} from '../../db/schema';
import { BadRequestError, NotFoundError } from '../../common/errors';

interface FallbackNote {
  id: string;
  body: string;
  createdAt: Date;
  authorName: string;
}

interface FallbackInquiry {
  id: string;
  fullName: string;
  email: string;
  company: string | null;
  serviceType: string;
  budget: string;
  timeline: string;
  message: string;
  status: string;
  createdAt: Date;
  notes: FallbackNote[];
}

const fallbackInquiries: FallbackInquiry[] = [];

export async function createInquiry(data: unknown, ip: string, userAgent?: string) {
  const parseResult = inquirySchema.safeParse(data);
  if (!parseResult.success) {
    throw new BadRequestError(
      'Validation failed for inquiry submission',
      parseResult.error.flatten().fieldErrors
    );
  }

  const input = parseResult.data;

  if (input.website && input.website.trim().length > 0) {
    return {
      id: 'flagged',
      status: 'SPAM',
      message: "Thanks! We'll reply within 2 business days.",
    };
  }

  console.log(`\n=====================================================`);
  console.log(`🔔 NEW CLIENT INQUIRY RECEIVED`);
  console.log(`-----------------------------------------------------`);
  console.log(`From:     ${input.fullName} <${input.email}>`);
  console.log(`Company:  ${input.company || 'Not specified'}`);
  console.log(`Service:  ${input.serviceType}`);
  if (input.otherServiceDetails) {
    console.log(`Custom Tech: ${input.otherServiceDetails}`);
  }
  console.log(`Budget:   ${input.budgetRange}`);
  console.log(`Timeline: ${input.timeline}`);
  console.log(`Message:  ${input.message}`);
  console.log(`Time:     ${new Date().toLocaleString()}`);
  console.log(`=====================================================\n`);

  const messageToPersist =
    input.otherServiceDetails && input.otherServiceDetails.trim().length > 0
      ? `[Custom Technology / Solution]: ${input.otherServiceDetails.trim()}\n\n[Requirements]: ${input.message}`
      : input.message;

  const ipHash = crypto
    .createHash('sha256')
    .update(ip || 'unknown')
    .digest('hex');

  if (isDatabaseSchemaReady()) {
    try {
      const id = crypto.randomUUID();
      const now = new Date();
      db.transaction((tx) => {
        tx.insert(inquiries)
          .values({
            id,
            fullName: input.fullName,
            email: input.email,
            company: input.company || null,
            serviceType: input.serviceType,
            budget: input.budgetRange,
            timeline: input.timeline,
            message: messageToPersist,
            status: 'NEW',
            sourcePage: input.sourcePage || null,
            utm: {
              ...(input.utm || {}),
              ...(input.otherServiceDetails
                ? { otherServiceDetails: input.otherServiceDetails }
                : {}),
            },
            ipHash,
            userAgent: userAgent || null,
            createdAt: now,
            updatedAt: now,
          })
          .run();

        tx.insert(consentRecords)
          .values({
            inquiryId: id,
            purpose: 'project_inquiry',
            policyVersion: '1.0',
            ipHash,
            grantedAt: now,
          })
          .run();
      });

      return {
        id,
        status: 'NEW',
        message: "Thanks! We'll reply within 2 business days.",
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn('SQLite insert failed, saving in resilient memory store:', msg);
    }
  }

  const fallbackId = `iq-${Date.now()}`;
  fallbackInquiries.unshift({
    id: fallbackId,
    fullName: input.fullName,
    email: input.email,
    company: input.company || null,
    serviceType: input.serviceType,
    budget: input.budgetRange,
    timeline: input.timeline,
    message: messageToPersist,
    status: 'NEW',
    createdAt: new Date(),
    notes: [],
  });

  return {
    id: fallbackId,
    status: 'NEW',
    message: "Thanks! We'll reply within 2 business days.",
  };
}

export async function findAllInquiries(query: {
  status?: string;
  serviceType?: string;
  search?: string;
  page?: number;
  limit?: number;
}) {
  if (!isDatabaseSchemaReady()) {
    let filtered = [...fallbackInquiries];
    if (query.status && query.status !== 'ALL') {
      filtered = filtered.filter((i) => i.status === query.status);
    }
    if (query.serviceType && query.serviceType !== 'ALL') {
      filtered = filtered.filter((i) => i.serviceType === query.serviceType);
    }
    if (query.search) {
      const s = query.search.toLowerCase();
      filtered = filtered.filter(
        (i) =>
          i.fullName.toLowerCase().includes(s) ||
          i.email.toLowerCase().includes(s) ||
          (i.company && i.company.toLowerCase().includes(s)) ||
          i.message.toLowerCase().includes(s)
      );
    }
    return {
      items: filtered,
      meta: {
        total: filtered.length,
        page: 1,
        limit: 100,
        totalPages: 1,
      },
    };
  }

  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(query.limit) || 20, 1), 100);
  const offset = (page - 1) * limit;

  const conditions: SQL[] = [isNull(inquiries.deletedAt)];

  if (
    query.status &&
    query.status !== 'ALL' &&
    (inquiryStatusValues as readonly string[]).includes(query.status)
  ) {
    conditions.push(eq(inquiries.status, query.status as InquiryStatus));
  }

  if (
    query.serviceType &&
    query.serviceType !== 'ALL' &&
    (serviceTypeValues as readonly string[]).includes(query.serviceType)
  ) {
    conditions.push(
      eq(inquiries.serviceType, query.serviceType as (typeof serviceTypeValues)[number])
    );
  }

  if (query.search && query.search.trim().length > 0) {
    const pattern = `%${query.search.trim().toLowerCase()}%`;
    const searchExpr = or(
      sql`lower(${inquiries.fullName}) like ${pattern}`,
      sql`lower(${inquiries.email}) like ${pattern}`,
      sql`lower(coalesce(${inquiries.company}, '')) like ${pattern}`,
      sql`lower(${inquiries.message}) like ${pattern}`
    );
    if (searchExpr) conditions.push(searchExpr);
  }

  const whereClause = and(...conditions);

  const [rows, totalRows] = await Promise.all([
    db.query.inquiries.findMany({
      where: whereClause,
      limit,
      offset,
      orderBy: [desc(inquiries.createdAt)],
      with: {
        notes: {
          orderBy: [desc(inquiryNotes.createdAt)],
          with: {
            author: {
              columns: { displayName: true, email: true },
            },
          },
        },
      },
    }),
    db.select({ count: count() }).from(inquiries).where(whereClause),
  ]);

  const total = totalRows[0]?.count ?? 0;
  const items = rows.map((row) => ({
    ...row,
    notes: row.notes.map((n) => ({
      ...n,
      authorName: n.author?.displayName || 'Admin',
    })),
  }));

  return {
    items,
    meta: {
      total,
      page,
      limit,
      totalPages: Math.max(Math.ceil(total / limit), 1),
    },
  };
}

export async function findOneInquiry(id: string) {
  if (!isDatabaseSchemaReady()) {
    const found = fallbackInquiries.find((i) => i.id === id);
    if (!found) {
      throw new NotFoundError(`Inquiry with ID ${id} not found.`);
    }
    return found;
  }

  const inquiry = await db.query.inquiries.findFirst({
    where: and(eq(inquiries.id, id), isNull(inquiries.deletedAt)),
    with: {
      notes: {
        orderBy: [desc(inquiryNotes.createdAt)],
        with: {
          author: {
            columns: { displayName: true, email: true },
          },
        },
      },
      consentRecord: true,
    },
  });

  if (!inquiry) {
    throw new NotFoundError(`Inquiry with ID ${id} not found.`);
  }

  return {
    ...inquiry,
    notes: inquiry.notes.map((n) => ({
      ...n,
      authorName: n.author?.displayName || 'Admin',
    })),
  };
}

export async function updateInquiryStatus(id: string, status: unknown) {
  const parsedStatus = InquiryStatusEnum.safeParse(status);
  if (!parsedStatus.success) {
    throw new BadRequestError('Invalid inquiry status value.');
  }

  if (!isDatabaseSchemaReady()) {
    const found = fallbackInquiries.find((i) => i.id === id);
    if (!found) throw new NotFoundError(`Inquiry with ID ${id} not found.`);
    found.status = parsedStatus.data;
    return found;
  }

  await findOneInquiry(id);
  const [updated] = await db
    .update(inquiries)
    .set({ status: parsedStatus.data, updatedAt: new Date() })
    .where(eq(inquiries.id, id))
    .returning();

  return updated;
}

export async function addInquiryNote(id: string, body: unknown, authorId?: string) {
  if (typeof body !== 'string' || body.trim().length === 0) {
    throw new BadRequestError('Note body is required.');
  }

  const cleanBody = body.trim();

  if (!isDatabaseSchemaReady()) {
    const found = fallbackInquiries.find((i) => i.id === id);
    if (!found) throw new NotFoundError(`Inquiry with ID ${id} not found.`);
    const note: FallbackNote = {
      id: `note-${Date.now()}`,
      body: cleanBody,
      createdAt: new Date(),
      authorName: 'Administrator',
    };
    found.notes.unshift(note);
    return note;
  }

  await findOneInquiry(id);

  let validAuthorId: string | null = null;
  let authorName = 'Admin';
  if (authorId && authorId !== 'dev-admin') {
    const author = await db.query.users.findFirst({
      where: eq(users.id, authorId),
      columns: { id: true, displayName: true },
    });
    if (author) {
      validAuthorId = author.id;
      authorName = author.displayName;
    }
  }

  const [created] = await db
    .insert(inquiryNotes)
    .values({
      inquiryId: id,
      authorId: validAuthorId,
      body: cleanBody,
    })
    .returning();

  return {
    ...created,
    authorName,
  };
}

export async function exportInquiriesCsv() {
  const rows = isDatabaseSchemaReady()
    ? await db
        .select()
        .from(inquiries)
        .where(and(isNull(inquiries.deletedAt), ne(inquiries.status, 'SPAM')))
        .orderBy(desc(inquiries.createdAt))
    : fallbackInquiries.filter((iq) => iq.status !== 'SPAM');

  const headers = [
    'ID',
    'Date (UTC)',
    'Full Name',
    'Email',
    'Company',
    'Service',
    'Budget',
    'Timeline',
    'Status',
    'Message',
  ];

  const csvRows = rows.map((iq) => [
    iq.id,
    iq.createdAt instanceof Date ? iq.createdAt.toISOString() : String(iq.createdAt),
    `"${iq.fullName.replace(/"/g, '""')}"`,
    `"${iq.email}"`,
    `"${(iq.company || '').replace(/"/g, '""')}"`,
    iq.serviceType,
    iq.budget,
    iq.timeline,
    iq.status,
    `"${iq.message.replace(/"/g, '""')}"`,
  ]);

  return [headers.join(','), ...csvRows.map((r) => r.join(','))].join('\n');
}
