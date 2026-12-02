'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { ExperienceProvider, useExperience } from './ExperienceContext';
import { TransitionOverlay } from './TransitionOverlay';

const DynamicExperienceCanvas = dynamic(
  () => import('./ExperienceCanvas').then((m) => m.ExperienceCanvas),
  { ssr: false }
);

const CanvasMount: React.FC = () => {
  const { webGLSupported } = useExperience();
  const pathname = usePathname() || '/';
  // Keep /admin control-plane isolated without background WebGL overhead
  if (!webGLSupported || pathname.startsWith('/admin')) return null;
  return <DynamicExperienceCanvas />;
};

export const ExperienceShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <ExperienceProvider>
      <CanvasMount />
      <TransitionOverlay />
      {children}
    </ExperienceProvider>
  );
};
