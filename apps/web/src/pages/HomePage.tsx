import React from 'react';
import { HeroSection } from '@/sections/HeroSection';
import { ServicesOverviewSection } from '@/sections/ServicesOverviewSection';
import { SelectedWorkSection } from '@/sections/SelectedWorkSection';
import { ProcessTimelineSection } from '@/sections/ProcessTimelineSection';
import { FeaturedProductSection } from '@/sections/FeaturedProductSection';
import { FinalCtaSection } from '@/sections/FinalCtaSection';
import { PageMeta } from '@/components/PageMeta';

export default function HomePage() {
  return (
    <>
      <PageMeta
        title="PinnacleStride — Product-Building Startup & Digital Solutions"
        description="A product-building technology startup that also delivers custom digital solutions to businesses. Fast, elegant, accessible web applications and AI systems."
      />
      <HeroSection />
      <ServicesOverviewSection />
      <SelectedWorkSection />
      <ProcessTimelineSection />
      <FeaturedProductSection />
      <FinalCtaSection />
    </>
  );
}
