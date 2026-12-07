import dotenv from 'dotenv';
import path from 'node:path';
import * as argon2 from 'argon2';
import { and, eq } from 'drizzle-orm';
import {
  servicesData,
  technologyCategories,
  projectsData,
  productsData,
  teamMembersData,
  faqsData,
  legalDocuments,
} from '@ps/content';
import { db, sqlite } from './index';
import {
  users,
  technologyCategories as techCategoriesTable,
  technologies as technologiesTable,
  services as servicesTable,
  projects as projectsTable,
  projectTechnologies as projectTechTable,
  products as productsTable,
  teamMembers as teamMembersTable,
  faqs as faqsTable,
  legalDocuments as legalDocsTable,
} from './schema';

dotenv.config({ path: path.resolve(__dirname, '../../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

async function main() {
  console.log('Seeding PinnacleStride SQLite database...');

  // 1. Initial Admin User
  const adminEmail = process.env.INITIAL_OWNER_EMAIL || 'admin@pinnaclestride.com';
  const adminPassword = process.env.INITIAL_OWNER_PASSWORD || 'PinnacleStride2026!Admin';
  const hashedPassword = await argon2.hash(adminPassword);

  const existingAdmin = await db.query.users.findFirst({
    where: eq(users.email, adminEmail),
  });

  if (!existingAdmin) {
    await db.insert(users).values({
      email: adminEmail,
      passwordHash: hashedPassword,
      displayName: 'Lead Architect',
      role: 'OWNER',
      isActive: true,
    });
  }
  console.log(`Admin user seeded: ${adminEmail}`);

  // 2. Technology Categories & Items
  const techIdByName = new Map<string, string>();
  for (let catIndex = 0; catIndex < technologyCategories.length; catIndex++) {
    const cat = technologyCategories[catIndex]!;
    await db
      .insert(techCategoriesTable)
      .values({
        name: cat.name,
        sortOrder: catIndex,
      })
      .onConflictDoUpdate({
        target: techCategoriesTable.name,
        set: { sortOrder: catIndex },
      });

    const categoryRow = await db.query.technologyCategories.findFirst({
      where: eq(techCategoriesTable.name, cat.name),
    });
    if (!categoryRow) continue;

    for (let itemIndex = 0; itemIndex < cat.items.length; itemIndex++) {
      const item = cat.items[itemIndex]!;
      await db
        .insert(technologiesTable)
        .values({
          categoryId: categoryRow.id,
          name: item.name,
          sortOrder: itemIndex,
          isPublished: true,
        })
        .onConflictDoUpdate({
          target: technologiesTable.name,
          set: {
            categoryId: categoryRow.id,
            sortOrder: itemIndex,
          },
        });

      const techRow = await db.query.technologies.findFirst({
        where: eq(technologiesTable.name, item.name),
      });
      if (techRow) {
        techIdByName.set(item.name, techRow.id);
      }
    }
  }
  console.log('Technology categories and items seeded.');

  // 3. Core Services
  for (let i = 0; i < servicesData.length; i++) {
    const s = servicesData[i]!;
    await db
      .insert(servicesTable)
      .values({
        slug: s.slug,
        title: s.title,
        summary: s.summary,
        problemSolved: s.problemSolved,
        whatWeBuild: s.whatWeBuild,
        serviceType: s.serviceType,
        sortOrder: i,
        status: 'PUBLISHED',
      })
      .onConflictDoUpdate({
        target: servicesTable.slug,
        set: {
          title: s.title,
          summary: s.summary,
          problemSolved: s.problemSolved,
          whatWeBuild: s.whatWeBuild,
          serviceType: s.serviceType,
          sortOrder: i,
          status: 'PUBLISHED',
          updatedAt: new Date(),
        },
      });
  }
  console.log('Services seeded.');

  // 4. Projects
  const now = new Date();
  for (let i = 0; i < projectsData.length; i++) {
    const p = projectsData[i]!;
    await db
      .insert(projectsTable)
      .values({
        slug: p.slug,
        title: p.title,
        summary: p.summary,
        projectType: p.projectType,
        category: p.category,
        overview: p.overview,
        problem: p.problem,
        solution: p.solution,
        features: p.features,
        contribution: p.contribution,
        results: p.results ?? null,
        liveUrl: p.liveUrl ?? null,
        repoUrl: p.repoUrl ?? null,
        isFeatured: p.isFeatured,
        sortOrder: p.sortOrder,
        status: 'PUBLISHED',
        publishedAt: now,
      })
      .onConflictDoUpdate({
        target: projectsTable.slug,
        set: {
          title: p.title,
          summary: p.summary,
          projectType: p.projectType,
          category: p.category,
          overview: p.overview,
          problem: p.problem,
          solution: p.solution,
          features: p.features,
          contribution: p.contribution,
          results: p.results ?? null,
          liveUrl: p.liveUrl ?? null,
          repoUrl: p.repoUrl ?? null,
          isFeatured: p.isFeatured,
          sortOrder: p.sortOrder,
          status: 'PUBLISHED',
          publishedAt: now,
          updatedAt: now,
        },
      });

    const projectRow = await db.query.projects.findFirst({
      where: eq(projectsTable.slug, p.slug),
    });

    if (projectRow && p.technologies?.length) {
      for (const techName of p.technologies) {
        const techId = techIdByName.get(techName);
        if (techId) {
          await db
            .insert(projectTechTable)
            .values({
              projectId: projectRow.id,
              technologyId: techId,
            })
            .onConflictDoNothing();
        }
      }
    }
  }
  console.log('Projects seeded.');

  // 5. Products
  for (const pr of productsData) {
    await db
      .insert(productsTable)
      .values({
        slug: pr.slug,
        name: pr.name,
        tagline: pr.tagline ?? null,
        problem: pr.problem,
        targetUsers: pr.targetUsers ?? null,
        features: pr.features,
        roadmap: pr.roadmap,
        bodyMd: pr.bodyMd ?? null,
        productStatus: pr.productStatus,
        isFeatured: pr.isFeatured,
        status: 'PUBLISHED',
        publishedAt: now,
      })
      .onConflictDoUpdate({
        target: productsTable.slug,
        set: {
          name: pr.name,
          tagline: pr.tagline ?? null,
          problem: pr.problem,
          targetUsers: pr.targetUsers ?? null,
          features: pr.features,
          roadmap: pr.roadmap,
          bodyMd: pr.bodyMd ?? null,
          productStatus: pr.productStatus,
          isFeatured: pr.isFeatured,
          status: 'PUBLISHED',
          publishedAt: now,
          updatedAt: now,
        },
      });
  }
  console.log('Products seeded.');

  // 6. Team Members (idempotent by fullName)
  for (const tm of teamMembersData) {
    const existingMember = await db.query.teamMembers.findFirst({
      where: eq(teamMembersTable.fullName, tm.fullName),
    });
    if (existingMember) {
      await db
        .update(teamMembersTable)
        .set({
          roleTitle: tm.roleTitle,
          bio: tm.bio,
          interests: tm.interests,
          links: tm.links,
          sortOrder: tm.sortOrder,
          isPublished: tm.isPublished,
        })
        .where(eq(teamMembersTable.id, existingMember.id));
    } else {
      await db.insert(teamMembersTable).values({
        fullName: tm.fullName,
        roleTitle: tm.roleTitle,
        bio: tm.bio,
        interests: tm.interests,
        links: tm.links,
        sortOrder: tm.sortOrder,
        isPublished: tm.isPublished,
      });
    }
  }
  console.log('Team members seeded.');

  // 7. FAQs (idempotent by question)
  for (const f of faqsData) {
    const existingFaq = await db.query.faqs.findFirst({
      where: eq(faqsTable.question, f.question),
    });
    if (existingFaq) {
      await db
        .update(faqsTable)
        .set({
          topic: f.topic,
          answerMd: f.answerMd,
          sortOrder: f.sortOrder,
          isPublished: f.isPublished,
        })
        .where(eq(faqsTable.id, existingFaq.id));
    } else {
      await db.insert(faqsTable).values({
        topic: f.topic,
        question: f.question,
        answerMd: f.answerMd,
        sortOrder: f.sortOrder,
        isPublished: f.isPublished,
      });
    }
  }
  console.log('FAQs seeded.');

  // 8. Legal Documents
  const effectiveDate = new Date('2026-10-31');
  for (const key of Object.keys(legalDocuments)) {
    const doc = legalDocuments[key]!;
    const bodyMarkdown = doc.sections.map((s) => `### ${s.heading}\n\n${s.content}`).join('\n\n');
    const existingDoc = await db.query.legalDocuments.findFirst({
      where: and(eq(legalDocsTable.kind, doc.kind), eq(legalDocsTable.version, '1.0')),
    });
    if (existingDoc) {
      await db
        .update(legalDocsTable)
        .set({
          bodyMd: bodyMarkdown,
          effectiveFrom: effectiveDate,
        })
        .where(eq(legalDocsTable.id, existingDoc.id));
    } else {
      await db.insert(legalDocsTable).values({
        kind: doc.kind,
        version: '1.0',
        bodyMd: bodyMarkdown,
        effectiveFrom: effectiveDate,
      });
    }
  }
  console.log('Legal documents seeded.');
  console.log('Database seeding finished successfully.');
}

main()
  .catch((e) => {
    console.error('Error during seeding:', e);
    process.exit(1);
  })
  .finally(() => {
    sqlite.close();
  });
