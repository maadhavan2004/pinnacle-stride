import React from 'react';
import { Link } from '@/components/AppLink';
import { Container, LinkRow, Section, SectionHeading } from '@ps/ui';
import { homeContent, serviceNavItems } from '@ps/content';
import { Reveal, SplitLines } from '@/components/motion';

export const ServicesOverviewSection: React.FC = () => {
  const { servicesOverview } = homeContent;

  return (
    <Section variant="subtle">
      <Container>
        <Reveal>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-5">
              <SectionHeading
                eyebrow={servicesOverview.eyebrow}
                title={
                  <SplitLines
                    variant="section"
                    lines={['Software built for real', 'operational needs']}
                  />
                }
                description={servicesOverview.description}
              />
            </div>

            <Reveal stagger={50} className="lg:col-span-7 border-t border-border">
              {serviceNavItems.map((service) => (
                <LinkRow
                  key={service.href}
                  as={Link}
                  href={service.href}
                  title={service.label}
                  description={service.description}
                />
              ))}
            </Reveal>
          </div>
        </Reveal>
      </Container>
    </Section>
  );
};
