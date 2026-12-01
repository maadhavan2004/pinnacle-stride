import React from 'react';
import { notFound } from 'next/navigation';
import { ProcessCompareClient } from '@/features/process-3d/ProcessCompareClient';

export const metadata = {
  title: 'Process Compare (Dev Only)',
  robots: { index: false, follow: false },
};

export default function ProcessComparePage() {
  if (process.env.NODE_ENV === 'production') {
    notFound();
  }

  return <ProcessCompareClient />;
}
