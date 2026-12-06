import React from 'react';
import { HeroSection } from '@/sections/HeroSection';
import { ServicesOverviewSection } from '@/sections/ServicesOverviewSection';
import { SelectedWorkSection } from '@/sections/SelectedWorkSection';
import { ProcessTimelineSection } from '@/sections/ProcessTimelineSection';
import { FeaturedProductSection } from '@/sections/FeaturedProductSection';
import { FinalCtaSection } from '@/sections/FinalCtaSection';

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <ServicesOverviewSection />
      <SelectedWorkSection />
      <ProcessTimelineSection />
      <FeaturedProductSection />
      <FinalCtaSection />
    </>
  );
}
