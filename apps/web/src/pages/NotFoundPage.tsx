import React from 'react';
import { Link } from '@/components/AppLink';
import { Container, buttonVariants } from '@ps/ui';

export default function NotFoundPage() {
  return (
    <div className="py-24 md:py-32 flex items-center justify-center">
      <Container size="narrow">
        <div className="text-center space-y-5">
          <div className="w-20 h-16 rounded-lg bg-surface border border-border flex items-center justify-center mx-auto">
            <svg viewBox="0 0 64 48" fill="none" className="w-16 h-12" aria-hidden="true">
              <path
                pathLength={1}
                d="M10 38 H24 V28 H38 V18 H54"
                stroke="var(--border-control)"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="ps-404-stairs"
              />
              <circle cx={45} cy={14} r={3.5} fill="var(--accent-ink)" className="ps-404-dot" />
            </svg>
          </div>

          <span className="block text-caption font-medium text-text-subtle">
            404 · Page not found
          </span>

          <h1 className="text-h2 font-semibold tracking-tight text-text">
            This page took a wrong step.
          </h1>

          <p className="text-body text-text-muted max-w-md mx-auto leading-relaxed">
            The page you are looking for has been moved, renamed, or is unavailable.
          </p>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-5">
            <Link href="/" className={buttonVariants({ size: 'md', variant: 'primary' })}>
              Return home
            </Link>
            <Link href="/services" className={buttonVariants({ variant: 'link' })}>
              View services
            </Link>
          </div>
        </div>
      </Container>
    </div>
  );
}
