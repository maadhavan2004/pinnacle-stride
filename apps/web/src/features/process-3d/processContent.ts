import { processStages, deliveryModel, faqsData, type ProcessStage } from '@ps/content';
import type { FAQ } from '@ps/schemas';

export type ProcessIconKey = 'compass' | 'file-code' | 'code-2' | 'shield-check' | 'rocket';

export interface ProcessStationItem extends ProcessStage {
  iconKey: ProcessIconKey;
  codeLabel: string;
}

export interface DeliveryPrincipleItem {
  id: string;
  iconKey: 'message-square' | 'shield-check' | 'terminal';
  title: string;
  description: string;
  accentTone: 'primary' | 'emerald' | 'sky';
}

export interface ProcessContent {
  seo: {
    title: string;
    description: string;
  };
  hero: {
    eyebrow: string;
    titleLine1: string;
    titleHighlight: string;
    description: string;
  };
  stages: ProcessStationItem[];
  principlesSection: {
    eyebrow: string;
    title: string;
    description: string;
    items: DeliveryPrincipleItem[];
  };
  faqsSection: {
    eyebrow: string;
    title: string;
    description: string;
    items: FAQ[];
  };
  cta: {
    label: string;
    href: string;
    secondaryLabel: string;
    secondaryHref: string;
  };
}

const iconKeys: Record<number, ProcessIconKey> = {
  1: 'compass',
  2: 'file-code',
  3: 'code-2',
  4: 'shield-check',
  5: 'rocket',
};

export const STATION_CURVE_TS = [0.14, 0.33, 0.52, 0.71, 0.89] as const;

export const processContent: ProcessContent = {
  seo: {
    title: 'How We Work — The 5-Stage Engineering Process',
    description:
      'Our transparent, disciplined five-stage delivery process from discovery to long-term maintenance. No vendor lock-in, full code ownership.',
  },
  hero: {
    eyebrow: 'Transparent Delivery Methodology',
    titleLine1: 'How We Work:',
    titleHighlight: 'The Automated Project Journey.',
    description:
      'Watch how we engineer concepts into production-ready digital solutions. Follow the sequential construction from Discovery to Launch with verifiable milestone accountability.',
  },
  stages: processStages.map((stage) => ({
    ...stage,
    iconKey: iconKeys[stage.step] ?? 'compass',
    codeLabel: `0${stage.step}`,
  })),
  principlesSection: {
    eyebrow: 'Commercial Principles',
    title: 'Communication, Ownership & Maintenance',
    description:
      'Clear expectations on how we collaborate, guarantee code ownership, and handle long-term operations.',
    items: [
      {
        id: 'communication-cadence',
        iconKey: 'message-square',
        title: 'Communication Cadence',
        description: deliveryModel.cadence,
        accentTone: 'primary',
      },
      {
        id: 'code-ownership',
        iconKey: 'shield-check',
        title: '100% Code Ownership',
        description: deliveryModel.codeOwnership,
        accentTone: 'emerald',
      },
      {
        id: 'hosting-freedom',
        iconKey: 'terminal',
        title: 'Hosting Freedom',
        description: deliveryModel.hostingFreedom,
        accentTone: 'sky',
      },
    ],
  },
  faqsSection: {
    eyebrow: 'Clarity & Honesty',
    title: 'Frequently Asked Questions',
    description:
      'Clear answers regarding timelines, pricing ranges, code ownership, and long-term maintenance.',
    items: faqsData,
  },
  cta: {
    label: 'Discuss Your Requirements',
    href: '/contact',
    secondaryLabel: 'Browse Case Studies',
    secondaryHref: '/projects',
  },
};
