'use client';

import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { ExperienceProvider, useExperience } from './ExperienceContext';
import { ReadabilityScrim } from './ReadabilityScrim';
import { TransitionOverlay } from './TransitionOverlay';

const DynamicExperienceCanvas = dynamic(
  () => import('./ExperienceCanvas').then((m) => m.ExperienceCanvas),
  { ssr: false }
);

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

const NO_CANVAS_ROUTES = ['/admin', '/privacy', '/terms', '/cookies'];

function isNoCanvasRoute(pathname: string): boolean {
  return NO_CANVAS_ROUTES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

const CanvasMount: React.FC = () => {
  const { webGLSupported } = useExperience();

  if (!webGLSupported) {
    return (
      <div
        className="fixed inset-0 z-0 pointer-events-none flex items-center justify-center lg:justify-end lg:pr-[12vw]"
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 24 24"
          className="w-64 h-64 sm:w-80 sm:h-80 opacity-20 text-primary"
          fill="currentColor"
        >
          <path d="M12 2.5 L21.5 19.5 L2.5 19.5 Z M12 5.4 L5.2 17.6 L18.8 17.6 Z" />
          <path d="M7.1 19.1 L11.4 10.7 C11.7 10.1 12.4 10.1 12.7 10.7 L14.5 14.0 L16.8 9.2 L18.2 9.8 L15.2 16.0 C14.9 16.6 14.2 16.6 13.9 16.0 L12.0 12.6 L8.5 19.7 Z" />
          <circle cx="17.5" cy="7.4" r="1.6" />
        </svg>
      </div>
    );
  }

  return <DynamicExperienceCanvas />;
};

const BackdropLayers: React.FC = () => {
  const pathname = usePathname() || '/';
  if (isNoCanvasRoute(pathname)) return null;

  return (
    <>
      <CanvasMount />
      <ReadabilityScrim />
    </>
  );
};

export const ExperienceShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <ExperienceProvider>
      <BackdropLayers />
      <TransitionOverlay />
      <DebugMount />
      {children}
    </ExperienceProvider>
  );
};
