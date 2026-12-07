import React from 'react';
import { flushSync } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import { Link, type AppLinkProps } from '@/components/AppLink';

type DocWithViewTransition = Document & {
  startViewTransition?: (callback: () => void) => {
    ready: Promise<void>;
    finished: Promise<void>;
  };
};

export type TransitionLinkProps = AppLinkProps;

export const TransitionLink: React.FC<TransitionLinkProps> = ({
  href,
  to,
  onClick,
  target,
  ...props
}) => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const targetHref = href ?? (typeof to === 'string' ? to : to?.pathname || '/');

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

    if (!targetHref || !targetHref.startsWith('/') || targetHref === pathname) {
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
        flushSync(() => {
          navigate(targetHref);
        });
      });
      vt.finished.finally(() => {
        delete doc.documentElement.dataset.vtKind;
      });
    } catch {
      delete doc.documentElement.dataset.vtKind;
      navigate(targetHref);
    }
  };

  return <Link href={targetHref} target={target} onClick={handleClick} {...props} />;
};
