'use client';

import React, { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

const HERO_SCROLL_THRESHOLD_PX = 220;

/**
 * Full-screen dark scrim layered above the WebGL canvas (z-[1]) and behind page content.
 * Stays transparent over the home hero so the 3D particle centerpiece pops,
 * then smoothly fades in once scrolled past the hero and across all inner routes.
 */
export const ReadabilityScrim: React.FC = () => {
  const pathname = usePathname() || '/';
  const [scrolledPastHero, setScrolledPastHero] = useState(false);

  useEffect(() => {
    if (pathname !== '/') {
      setScrolledPastHero(false);
      return;
    }

    const syncScroll = () => {
      const next = window.scrollY > HERO_SCROLL_THRESHOLD_PX;
      setScrolledPastHero((prev) => (prev === next ? prev : next));
    };

    syncScroll();
    window.addEventListener('scroll', syncScroll, { passive: true });
    return () => window.removeEventListener('scroll', syncScroll);
  }, [pathname]);

  if (pathname.startsWith('/admin')) {
    return null;
  }

  const isVisible = pathname !== '/' || scrolledPastHero;

  return (
    <div
      data-testid="readability-scrim"
      aria-hidden="true"
      className={`fixed inset-0 z-[1] pointer-events-none transition-opacity duration-500 ease-out ${
        isVisible ? 'opacity-100' : 'opacity-0'
      }`}
      style={{
        background:
          'radial-gradient(ellipse 85% 75% at 50% 42%, rgba(11, 12, 14, 0.46) 0%, rgba(11, 12, 14, 0.66) 55%, rgba(11, 12, 14, 0.78) 100%)',
      }}
    />
  );
};
