import { servicesData } from './services';

export interface NavLinkItem {
  href: string;
  label: string;
}

export interface ServiceNavItem extends NavLinkItem {
  description: string;
}

export interface FooterColumn {
  heading: string;
  links: NavLinkItem[];
}

export const siteMeta = {
  name: 'PinnacleStride',
  tagline: 'Build Beyond. Stride Ahead.',
  description:
    'A product-building software startup delivering custom web, full-stack, and AI systems for growing businesses.',
  email: 'hello@pinnaclestride.com',
  location: 'Remote-first · Operating in IST (UTC+5:30)',
  availability: 'Taking new projects',
  copyright: '© 2026 PinnacleStride. All rights reserved.',
  social: {
    github: 'https://github.com/pinnaclestride',
    linkedin: 'https://linkedin.com/company/pinnaclestride',
  },
} as const;

const shortServiceDescriptions: Record<string, string> = {
  'websites-business-solutions': 'Fast marketing sites, portals, and conversion funnels.',
  'full-stack-development': 'Type-safe SaaS platforms and internal business tools.',
  'ai-machine-learning': 'Custom predictive models and operational ML pipelines.',
  'genai-agentic-ai': 'Grounded search assistants and document workflows.',
  'cloud-deployment-integrations': 'Reliable hosting, CI/CD pipelines, and observability.',
};

const shortServiceLabels: Record<string, string> = {
  'websites-business-solutions': 'Websites & solutions',
  'full-stack-development': 'Full-stack applications',
  'ai-machine-learning': 'AI & machine learning',
  'genai-agentic-ai': 'Generative & agentic AI',
  'cloud-deployment-integrations': 'Cloud & integrations',
};

export const serviceNavItems: ServiceNavItem[] = servicesData.map((service) => ({
  href: `/services/${service.slug}`,
  label: shortServiceLabels[service.slug] ?? service.title,
  description: shortServiceDescriptions[service.slug] ?? service.tagline,
}));

export const primaryNavItems: NavLinkItem[] = [
  { href: '/projects', label: 'Work' },
  { href: '/products', label: 'Products' },
  { href: '/about', label: 'About' },
  { href: '/how-we-work', label: 'Process' },
];

export const footerColumns: FooterColumn[] = [
  {
    heading: 'Company',
    links: [
      { href: '/about', label: 'About' },
      { href: '/projects', label: 'Work' },
      { href: '/products', label: 'Products' },
      { href: '/how-we-work', label: 'Process' },
      { href: '/contact', label: 'Contact' },
    ],
  },
  {
    heading: 'Services',
    links: serviceNavItems.map(({ href, label }) => ({ href, label })),
  },
  {
    heading: 'Legal',
    links: [
      { href: '/privacy', label: 'Privacy policy' },
      { href: '/terms', label: 'Terms of service' },
      { href: '/cookies', label: 'Cookie policy' },
    ],
  },
];
