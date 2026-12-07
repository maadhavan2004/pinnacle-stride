import React, { useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Search, SunMoon } from 'lucide-react';
import { primaryNavItems, serviceNavItems } from '@ps/content';
import { useOptionalTheme } from '@/features/theme/ThemeProvider';

interface PaletteAction {
  id: string;
  label: string;
  group: string;
  run: () => void;
}

export interface CommandPaletteDialogProps {
  onClose: () => void;
}

export const CommandPaletteDialog: React.FC<CommandPaletteDialogProps> = ({ onClose }) => {
  const navigateRouter = useNavigate();
  const themeCtx = useOptionalTheme();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const dialogRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const actions = useMemo<PaletteAction[]>(() => {
    const navigate = (href: string) => {
      const doc = document as Document & {
        startViewTransition?: (cb: () => void) => { finished: Promise<void> };
      };
      onClose();
      if (
        doc.startViewTransition &&
        !doc.hidden &&
        !window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ) {
        doc.documentElement.dataset.vtKind = 'route';
        const vt = doc.startViewTransition(() => {
          flushSync(() => {
            navigateRouter(href);
          });
        });
        vt.finished.finally(() => {
          delete doc.documentElement.dataset.vtKind;
        });
      } else {
        navigateRouter(href);
      }
    };

    return [
      { id: 'home', label: 'Home', group: 'Pages', run: () => navigate('/') },
      ...primaryNavItems.map((item) => ({
        id: `nav-${item.href}`,
        label: item.label,
        group: 'Pages',
        run: () => navigate(item.href),
      })),
      {
        id: 'contact',
        label: 'Start a project',
        group: 'Pages',
        run: () => navigate('/contact'),
      },
      ...serviceNavItems.map((item) => ({
        id: `svc-${item.href}`,
        label: item.label,
        group: 'Services',
        run: () => navigate(item.href),
      })),
      {
        id: 'toggle-theme',
        label: themeCtx?.theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme',
        group: 'Preferences',
        run: () => {
          onClose();
          themeCtx?.toggleTheme();
        },
      },
    ];
  }, [navigateRouter, onClose, themeCtx]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (a) => a.label.toLowerCase().includes(q) || a.group.toLowerCase().includes(q)
    );
  }, [actions, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    inputRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'input, button:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusables.length === 0) return;
        const first = focusables[0]!;
        const last = focusables[focusables.length - 1]!;
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => (filtered.length ? (i + 1) % filtered.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0));
    } else if (e.key === 'Enter' && filtered[activeIndex]) {
      e.preventDefault();
      filtered[activeIndex].run();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[14vh] px-4 bg-bg/75"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Quick navigation"
        className="ps-dialog-enter w-full max-w-lg rounded-lg border border-border bg-surface text-text overflow-hidden"
      >
        <div className="flex items-center gap-3 px-4 border-b border-border">
          <Search className="w-4 h-4 text-text-subtle shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder="Jump to a page or service..."
            aria-label="Search navigation"
            aria-activedescendant={
              filtered[activeIndex] ? `cp-${filtered[activeIndex].id}` : undefined
            }
            className="w-full h-12 bg-transparent text-body text-text placeholder:text-text-subtle focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="text-caption text-text-subtle hover:text-text px-2 py-1 rounded border border-border"
          >
            Esc
          </button>
        </div>

        <ul role="listbox" className="max-h-72 overflow-y-auto p-2 space-y-0.5">
          {filtered.length === 0 ? (
            <li className="px-3 py-6 text-center text-caption text-text-muted">
              No matching pages or services.
            </li>
          ) : (
            filtered.map((item, idx) => {
              const selected = idx === activeIndex;
              return (
                <li key={item.id} id={`cp-${item.id}`} role="option" aria-selected={selected}>
                  <button
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={item.run}
                    className={`w-full flex items-center justify-between gap-3 px-3 min-h-[44px] rounded-md text-left transition-colors duration-fast ease-out ${
                      selected
                        ? 'bg-surface-hover text-text'
                        : 'text-text-muted hover:text-text hover:bg-surface-hover'
                    }`}
                  >
                    <span className="text-caption font-medium">{item.label}</span>
                    <span className="inline-flex items-center gap-2 text-caption text-text-subtle">
                      <span>{item.group}</span>
                      {item.id === 'toggle-theme' ? (
                        <SunMoon className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                    </span>
                  </button>
                </li>
              );
            })
          )}
        </ul>
      </div>
    </div>
  );
};
