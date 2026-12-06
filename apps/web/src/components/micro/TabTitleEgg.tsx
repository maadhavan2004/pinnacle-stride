'use client';

import { useEffect, useRef } from 'react';

const AWAY_TITLE = "Come back, we'll keep the summit warm";

export function TabTitleEgg(): null {
  const savedTitleRef = useRef<string | null>(null);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (document.title !== AWAY_TITLE) {
          savedTitleRef.current = document.title;
          document.title = AWAY_TITLE;
        }
      } else if (savedTitleRef.current !== null) {
        document.title = savedTitleRef.current;
        savedTitleRef.current = null;
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (savedTitleRef.current !== null) {
        document.title = savedTitleRef.current;
        savedTitleRef.current = null;
      }
    };
  }, []);

  return null;
}
