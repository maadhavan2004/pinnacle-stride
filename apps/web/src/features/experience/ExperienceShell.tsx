'use client';

import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { ExperienceProvider } from './ExperienceContext';
import { TransitionOverlay } from './TransitionOverlay';

const DynamicDebugOverlay = dynamic(
  () => import('./ExperienceDebugOverlay').then((m) => m.ExperienceDebugOverlay),
  { ssr: false }
);

const DebugMount: React.FC = () => {
  const [enabled, setEnabled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    setEnabled(params.get('debug') === '1');
  }, [pathname]);

  if (!enabled) return null;
  return <DynamicDebugOverlay />;
};

export const ExperienceShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <ExperienceProvider>
      <TransitionOverlay />
      <DebugMount />
      {children}
    </ExperienceProvider>
  );
};
