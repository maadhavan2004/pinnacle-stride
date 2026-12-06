export const homeContent = {
  hero: {
    titleLead: 'We build software products and the digital systems ',
    titleHighlight: 'businesses',
    titleTail: ' rely on.',
    subtitle:
      'Custom web applications, practical AI tools, and reliable cloud platforms—scoped clearly and delivered with full code ownership.',
    primaryCta: { label: 'Start a project', href: '/contact' },
    secondaryCta: { label: 'See our work', href: '/projects' },
    proofStrip: [
      { label: 'Code ownership', value: '100% yours' },
      { label: 'Delivery model', value: 'Fixed-scope milestones' },
      { label: 'Collaboration', value: 'Remote-first · IST' },
    ],
  },
  servicesOverview: {
    eyebrow: 'What we do',
    title: 'Software built for real operational needs',
    description:
      'Whether you need a fast website that brings in customers or a bespoke internal platform, we scope honestly and ship maintainable systems.',
  },
  selectedWork: {
    eyebrow: 'Selected work',
    title: 'Recent products and client builds',
    description:
      'Representative software across knowledge search, backoffice operations, and container observability.',
    viewAllLabel: 'View all work',
    stackSummary: 'Core stack: Next.js · NestJS · PostgreSQL · Python · AWS',
  },
  processTimeline: {
    eyebrow: 'How we work',
    title: 'Five clear steps from scope to launch',
    description:
      'Written specifications, weekly demos, and predictable milestone handoffs.',
    linkLabel: 'Explore the process',
  },
  featuredProduct: {
    eyebrow: 'Our products',
    title: 'In-house software for recurring engineering challenges',
    ctaLabel: 'Explore our products',
  },
  finalCta: {
    title: 'Ready to scope your next build?',
    description:
      'Share your goals, timeline, and constraints. We respond with a straightforward feasibility note within one business day.',
    ctaLabel: 'Start a project',
    email: 'hello@pinnaclestride.com',
  },
} as const;
