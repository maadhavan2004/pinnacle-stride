import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { VenomDevStudio } from '@/features/theme/venom/VenomDevStudio';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Venom Root Studio (Dev)',
  robots: {
    index: false,
    follow: false,
  },
};

export default function VenomDevPage() {
  if (process.env.NODE_ENV !== 'development') {
    notFound();
  }

  return <VenomDevStudio />;
}
