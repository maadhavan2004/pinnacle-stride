import React from 'react';
import { Link } from '@/components/AppLink';
import { ArrowRight } from 'lucide-react';
import { Container, Stat, buttonVariants } from '@ps/ui';
import { homeContent } from '@ps/content';
import { SplitLines, StridePath, MagneticCta, CountUp } from '@/components/motion';

export const HeroSection: React.FC = () => {
  const { hero } = homeContent;

  return (
    <section className="relative overflow-hidden py-16 lg:py-24">
      <StridePath />
      <Container className="relative z-10">
        <div className="max-w-[780px]">
          <SplitLines
            as="h1"
            variant="hero"
            immediate
            className="text-display text-text"
            lines={[
              'We build software products',
              'and the digital systems',
              <span key="hero-l3">
                <span
                  className="relative inline-block text-accent-ink ps-accent-underline"
                  style={{ '--underline-delay': '920ms' } as React.CSSProperties}
                >
                  {hero.titleHighlight}
                </span>
                {hero.titleTail}
              </span>,
            ]}
          />

          <p className="mt-6 text-body-lg text-text-muted max-w-[640px]">{hero.subtitle}</p>

          <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <MagneticCta className="w-full sm:w-auto">
              <Link
                href={hero.primaryCta.href}
                className={buttonVariants({
                  variant: 'primary',
                  size: 'lg',
                  className: 'w-full sm:w-auto group',
                })}
              >
                <span>{hero.primaryCta.label}</span>
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-fast ease-out group-hover:translate-x-[3px] group-focus-visible:translate-x-[3px]"
                  aria-hidden="true"
                />
              </Link>
            </MagneticCta>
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
            <Stat key={item.label} label={item.label} value={<CountUp value={item.value} />} />
          ))}
        </div>
      </Container>
    </section>
  );
};
