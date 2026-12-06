'use client';

import React, { useState, useEffect } from 'react';
import { Button } from './Button';

export const CookieBanner: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    try {
      const consent = window.localStorage.getItem('ps_cookie_consent');
      if (!consent) {
        const timer = setTimeout(() => setIsVisible(true), 1200);
        return () => clearTimeout(timer);
      }
    } catch {
      // Storage disabled
    }
  }, []);

  const handleChoice = (choice: 'accepted' | 'rejected') => {
    try {
      window.localStorage.setItem('ps_cookie_consent', choice);
    } catch {
      // Ignore storage errors
    }
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div
      role="region"
      aria-label="Privacy preferences"
      className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 left-4 sm:left-auto sm:right-6 sm:max-w-sm z-50 p-4 rounded-lg border border-border bg-surface text-text"
    >
      <div className="space-y-1">
        <p className="font-medium text-text text-caption">Privacy preferences</p>
        <p className="text-text-muted text-caption">
          We use essential storage only for session and theme preferences. No third-party tracking.{' '}
          <a href="/cookies" className="text-accent-ink underline underline-offset-2">
            Cookie policy
          </a>
          .
        </p>
      </div>

      <div className="mt-3 flex items-center justify-end gap-2 pt-3 border-t border-border-subtle">
        <Button size="sm" variant="ghost" onClick={() => handleChoice('rejected')}>
          Essential only
        </Button>
        <Button size="sm" variant="secondary" onClick={() => handleChoice('accepted')}>
          Accept
        </Button>
      </div>
    </div>
  );
};
