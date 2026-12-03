'use client';

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useExperience } from './ExperienceContext';

gsap.registerPlugin(ScrollTrigger);

export const HomeScrollSync: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { progressRef, reducedMotion, webGLSupported } = useExperience();

  useEffect(() => {
    if (reducedMotion || !webGLSupported || !containerRef.current) return;

    ScrollTrigger.config({ ignoreMobileResize: true });

    const trigger = ScrollTrigger.create({
      trigger: containerRef.current,
      start: 'top top+=56',
      end: 'bottom bottom',
      scrub: 0.35,
      onUpdate: (self) => {
        progressRef.current = self.progress;
      },
    });

    return () => {
      trigger.kill();
    };
  }, [progressRef, reducedMotion, webGLSupported]);

  return (
    <div ref={containerRef} className="relative">
      {children}
    </div>
  );
};
