import crypto from 'node:crypto';
import { relations, sql } from 'drizzle-orm';
import {
  index,
  integer,
  primaryKey,
  sqliteTable,
  text,
  uniqueIndex,
} from 'drizzle-orm/sqlite-core';

export const userRoleValues = ['OWNER', 'EDITOR', 'VIEWER'] as const;
export const publishStatusValues = ['DRAFT', 'SCHEDULED', 'PUBLISHED', 'ARCHIVED'] as const;
export const serviceTypeValues = [
  'BUSINESS_WEBSITE',
  'FULL_STACK_APP',
  'AI_ML',
  'GENAI_AGENTIC',
  'OTHER_CONSULTATION',
] as const;
export const budgetRangeValues = [
  'RANGE_1K_5K',
  'RANGE_5K_10K',
  'RANGE_10K_25K',
  'RANGE_25K_50K',
  'RANGE_50K_1L',
  'RANGE_1L_2_5L',
  'RANGE_2_5L_5L',
  'ABOVE_5L',
  'NOT_SURE',
  'UNDER_25K',
  'RANGE_25K_75K',
  'RANGE_75K_2L',
  'ABOVE_2L',
] as const;
export const timelineOptionValues = [
  'TWO_TO_FOUR_WEEKS',
  'ONE_TO_THREE_MONTHS',
  'FLEXIBLE',
] as const;
export const inquiryStatusValues = [
  'NEW',
  'CONTACTED',
  'QUALIFIED',
  'WON',
  'LOST',
  'SPAM',
] as const;
export const productStatusValues = [
  'COMING_SOON',
  'IN_DEVELOPMENT',
  'BETA',
  'LIVE',
] as const;
export const projectTypeValues = [
  'INDEPENDENT_PRODUCT',
  'INTERNAL_PORTFOLIO',
  'PAID_CLIENT_WORK',
] as const;
export const projectCategoryValues = [
  'BUSINESS_WEBSITE',
  'FULL_STACK_APP',
  'AI_ML',
  'GENAI_AGENTIC',
  'DATA_SCIENCE',
  'EXPERIMENTAL',
] as const;

export const users = sqliteTable('users', {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  displayName: text('display_name').notNull(),
  role: text('role', { enum: userRoleValues }).notNull().default('VIEWER'),
  isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
  failedLogins: integer('failed_logins').notNull().default(0),
  lockedUntil: integer('locked_until', { mode: 'timestamp_ms' }),
  lastLoginAt: integer('last_login_at', { mode: 'timestamp_ms' }),
  createdAt: integer('created_at', { mode: 'timestamp_ms' })
    .notNull()
    .default(sql`(unixepoch() * 1000)`),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' })
    .notNull()
    .default(sql`(unixepoch() * 1000)`),
});

export const twoFactorSecrets = sqliteTable('two_factor_secrets', {
  userId: text('user_id')
    .primaryKey()
    .references(() => users.id, { onDelete: 'cascade' }),
  secretEnc: text('secret_enc').notNull(),
  recoveryCodes: text('recovery_codes', { mode: 'json' })
    .$type<string[]>()
    .notNull()
    .default([]),
  confirmedAt: integer('confirmed_at', { mode: 'timestamp_ms' }),
});

export const refreshTokens = sqliteTable(
  'refresh_tokens',
  {
    id: text('id')
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    familyId: text('family_id').notNull(),
    tokenHash: text('token_hash').notNull().unique(),
    expiresAt: integer('expires_at', { mode: 'timestamp_ms' }).notNull(),
    revokedAt: integer('revoked_at', { mode: 'timestamp_ms' }),
    userAgent: text('user_agent'),
    ipHash: text('ip_hash'),
    createdAt: integer('created_at', { mode: 'timestamp_ms' })
      .notNull()
      .default(sql`(unixepoch() * 1000)`),
  },
  (table) => [
    index('refresh_tokens_user_id_idx').on(table.userId),
    index('refresh_tokens_family_id_idx').on(table.familyId),
  ]
);

export const mediaAssets = sqliteTable('media_assets', {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  objectKey: text('object_key').notNull().unique(),
  mimeType: text('mime_type').notNull(),
  width: integer('width'),
  height: integer('height'),
  sizeBytes: integer('size_bytes').notNull(),
  altText: text('alt_text').notNull().default(''),
  variants: text('variants', { mode: 'json' })
    .$type<unknown[]>()
    .notNull()
    .default([]),
  uploadedBy: text('uploaded_by'),
  createdAt: integer('created_at', { mode: 'timestamp_ms' })
    .notNull()
    .default(sql`(unixepoch() * 1000)`),
});

export const technologyCategories = sqliteTable('technology_categories', {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  name: text('name').notNull().unique(),
  sortOrder: integer('sort_order').notNull().default(0),
});

export const technologies = sqliteTable(
  'technologies',
  {
    id: text('id')
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    categoryId: text('category_id')
      .notNull()
      .references(() => technologyCategories.id, { onDelete: 'restrict' }),
    name: text('name').notNull().unique(),
    iconKey: text('icon_key'),
    isPublished: integer('is_published', { mode: 'boolean' }).notNull().default(true),
    sortOrder: integer('sort_order').notNull().default(0),
  },
  (table) => [index('technologies_category_sort_idx').on(table.categoryId, table.sortOrder)]
);

export const services = sqliteTable('services', {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  summary: text('summary').notNull(),
  whatWeBuild: text('what_we_build', { mode: 'json' })
    .$type<string[]>()
    .notNull()
    .default([]),
  problemSolved: text('problem_solved').notNull(),
  serviceType: text('service_type', { enum: serviceTypeValues }),
  seoTitle: text('seo_title'),
  seoDescription: text('seo_description'),
  status: text('status', { enum: publishStatusValues }).notNull().default('PUBLISHED'),
  sortOrder: integer('sort_order').notNull().default(0),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' })
    .notNull()
    .default(sql`(unixepoch() * 1000)`),
});

export const products = sqliteTable(
  'products',
  {
    id: text('id')
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    slug: text('slug').notNull().unique(),
    name: text('name').notNull(),
    tagline: text('tagline'),
    problem: text('problem').notNull(),
    targetUsers: text('target_users'),
    features: text('features', { mode: 'json' }).$type<string[]>().notNull().default([]),
    roadmap: text('roadmap', { mode: 'json' }).$type<string[]>().notNull().default([]),
    bodyMd: text('body_md'),
    productStatus: text('product_status', { enum: productStatusValues })
      .notNull()
      .default('COMING_SOON'),
    logoId: text('logo_id'),
    coverId: text('cover_id'),
    externalUrl: text('external_url'),
    demoUrl: text('demo_url'),
    isFeatured: integer('is_featured', { mode: 'boolean' }).notNull().default(false),
    status: text('status', { enum: publishStatusValues }).notNull().default('DRAFT'),
    publishedAt: integer('published_at', { mode: 'timestamp_ms' }),
    seoTitle: text('seo_title'),
    seoDescription: text('seo_description'),
    createdAt: integer('created_at', { mode: 'timestamp_ms' })
      .notNull()
      .default(sql`(unixepoch() * 1000)`),
    updatedAt: integer('updated_at', { mode: 'timestamp_ms' })
      .notNull()
      .default(sql`(unixepoch() * 1000)`),
  },
  (table) => [index('products_status_published_idx').on(table.productStatus, table.publishedAt)]
);

export const projects = sqliteTable(
  'projects',
  {
    id: text('id')
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    slug: text('slug').notNull().unique(),
    title: text('title').notNull(),
    summary: text('summary').notNull(),
    projectType: text('project_type', { enum: projectTypeValues }).notNull(),
    category: text('category', { enum: projectCategoryValues }).notNull(),
    overview: text('overview').notNull(),
    problem: text('problem').notNull(),
    solution: text('solution').notNull(),
    features: text('features', { mode: 'json' }).$type<string[]>().notNull().default([]),
    contribution: text('contribution').notNull(),
    results: text('results'),
    clientName: text('client_name'),
    liveUrl: text('live_url'),
    repoUrl: text('repo_url'),
    coverId: text('cover_id'),
    gallery: text('gallery', { mode: 'json' }).$type<unknown[]>().notNull().default([]),
    isFeatured: integer('is_featured', { mode: 'boolean' }).notNull().default(false),
    sortOrder: integer('sort_order').notNull().default(0),
    status: text('status', { enum: publishStatusValues }).notNull().default('DRAFT'),
    publishedAt: integer('published_at', { mode: 'timestamp_ms' }),
    seoTitle: text('seo_title'),
    seoDescription: text('seo_description'),
    createdAt: integer('created_at', { mode: 'timestamp_ms' })
      .notNull()
      .default(sql`(unixepoch() * 1000)`),
    updatedAt: integer('updated_at', { mode: 'timestamp_ms' })
      .notNull()
      .default(sql`(unixepoch() * 1000)`),
  },
  (table) => [
    index('projects_cat_sort_pub_idx').on(table.category, table.sortOrder, table.publishedAt),
    index('projects_sort_idx').on(table.sortOrder),
  ]
);

export const projectTechnologies = sqliteTable(
  'project_technologies',
  {
    projectId: text('project_id')
      .notNull()
      .references(() => projects.id, { onDelete: 'cascade' }),
    technologyId: text('technology_id')
      .notNull()
      .references(() => technologies.id, { onDelete: 'cascade' }),
  },
  (table) => [primaryKey({ columns: [table.projectId, table.technologyId] })]
);

export const productTechnologies = sqliteTable(
  'product_technologies',
  {
    productId: text('product_id')
      .notNull()
      .references(() => products.id, { onDelete: 'cascade' }),
    technologyId: text('technology_id')
      .notNull()
      .references(() => technologies.id, { onDelete: 'cascade' }),
  },
  (table) => [primaryKey({ columns: [table.productId, table.technologyId] })]
);

export const teamMembers = sqliteTable('team_members', {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  fullName: text('full_name').notNull(),
  roleTitle: text('role_title').notNull(),
  bio: text('bio').notNull(),
  interests: text('interests', { mode: 'json' }).$type<string[]>().notNull().default([]),
  photoId: text('photo_id'),
  links: text('links', { mode: 'json' }).$type<Record<string, string>>().notNull().default({}),
  sortOrder: integer('sort_order').notNull().default(0),
  isPublished: integer('is_published', { mode: 'boolean' }).notNull().default(true),
});

export const faqs = sqliteTable('faqs', {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  topic: text('topic').notNull(),
  question: text('question').notNull(),
  answerMd: text('answer_md').notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
  isPublished: integer('is_published', { mode: 'boolean' }).notNull().default(true),
});

export const legalDocuments = sqliteTable(
  'legal_documents',
  {
    id: text('id')
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    kind: text('kind').notNull(),
    version: text('version').notNull(),
    bodyMd: text('body_md').notNull(),
    effectiveFrom: integer('effective_from', { mode: 'timestamp_ms' }).notNull(),
  },
  (table) => [uniqueIndex('legal_documents_kind_version_idx').on(table.kind, table.version)]
);

export const siteSettings = sqliteTable('site_settings', {
  key: text('key').primaryKey(),
  value: text('value', { mode: 'json' }).$type<unknown>().notNull(),
  updatedBy: text('updated_by'),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' })
    .notNull()
    .default(sql`(unixepoch() * 1000)`),
});

export const inquiries = sqliteTable(
  'inquiries',
  {
    id: text('id')
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    fullName: text('full_name').notNull(),
    email: text('email').notNull(),
    company: text('company'),
    serviceType: text('service_type', { enum: serviceTypeValues }).notNull(),
    budget: text('budget', { enum: budgetRangeValues }).notNull().default('NOT_SURE'),
    timeline: text('timeline', { enum: timelineOptionValues }).notNull().default('FLEXIBLE'),
    message: text('message').notNull(),
    status: text('status', { enum: inquiryStatusValues }).notNull().default('NEW'),
    sourcePage: text('source_page'),
    utm: text('utm', { mode: 'json' }).$type<Record<string, string> | null>(),
    ipHash: text('ip_hash'),
    userAgent: text('user_agent'),
    spamScore: integer('spam_score').notNull().default(0),
    assignedTo: text('assigned_to'),
    createdAt: integer('created_at', { mode: 'timestamp_ms' })
      .notNull()
      .default(sql`(unixepoch() * 1000)`),
    updatedAt: integer('updated_at', { mode: 'timestamp_ms' })
      .notNull()
      .default(sql`(unixepoch() * 1000)`),
    deletedAt: integer('deleted_at', { mode: 'timestamp_ms' }),
  },
  (table) => [
    index('inquiries_status_created_idx').on(table.status, table.createdAt),
    index('inquiries_service_created_idx').on(table.serviceType, table.createdAt),
    index('inquiries_email_idx').on(table.email),
  ]
);

export const inquiryNotes = sqliteTable(
  'inquiry_notes',
  {
    id: text('id')
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    inquiryId: text('inquiry_id')
      .notNull()
      .references(() => inquiries.id, { onDelete: 'cascade' }),
    authorId: text('author_id').references(() => users.id, { onDelete: 'set null' }),
    body: text('body').notNull(),
    createdAt: integer('created_at', { mode: 'timestamp_ms' })
      .notNull()
      .default(sql`(unixepoch() * 1000)`),
  },
  (table) => [index('inquiry_notes_inquiry_created_idx').on(table.inquiryId, table.createdAt)]
);

export const consentRecords = sqliteTable('consent_records', {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  inquiryId: text('inquiry_id')
    .unique()
    .references(() => inquiries.id, { onDelete: 'cascade' }),
  subscriberId: text('subscriber_id'),
  ideaId: text('idea_id'),
  purpose: text('purpose').notNull(),
  policyVersion: text('policy_version').notNull(),
  grantedAt: integer('granted_at', { mode: 'timestamp_ms' })
    .notNull()
    .default(sql`(unixepoch() * 1000)`),
  ipHash: text('ip_hash'),
});

export const auditLogs = sqliteTable(
  'audit_logs',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    actorId: text('actor_id').references(() => users.id, { onDelete: 'set null' }),
    action: text('action').notNull(),
    entityType: text('entity_type').notNull(),
    entityId: text('entity_id'),
    before: text('before', { mode: 'json' }).$type<unknown>(),
    after: text('after', { mode: 'json' }).$type<unknown>(),
    ipHash: text('ip_hash'),
    createdAt: integer('created_at', { mode: 'timestamp_ms' })
      .notNull()
      .default(sql`(unixepoch() * 1000)`),
  },
  (table) => [
    index('audit_logs_entity_created_idx').on(table.entityType, table.entityId, table.createdAt),
    index('audit_logs_actor_created_idx').on(table.actorId, table.createdAt),
  ]
);

// Drizzle Relations
export const usersRelations = relations(users, ({ many, one }) => ({
  refreshTokens: many(refreshTokens),
  twoFactorSecret: one(twoFactorSecrets, {
    fields: [users.id],
    references: [twoFactorSecrets.userId],
  }),
  inquiryNotes: many(inquiryNotes),
  auditLogs: many(auditLogs),
}));

export const technologyCategoriesRelations = relations(technologyCategories, ({ many }) => ({
  technologies: many(technologies),
}));

export const technologiesRelations = relations(technologies, ({ one, many }) => ({
  category: one(technologyCategories, {
    fields: [technologies.categoryId],
    references: [technologyCategories.id],
  }),
  projects: many(projectTechnologies),
  products: many(productTechnologies),
}));

export const projectsRelations = relations(projects, ({ many }) => ({
  technologies: many(projectTechnologies),
}));

export const productsRelations = relations(products, ({ many }) => ({
  technologies: many(productTechnologies),
}));

export const projectTechnologiesRelations = relations(projectTechnologies, ({ one }) => ({
  project: one(projects, {
    fields: [projectTechnologies.projectId],
    references: [projects.id],
  }),
  technology: one(technologies, {
    fields: [projectTechnologies.technologyId],
    references: [technologies.id],
  }),
}));

export const productTechnologiesRelations = relations(productTechnologies, ({ one }) => ({
  product: one(products, {
    fields: [productTechnologies.productId],
    references: [products.id],
  }),
  technology: one(technologies, {
    fields: [productTechnologies.technologyId],
    references: [technologies.id],
  }),
}));

export const inquiriesRelations = relations(inquiries, ({ many, one }) => ({
  notes: many(inquiryNotes),
  consentRecord: one(consentRecords, {
    fields: [inquiries.id],
    references: [consentRecords.inquiryId],
  }),
}));

export const inquiryNotesRelations = relations(inquiryNotes, ({ one }) => ({
  inquiry: one(inquiries, {
    fields: [inquiryNotes.inquiryId],
    references: [inquiries.id],
  }),
  author: one(users, {
    fields: [inquiryNotes.authorId],
    references: [users.id],
  }),
}));
