import React, { Suspense, lazy, useCallback, useEffect, useRef } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setCommandPaletteOpen } from '@/store/slices/uiSlice';

const CommandPaletteDialog = lazy(() =>
  import('./CommandPaletteDialog').then((m) => ({ default: m.CommandPaletteDialog }))
);

export const CommandPalette: React.FC = () => {
  const dispatch = useAppDispatch();
  const open = useAppSelector((state) => state.ui.commandPaletteOpen);
  const openRef = useRef(open);
  openRef.current = open;
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const close = useCallback(() => {
    dispatch(setCommandPaletteOpen(false));
    const prev = previousFocusRef.current;
    previousFocusRef.current = null;
    requestAnimationFrame(() => prev?.focus());
  }, [dispatch]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (!openRef.current) {
          previousFocusRef.current = document.activeElement as HTMLElement | null;
          dispatch(setCommandPaletteOpen(true));
        } else {
          dispatch(setCommandPaletteOpen(false));
          const prev = previousFocusRef.current;
          previousFocusRef.current = null;
          requestAnimationFrame(() => prev?.focus());
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [dispatch]);

  if (!open) return null;
  return (
    <Suspense fallback={null}>
      <CommandPaletteDialog onClose={close} />
    </Suspense>
  );
};
