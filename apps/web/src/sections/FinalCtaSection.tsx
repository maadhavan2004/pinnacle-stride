import React from 'react';
import { Link } from '@/components/AppLink';
import { ArrowRight } from 'lucide-react';
import { Container, Section, buttonVariants } from '@ps/ui';
import { homeContent } from '@ps/content';
import { Reveal, SplitLines, MagneticCta } from '@/components/motion';
import { CopyButton } from '@/components/micro/CopyButton';

export const FinalCtaSection: React.FC = () => {
  const { finalCta } = homeContent;

  return (
    <Section variant="subtle">
      <Container>
        <Reveal>
          <div className="max-w-[640px]">
            <SplitLines
              as="h2"
              variant="section"
              className="text-h2 text-text"
              lines={['Ready to scope your next build?']}
            />
            <p className="mt-4 text-body-lg text-text-muted">{finalCta.description}</p>
            <div className="mt-8 flex flex-wrap items-center gap-6">
              <MagneticCta>
                <Link
                  href="/contact"
                  className={buttonVariants({ variant: 'primary', size: 'lg', className: 'group' })}
                >
                  <span>{finalCta.ctaLabel}</span>
                  <ArrowRight
                    className="w-4 h-4 transition-transform duration-fast ease-out group-hover:translate-x-[3px] group-focus-visible:translate-x-[3px]"
                    aria-hidden="true"
                  />
                </Link>
              </MagneticCta>
              <div className="inline-flex items-center gap-2">
                <a
                  href={`mailto:${finalCta.email}`}
                  id="final-cta-email"
                  className={buttonVariants({ variant: 'link', className: 'text-body' })}
                >
                  {finalCta.email}
                </a>
                <CopyButton value={finalCta.email} targetSelector="#final-cta-email" />
              </div>
            </div>
          </div>
        </Reveal>
      </Container>
    </Section>
  );
};
