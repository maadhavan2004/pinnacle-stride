import React from 'react';
import Link from 'next/link';
import { Container, LinkRow, RevealOnScroll, Section, SectionHeading } from '@ps/ui';
import { homeContent, serviceNavItems } from '@ps/content';

export const ServicesOverviewSection: React.FC = () => {
  const { servicesOverview } = homeContent;

  return (
    <Section variant="subtle">
      <Container>
        <RevealOnScroll>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-5">
              <SectionHeading
                eyebrow={servicesOverview.eyebrow}
                title={servicesOverview.title}
                description={servicesOverview.description}
              />
            </div>

            <div className="lg:col-span-7 border-t border-border">
              {serviceNavItems.map((service) => (
                <LinkRow
                  key={service.href}
                  as={Link}
                  href={service.href}
                  title={service.label}
                  description={service.description}
                />
              ))}
            </div>
          </div>
        </RevealOnScroll>
      </Container>
    </Section>
  );
};
