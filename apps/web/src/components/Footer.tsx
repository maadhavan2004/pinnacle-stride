import React from 'react';
import { Link } from '@/components/AppLink';
import { Container, Logo } from '@ps/ui';
import { footerColumns, siteMeta } from '@ps/content';
import { AvailabilityBadge } from '@/components/micro/AvailabilityBadge';
import { CopyButton } from '@/components/micro/CopyButton';

export const Footer: React.FC = () => {
  return (
    <footer className="w-full bg-bg-subtle border-t border-border py-12 lg:py-16">
      <Container>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 pb-10 border-b border-border">
          {/* Column 1: Brand */}
          <div className="sm:col-span-2 lg:col-span-5 space-y-4">
            <Link
              href="/"
              aria-label="PinnacleStride home"
              className="inline-block rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg-subtle"
            >
              <Logo size="sm" />
            </Link>
            <p className="text-caption text-text-muted max-w-sm font-normal">
              {siteMeta.description}
            </p>
            <div className="space-y-2 text-caption text-text-subtle">
              <AvailabilityBadge label={siteMeta.availability} />
              <p>{siteMeta.location}</p>
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={`mailto:${siteMeta.email}`}
                  className="ps-link-slide inline-block text-accent-ink transition-colors duration-fast ease-out"
                >
                  {siteMeta.email}
                </a>
                <CopyButton value={siteMeta.email} />
              </div>
            </div>
          </div>

          {/* Columns 2-4: Company, Services, Legal */}
          {footerColumns.map((column, index) => (
            <div
              key={column.heading}
              className={index === 1 ? 'lg:col-span-3 space-y-3' : 'lg:col-span-2 space-y-3'}
            >
              <h3 className="text-caption text-text">{column.heading}</h3>
              <ul className="space-y-2">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="ps-link-slide inline-block text-caption text-text-muted hover:text-text font-normal transition-colors duration-fast ease-out"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-caption text-text-subtle font-normal">{siteMeta.copyright}</p>
          <a
            href="#top"
            className="ps-back-top group inline-flex items-center gap-2 text-caption text-text-muted hover:text-text transition-colors duration-fast ease-out rounded-md min-h-[44px] sm:min-h-0 py-1 self-start sm:self-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg-subtle"
          >
            <svg
              viewBox="0 0 16 16"
              fill="none"
              className="w-4 h-4 text-accent-ink shrink-0"
              aria-hidden="true"
            >
              <path d="M4 14V2.5" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
              <path d="M4 3L12.5 5.5L4 8.5Z" fill="currentColor" className="ps-flag-pennant" />
            </svg>
            <span className="ps-link-slide">Back to top</span>
            <svg
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.6}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="ps-up-arrow w-3.5 h-3.5 shrink-0"
              aria-hidden="true"
            >
              <path d="M8 13V3M4 7l4-4 4 4" />
            </svg>
          </a>
        </div>
      </Container>
    </footer>
  );
};
