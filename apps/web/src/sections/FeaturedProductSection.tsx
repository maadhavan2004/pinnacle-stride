import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Badge, Card, Container, RevealOnScroll, Section, SectionHeading, buttonVariants } from '@ps/ui';
import { homeContent, productsData } from '@ps/content';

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
        <RevealOnScroll>
          <SectionHeading
            eyebrow={featuredProduct.eyebrow}
            title={featuredProduct.title}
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
                  className={buttonVariants({ variant: 'secondary', size: 'md' })}
                >
                  <span>{featuredProduct.ctaLabel}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </Card>
        </RevealOnScroll>
      </Container>
    </Section>
  );
};
