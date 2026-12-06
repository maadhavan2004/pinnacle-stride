import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Container, Stat, buttonVariants } from '@ps/ui';
import { homeContent } from '@ps/content';

export const HeroSection: React.FC = () => {
  const { hero } = homeContent;

  return (
    <section className="py-16 lg:py-24">
      <Container>
        <div className="max-w-[780px]">
          <h1 className="text-display text-text">
            {hero.titleLead}
            <span className="text-accent-ink">{hero.titleHighlight}</span>
            {hero.titleTail}
          </h1>

          <p className="mt-6 text-body-lg text-text-muted max-w-[640px]">
            {hero.subtitle}
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <Link
              href={hero.primaryCta.href}
              className={buttonVariants({ variant: 'primary', size: 'lg' })}
            >
              <span>{hero.primaryCta.label}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              href={hero.secondaryCta.href}
              className={buttonVariants({ variant: 'secondary', size: 'lg' })}
            >
              {hero.secondaryCta.label}
            </Link>
          </div>
        </div>

        <div className="mt-14 pt-8 border-t border-border grid grid-cols-1 sm:grid-cols-3 gap-6">
          {hero.proofStrip.map((item) => (
            <Stat key={item.label} label={item.label} value={item.value} />
          ))}
        </div>
      </Container>
    </section>
  );
};
