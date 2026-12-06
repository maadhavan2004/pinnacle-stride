import { processStages, deliveryModel } from './stages';
import { faqsData } from './faqs';

export interface DeliveryPrinciple {
  id: string;
  title: string;
  description: string;
}

export const processContent = {
  eyebrow: 'How we work',
  title: 'Five stages from discovery to production launch.',
  description:
    'A structured, transparent workflow designed so founders and teams always know what is being built, why, and what comes next.',
  stages: processStages,
  principlesSection: {
    eyebrow: 'Delivery standards',
    title: 'Built for clarity and full ownership.',
    description:
      'Every project operates on written architecture decisions, scheduled demos, and clean handovers.',
    items: [
      {
        id: 'communication-cadence',
        title: 'Predictable communication',
        description: deliveryModel.cadence,
      },
      {
        id: 'code-ownership',
        title: '100% code ownership',
        description: deliveryModel.codeOwnership,
      },
      {
        id: 'hosting-freedom',
        title: 'No vendor lock-in',
        description: deliveryModel.hostingFreedom,
      },
    ] as DeliveryPrinciple[],
  },
  faqsSection: {
    eyebrow: 'Frequently asked questions',
    title: 'Clear answers on pricing, timelines, and ownership.',
    description:
      'Straightforward terms regarding project budgets, delivery schedules, IP rights, and post-launch support.',
    items: faqsData,
  },
  cta: {
    title: 'Have a project in mind?',
    description: 'Share your goals and constraints. We will respond within two business days.',
    primaryLabel: 'Start a project',
    primaryHref: '/contact',
    secondaryLabel: 'See selected work',
    secondaryHref: '/projects',
  },
};
