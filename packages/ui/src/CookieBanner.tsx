'use client';

import React, { useState, useEffect } from 'react';
import { Button } from './Button';
import { cn } from './utils';
import { ShieldCheck } from 'lucide-react';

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
      // Storage disabled in private browsing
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
      aria-label="Privacy Preferences"
      className={cn(
        'fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-4 left-4 sm:left-auto sm:right-5 sm:max-w-sm z-50 p-4 rounded-xl shadow-lg border border-border bg-surface text-text animate-panel-in'
      )}
    >
      <div className="flex items-start gap-2.5">
        <ShieldCheck className="w-4 h-4 text-primary shrink-0 mt-0.5" />
        <div className="space-y-1 text-xs">
          <p className="font-medium text-text text-sm">Privacy Preferences</p>
          <p className="text-text-muted leading-relaxed text-xs">
            We use strictly essential storage for session tokens and preferences. No third-party ad tracking.{' '}
            <a href="/cookies" className="text-primary hover:underline">
              Cookie Policy
            </a>.
          </p>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-end gap-2 pt-2 border-t border-border/50">
        <Button
          size="sm"
          variant="ghost"
          onClick={() => handleChoice('rejected')}
          className="text-xs min-h-[44px] lg:min-h-0 lg:h-8 px-2.5"
        >
          Essential Only
        </Button>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => handleChoice('accepted')}
          className="text-xs min-h-[44px] lg:min-h-0 lg:h-8 px-3"
        >
          Accept
        </Button>
      </div>
    </div>
  );
};
