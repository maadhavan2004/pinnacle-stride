'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';

const CommandPaletteDialog = dynamic(
  () => import('./CommandPaletteDialog').then((m) => m.CommandPaletteDialog),
  { ssr: false }
);

export const CommandPalette: React.FC = () => {
  const [open, setOpen] = useState(false);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const close = useCallback(() => {
    setOpen(false);
    const prev = previousFocusRef.current;
    previousFocusRef.current = null;
    requestAnimationFrame(() => prev?.focus());
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((wasOpen) => {
          if (!wasOpen) {
            previousFocusRef.current = document.activeElement as HTMLElement | null;
            return true;
          }
          const prev = previousFocusRef.current;
          previousFocusRef.current = null;
          requestAnimationFrame(() => prev?.focus());
          return false;
        });
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  if (!open) return null;
  return <CommandPaletteDialog onClose={close} />;
};
