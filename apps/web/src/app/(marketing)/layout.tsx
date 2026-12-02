import React from 'react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { SkipLink } from '@/components/SkipLink';
import { CookieBanner } from '@ps/ui';

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SkipLink />
      <Header />
      <main id="main-content" className="flex-1 w-full relative z-10">
        {children}
      </main>
      <Footer />
      <CookieBanner />
    </>
  );
}
