import React from 'react';
import { Link } from '@/components/AppLink';
import { ArrowRight } from 'lucide-react';
import { Badge, Card, Container, Section, SectionHeading, buttonVariants } from '@ps/ui';
import { homeContent, productsData } from '@ps/content';
import { Reveal, SplitLines } from '@/components/motion';

export const FeaturedProductSection: React.FC = () => {
  const { featuredProduct } = homeContent;
  const activeProduct =
    productsData.find(
      (pr) => pr.slug === 'stride-flow-rag' || pr.productStatus === 'IN_DEVELOPMENT'
    ) ?? productsData[0];

  if (!activeProduct) return null;

  return (
    <Section>
      <Container>
        <Reveal>
          <SectionHeading
            eyebrow={featuredProduct.eyebrow}
            title={
              <SplitLines
                variant="section"
                lines={['In-house software for recurring', 'engineering challenges']}
              />
            }
          />

          <Card className="mt-8 p-6 sm:p-8">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div className="space-y-3 max-w-[640px]">
                <div className="flex items-center gap-3">
                  <Badge variant="info">In development</Badge>
                </div>
                <h3 className="text-h3 text-text">{activeProduct.name}</h3>
                <p className="text-body text-text-muted">{activeProduct.tagline}</p>
              </div>

              <div className="shrink-0">
                <Link
                  href="/products"
                  className={buttonVariants({
                    variant: 'secondary',
                    size: 'md',
                    className: 'group',
                  })}
                >
                  <span>{featuredProduct.ctaLabel}</span>
                  <ArrowRight
                    className="w-4 h-4 transition-transform duration-fast ease-out group-hover:translate-x-[3px] group-focus-visible:translate-x-[3px]"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </div>
          </Card>
        </Reveal>
      </Container>
    </Section>
  );
};
