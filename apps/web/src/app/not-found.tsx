import React from 'react';
import Link from 'next/link';
import { Container, buttonVariants } from '@ps/ui';
import { Compass } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="py-24 md:py-32 flex items-center justify-center">
      <Container size="narrow">
        <div className="text-center space-y-5">
          <div className="w-11 h-11 rounded-lg bg-surface border border-border text-accent-ink flex items-center justify-center mx-auto">
            <Compass className="w-5 h-5" aria-hidden="true" />
          </div>

          <span className="block text-caption font-medium text-text-subtle">
            404 · Page not found
          </span>

          <h1 className="text-h2 font-semibold tracking-tight text-text">
            This page does not exist
          </h1>

          <p className="text-body text-text-muted max-w-md mx-auto leading-relaxed">
            The page you are looking for has been moved, renamed, or is unavailable.
          </p>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <Link href="/" className={buttonVariants({ size: 'md', variant: 'primary' })}>
              Return home
            </Link>
            <Link href="/services" className={buttonVariants({ size: 'md', variant: 'secondary' })}>
              View services
            </Link>
            <Link href="/contact" className={buttonVariants({ size: 'md', variant: 'ghost' })}>
              Contact us
            </Link>
          </div>
        </div>
      </Container>
    </div>
  );
}
