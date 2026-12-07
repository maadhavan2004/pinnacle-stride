import { and, asc, desc, eq } from 'drizzle-orm';
import {
  servicesData,
  projectsData,
  productsData,
  teamMembersData,
  technologyCategories as fallbackTechCategories,
  faqsData,
} from '@ps/content';
import { db, isDatabaseSchemaReady } from '../../db';
import {
  services,
  projects,
  products,
  teamMembers,
  technologyCategories,
  technologies,
  faqs,
  projectCategoryValues,
} from '../../db/schema';
import { NotFoundError } from '../../common/errors';

export async function getServices() {
  if (!isDatabaseSchemaReady()) return servicesData;
  try {
    const rows = await db
      .select()
      .from(services)
      .where(eq(services.status, 'PUBLISHED'))
      .orderBy(asc(services.sortOrder));
    return rows.length > 0 ? rows : servicesData;
  } catch {
    return servicesData;
  }
}

export async function getServiceBySlug(slug: string) {
  if (isDatabaseSchemaReady()) {
    try {
      const service = await db.query.services.findFirst({
        where: eq(services.slug, slug),
      });
      if (service && service.status === 'PUBLISHED') return service;
    } catch {
      // fallback
    }
  }
  const fallback = servicesData.find((s) => s.slug === slug);
  if (!fallback) throw new NotFoundError(`Service ${slug} not found.`);
  return fallback;
}

export async function getProjects(category?: string) {
  if (!isDatabaseSchemaReady()) {
    if (category && category !== 'ALL') {
      return projectsData.filter((p) => p.category === category);
    }
    return projectsData;
  }
  try {
    const isValidCat =
      category &&
      category !== 'ALL' &&
      (projectCategoryValues as readonly string[]).includes(category);

    const rows = await db.query.projects.findMany({
      where: isValidCat
        ? and(
            eq(projects.status, 'PUBLISHED'),
            eq(projects.category, category as (typeof projectCategoryValues)[number])
          )
        : eq(projects.status, 'PUBLISHED'),
      orderBy: [asc(projects.sortOrder), desc(projects.createdAt)],
      with: {
        technologies: {
          with: {
            technology: true,
          },
        },
      },
    });
    if (rows.length > 0) return rows;
  } catch {
    // fallback
  }
  if (category && category !== 'ALL') {
    return projectsData.filter((p) => p.category === category);
  }
  return projectsData;
}

export async function getProjectBySlug(slug: string) {
  if (isDatabaseSchemaReady()) {
    try {
      const project = await db.query.projects.findFirst({
        where: eq(projects.slug, slug),
        with: {
          technologies: {
            with: {
              technology: true,
            },
          },
        },
      });
      if (project && project.status === 'PUBLISHED') return project;
    } catch {
      // fallback
    }
  }
  const fallback = projectsData.find((p) => p.slug === slug);
  if (!fallback) throw new NotFoundError(`Project ${slug} not found.`);
  return fallback;
}

export async function getProducts() {
  if (!isDatabaseSchemaReady()) return productsData;
  try {
    const rows = await db.query.products.findMany({
      where: eq(products.status, 'PUBLISHED'),
      orderBy: [desc(products.createdAt)],
      with: {
        technologies: {
          with: {
            technology: true,
          },
        },
      },
    });
    return rows.length > 0 ? rows : productsData;
  } catch {
    return productsData;
  }
}

export async function getProductBySlug(slug: string) {
  if (isDatabaseSchemaReady()) {
    try {
      const product = await db.query.products.findFirst({
        where: eq(products.slug, slug),
        with: {
          technologies: {
            with: {
              technology: true,
            },
          },
        },
      });
      if (product && product.status === 'PUBLISHED') return product;
    } catch {
      // fallback
    }
  }
  const fallback = productsData.find((p) => p.slug === slug);
  if (!fallback) throw new NotFoundError(`Product ${slug} not found.`);
  return fallback;
}

export async function getTeam() {
  if (!isDatabaseSchemaReady()) return teamMembersData;
  try {
    const rows = await db
      .select()
      .from(teamMembers)
      .where(eq(teamMembers.isPublished, true))
      .orderBy(asc(teamMembers.sortOrder));
    return rows.length > 0 ? rows : teamMembersData;
  } catch {
    return teamMembersData;
  }
}

export async function getTechnologies() {
  if (!isDatabaseSchemaReady()) return fallbackTechCategories;
  try {
    const rows = await db.query.technologyCategories.findMany({
      orderBy: [asc(technologyCategories.sortOrder)],
      with: {
        technologies: {
          where: eq(technologies.isPublished, true),
          orderBy: [asc(technologies.sortOrder)],
        },
      },
    });
    return rows.length > 0 ? rows : fallbackTechCategories;
  } catch {
    return fallbackTechCategories;
  }
}

export async function getFaqs() {
  if (!isDatabaseSchemaReady()) return faqsData;
  try {
    const rows = await db
      .select()
      .from(faqs)
      .where(eq(faqs.isPublished, true))
      .orderBy(asc(faqs.sortOrder));
    return rows.length > 0 ? rows : faqsData;
  } catch {
    return faqsData;
  }
}
