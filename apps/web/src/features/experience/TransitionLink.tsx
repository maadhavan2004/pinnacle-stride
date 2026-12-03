'use client';

import React from 'react';
import Link, { LinkProps } from 'next/link';
import { useOptionalExperience } from './ExperienceContext';

interface TransitionLinkProps extends Omit<LinkProps, 'href'>, React.AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  children: React.ReactNode;
}

export const TransitionLink: React.FC<TransitionLinkProps> = ({
  href,
  onClick,
  className,
  children,
  ...props
}) => {
  const exp = useOptionalExperience();

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || !exp) return;

    // Allow browser default behavior for new tabs, downloads, or modifier clicks
    if (
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      e.button !== 0 ||
      props.target === '_blank' ||
      href.startsWith('http') ||
      href.startsWith('mailto:') ||
      href.startsWith('#') ||
      exp.reducedMotion
    ) {
      return;
    }

    e.preventDefault();

    let originX = e.clientX;
    let originY = e.clientY;
    if (originX === 0 && originY === 0) {
      const rect = e.currentTarget.getBoundingClientRect();
      originX = rect.left + rect.width / 2;
      originY = rect.top + rect.height / 2;
    }

    exp.triggerPageTransition(href, originX, originY);
  };

  return (
    <Link
      href={href}
      onClick={handleClick}
      className={className ? `touch-manipulation ${className}` : 'touch-manipulation'}
      {...props}
    >
      {children}
    </Link>
  );
};
