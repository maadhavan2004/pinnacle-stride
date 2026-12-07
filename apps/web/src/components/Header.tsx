import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { Container, Logo, buttonVariants, cn } from '@ps/ui';
import { primaryNavItems, serviceNavItems } from '@ps/content';
import { ThemeToggle } from '@/features/theme/ThemeToggle';
import { MagneticCta, TransitionLink } from '@/components/motion';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  closeAllMenus,
  setMobileMenuOpen as setMobileMenuOpenAction,
  setServicesMenuOpen as setServicesMenuOpenAction,
} from '@/store/slices/uiSlice';

export const Header: React.FC = () => {
  const { pathname } = useLocation();
  const dispatch = useAppDispatch();
  const servicesOpen = useAppSelector((state) => state.ui.servicesMenuOpen);
  const mobileMenuOpen = useAppSelector((state) => state.ui.mobileMenuOpen);
  const setServicesOpen = useCallback(
    (next: boolean | ((prev: boolean) => boolean)) => {
      const value = typeof next === 'function' ? next(servicesOpen) : next;
      dispatch(setServicesMenuOpenAction(value));
    },
    [dispatch, servicesOpen]
  );
  const setMobileMenuOpen = useCallback(
    (next: boolean | ((prev: boolean) => boolean)) => {
      const value = typeof next === 'function' ? next(mobileMenuOpen) : next;
      dispatch(setMobileMenuOpenAction(value));
    },
    [dispatch, mobileMenuOpen]
  );
  const [isScrolled, setIsScrolled] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const [hasFocusWithin, setHasFocusWithin] = useState(false);

  const headerRef = useRef<HTMLElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const servicesButtonRef = useRef<HTMLButtonElement>(null);
  const mobileButtonRef = useRef<HTMLButtonElement>(null);
  const mobileSheetRef = useRef<HTMLDivElement>(null);
  const lastScrollY = useRef(0);

  // Close menus cleanly on navigation
  useEffect(() => {
    dispatch(closeAllMenus());
    setIsHidden(false);
  }, [dispatch, pathname]);

  // Smart scroll listener: hairline fade at 8px, hide on scroll-down unless menu/focus active
  useEffect(() => {
    if (typeof window === 'undefined') return;
    lastScrollY.current = window.scrollY;
    setIsScrolled(window.scrollY > 8);

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let rafId = 0;

    const update = () => {
      rafId = 0;
      if (document.hidden) return;
      const y = window.scrollY;
      setIsScrolled(y > 8);

      if (reducedMotion.matches || servicesOpen || mobileMenuOpen || hasFocusWithin || y <= 80) {
        setIsHidden(false);
        lastScrollY.current = y;
        return;
      }

      const delta = y - lastScrollY.current;
      if (delta > 6) {
        setIsHidden(true);
      } else if (delta < -4) {
        setIsHidden(false);
      }
      lastScrollY.current = y;
    };

    const onScroll = () => {
      if (rafId !== 0 || document.hidden) return;
      rafId = window.requestAnimationFrame(update);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
    };
  }, [servicesOpen, mobileMenuOpen, hasFocusWithin]);

  // Outside click and Escape handling for desktop Services dropdown
  useEffect(() => {
    if (!servicesOpen) return;

    const handlePointerDown = (e: PointerEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setServicesOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setServicesOpen(false);
        servicesButtonRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [servicesOpen, setServicesOpen]);

  // Focus trap & Escape handling for full-width mobile sheet
  useEffect(() => {
    if (!mobileMenuOpen) return;

    const sheet = mobileSheetRef.current;
    const focusables = sheet
      ? Array.from(
          sheet.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        )
      : [];
    focusables[0]?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setMobileMenuOpen(false);
        mobileButtonRef.current?.focus();
        return;
      }

      if (e.key === 'Tab' && focusables.length > 0) {
        const container = headerRef.current;
        const allFocusables = container
          ? Array.from(
              container.querySelectorAll<HTMLElement>(
                'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
              )
            ).filter((el) => el.offsetParent !== null)
          : focusables;

        if (allFocusables.length === 0) return;
        const first = allFocusables[0]!;
        const last = allFocusables[allFocusables.length - 1]!;

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen, setMobileMenuOpen]);

  const handleServicesButtonKeyDown = useCallback((e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setServicesOpen(true);
      requestAnimationFrame(() => {
        const firstLink =
          dropdownRef.current?.querySelector<HTMLAnchorElement>('#services-menu a[href]');
        firstLink?.focus();
      });
    }
  }, [setServicesOpen]);

  const isServicesActive = pathname.startsWith('/services');

  const isHeaderHidden = isHidden && !servicesOpen && !mobileMenuOpen && !hasFocusWithin;

  return (
    <header
      ref={headerRef}
      onFocusCapture={() => setHasFocusWithin(true)}
      onBlurCapture={(e) => {
        if (!headerRef.current?.contains(e.relatedTarget as Node | null)) {
          setHasFocusWithin(false);
        }
      }}
      className={cn(
        'sticky top-0 z-40 w-full bg-bg pt-[env(safe-area-inset-top)] transition-transform duration-base ease-out',
        isHeaderHidden ? '-translate-y-full' : mobileMenuOpen ? 'transform-none' : 'translate-y-0'
      )}
    >
      <Container>
        <div className="h-16 flex items-center justify-between gap-2 lg:gap-4">
          <TransitionLink
            href="/"
            aria-label="PinnacleStride home"
            className="shrink-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
          >
            <Logo size="sm" />
          </TransitionLink>

          <nav
            className="hidden md:flex items-center gap-3 lg:gap-6"
            aria-label="Primary navigation"
          >
            <div ref={dropdownRef} className="relative">
              <button
                ref={servicesButtonRef}
                type="button"
                aria-expanded={servicesOpen}
                aria-controls="services-menu"
                onClick={() => setServicesOpen((open) => !open)}
                onKeyDown={handleServicesButtonKeyDown}
                className={cn(
                  'group inline-flex items-center gap-1 min-h-[44px] px-1 text-caption transition-colors duration-fast ease-out rounded-md',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg',
                  isServicesActive ? 'text-text' : 'text-text-muted hover:text-text'
                )}
              >
                <span className="ps-link-slide py-0.5">Services</span>
                <ChevronDown
                  className={cn(
                    'w-3.5 h-3.5 transition-transform duration-fast ease-out',
                    servicesOpen && 'rotate-180'
                  )}
                  aria-hidden="true"
                />
              </button>

              {servicesOpen && (
                <div
                  id="services-menu"
                  className="absolute left-0 top-full mt-2 w-80 rounded-lg border border-border bg-surface p-2 z-50"
                >
                  <div className="space-y-0.5">
                    {serviceNavItems.map((item) => {
                      const active = pathname === item.href;
                      return (
                        <TransitionLink
                          key={item.href}
                          href={item.href}
                          aria-current={active ? 'page' : undefined}
                          onClick={() => setServicesOpen(false)}
                          className={cn(
                            'block rounded-md px-3 py-2.5 transition-colors duration-fast ease-out',
                            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
                            active ? 'bg-surface-hover text-text' : 'hover:bg-surface-hover'
                          )}
                        >
                          <p className="text-caption text-text">{item.label}</p>
                          <p className="text-caption text-text-muted font-normal line-clamp-1">
                            {item.description}
                          </p>
                        </TransitionLink>
                      );
                    })}
                  </div>
                  <div className="mt-2 pt-2 border-t border-border-subtle">
                    <TransitionLink
                      href="/services"
                      aria-current={pathname === '/services' ? 'page' : undefined}
                      onClick={() => setServicesOpen(false)}
                      className="block px-3 py-2 rounded-md text-caption text-accent-ink hover:bg-surface-hover transition-colors duration-fast ease-out"
                    >
                      View all services
                    </TransitionLink>
                  </div>
                </div>
              )}
            </div>

            {primaryNavItems.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <TransitionLink
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'group inline-flex items-center min-h-[44px] px-1 text-caption transition-colors duration-fast ease-out rounded-md',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg',
                    active ? 'text-text' : 'text-text-muted hover:text-text'
                  )}
                >
                  <span className="ps-link-slide py-0.5">{item.label}</span>
                </TransitionLink>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 lg:gap-3 shrink-0">
            <div className="hidden md:flex items-center gap-2 lg:gap-3">
              <ThemeToggle />
              <MagneticCta>
                <TransitionLink
                  href="/contact"
                  className={buttonVariants({ variant: 'primary', size: 'sm' })}
                >
                  Start a project
                </TransitionLink>
              </MagneticCta>
            </div>

            <button
              ref={mobileButtonRef}
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-sheet"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="md:hidden min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-md border border-border-control bg-surface text-text hover:bg-surface-hover transition-colors duration-fast ease-out"
            >
              <span
                className="ps-hamburger"
                data-open={mobileMenuOpen ? 'true' : 'false'}
                aria-hidden="true"
              >
                <span className="ps-hamburger-bar" />
                <span className="ps-hamburger-bar" />
                <span className="ps-hamburger-bar" />
              </span>
            </button>
          </div>
        </div>
      </Container>

      <div
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-x-0 bottom-0 h-px bg-border transition-opacity duration-fast ease-out',
          isScrolled || servicesOpen || mobileMenuOpen ? 'opacity-100' : 'opacity-0'
        )}
      />
      {mobileMenuOpen && (
        <div
          id="mobile-nav-sheet"
          ref={mobileSheetRef}
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="md:hidden fixed inset-x-0 top-16 bottom-0 h-[calc(100dvh-4rem)] z-50 bg-bg border-t border-border overflow-y-auto px-4 py-6"
        >
          <div className="space-y-6">
            <div className="space-y-1 ps-mobile-stagger">
              <TransitionLink
                href="/services"
                aria-current={pathname === '/services' ? 'page' : undefined}
                className="flex items-center min-h-[48px] px-3 rounded-md text-body font-medium text-text hover:bg-surface-hover border-b border-border-subtle"
              >
                Services overview
              </TransitionLink>
              {serviceNavItems.map((item) => (
                <TransitionLink
                  key={item.href}
                  href={item.href}
                  aria-current={pathname === item.href ? 'page' : undefined}
                  className={cn(
                    'flex items-center min-h-[48px] px-3 rounded-md text-body transition-colors duration-fast ease-out',
                    pathname === item.href
                      ? 'text-text font-medium bg-surface-hover'
                      : 'text-text-muted hover:text-text hover:bg-surface-hover'
                  )}
                >
                  {item.label}
                </TransitionLink>
              ))}
            </div>

            <div className="space-y-1 pt-2 border-t border-border ps-mobile-stagger">
              {primaryNavItems.map((item) => {
                const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <TransitionLink
                    key={item.href}
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'flex items-center min-h-[48px] px-3 rounded-md text-body transition-colors duration-fast ease-out',
                      active
                        ? 'text-text font-medium bg-surface-hover'
                        : 'text-text-muted hover:text-text hover:bg-surface-hover'
                    )}
                  >
                    {item.label}
                  </TransitionLink>
                );
              })}
            </div>

            <div className="pt-4 border-t border-border space-y-3">
              <ThemeToggle showLabel />
              <TransitionLink
                href="/contact"
                className={buttonVariants({
                  variant: 'primary',
                  size: 'md',
                  className: 'w-full',
                })}
              >
                Start a project
              </TransitionLink>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
