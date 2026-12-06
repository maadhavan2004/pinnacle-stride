'use client';

import React from 'react';
import Link, { type LinkProps } from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

type DocWithViewTransition = Document & {
  startViewTransition?: (callback: () => void) => {
    ready: Promise<void>;
    finished: Promise<void>;
  };
};

export type TransitionLinkProps = LinkProps &
  Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, keyof LinkProps>;

export const TransitionLink: React.FC<TransitionLinkProps> = ({
  href,
  onClick,
  target,
  ...props
}) => {
  const router = useRouter();
  const pathname = usePathname();

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      target === '_blank'
    ) {
      return;
    }

    const hrefStr = typeof href === 'string' ? href : href.pathname || '';
    if (!hrefStr || !hrefStr.startsWith('/') || hrefStr === pathname) {
      return;
    }

    const doc = typeof document !== 'undefined' ? (document as DocWithViewTransition) : null;
    if (
      !doc?.startViewTransition ||
      doc.hidden ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    e.preventDefault();
    doc.documentElement.dataset.vtKind = 'route';
    try {
      const vt = doc.startViewTransition(() => {
        router.push(hrefStr);
      });
      vt.finished.finally(() => {
        delete doc.documentElement.dataset.vtKind;
      });
    } catch {
      delete doc.documentElement.dataset.vtKind;
      router.push(hrefStr);
    }
  };

  return <Link href={href} target={target} onClick={handleClick} {...props} />;
};
