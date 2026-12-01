import React from 'react';
import type { Metadata } from 'next';
import { processContent } from '@/features/process-3d/processContent';

export const metadata: Metadata = {
  title: processContent.seo.title,
  description: processContent.seo.description,
};

export default function HowWeWorkPage() {
  return <div className="min-h-[60vh]" aria-label="Process blank slate" />;
}
