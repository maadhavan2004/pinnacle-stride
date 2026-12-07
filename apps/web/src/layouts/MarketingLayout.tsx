import React from 'react';
import { Outlet } from 'react-router-dom';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { SkipLink } from '@/components/SkipLink';
import { CookieBanner } from '@ps/ui';
import { ScrollProgress, CommandPalette } from '@/components/motion';
import { TabTitleEgg } from '@/components/micro/TabTitleEgg';

export const MarketingLayout: React.FC = () => {
  return (
    <>
      <ScrollProgress />
      <SkipLink />
      <Header />
      <main id="main-content" className="flex-1 w-full relative z-10">
        <Outlet />
      </main>
      <Footer />
      <CookieBanner />
      <CommandPalette />
      <TabTitleEgg />
    </>
  );
};
