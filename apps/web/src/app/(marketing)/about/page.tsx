import React from 'react';
import type { Metadata } from 'next';
import {
  Container,
  Section,
  SectionHeading,
  Card,
  RevealOnScroll,
} from '@ps/ui';
import { companyOverview, teamMembersData } from '@ps/content';

export const metadata: Metadata = {
  title: 'About PinnacleStride — Purpose, Vision & Values',
  description:
    'Learn about PinnacleStride: our mission, operating principles, remote-first model, and founding engineering team.',
};

export default function AboutPage() {
  const focusSummaries = [
    {
      title: 'Who we are',
      description:
        'A focused team of full-stack engineers and product builders who prioritise strict type safety, open tools, and long-term maintainability.',
    },
    {
      title: 'What we build for',
      description:
        'Fast, reliable web applications and grounded AI systems that remove manual operational work instead of adding complexity.',
    },
    {
      title: 'How we scope',
      description:
        'Honest feasibility reviews, milestone-based delivery, and direct communication between the engineers writing code and the teams using it.',
    },
  ];

  return (
    <div>
      {/* 1. Header */}
      <Section>
        <Container>
          <div className="max-w-[720px] space-y-4">
            <span className="block text-caption font-medium text-accent-ink">
              About us
            </span>
            <h1 className="text-display font-semibold tracking-tight text-text">
              Software built with clarity and direct ownership.
            </h1>
            <p className="text-body-lg text-text-muted leading-relaxed">
              PinnacleStride is an independent, remote-first software company. We build our own software products while partnering with founders and teams to deliver custom web and AI systems.
            </p>
          </div>
        </Container>
      </Section>

      {/* 2. Focus Overview & Vision/Mission */}
      <Section variant="subtle">
        <Container>
          <RevealOnScroll>
            <div className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {focusSummaries.map((item) => (
                  <Card key={item.title} className="p-6 space-y-2.5">
                    <h2 className="text-h3 font-semibold text-text">
                      {item.title}
                    </h2>
                    <p className="text-body text-text-muted leading-relaxed">
                      {item.description}
                    </p>
                  </Card>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="p-6 md:p-8 space-y-3">
                  <h2 className="text-h3 font-semibold text-text">Our vision</h2>
                  <p className="text-body text-text-muted leading-relaxed">
                    {companyOverview.vision}
                  </p>
                </Card>

                <Card className="p-6 md:p-8 space-y-3">
                  <h2 className="text-h3 font-semibold text-text">Our mission</h2>
                  <p className="text-body text-text-muted leading-relaxed">
                    {companyOverview.mission}
                  </p>
                </Card>
              </div>
            </div>
          </RevealOnScroll>
        </Container>
      </Section>

      {/* 3. Operating Values */}
      <Section>
        <Container>
          <RevealOnScroll>
            <div className="space-y-10">
              <SectionHeading
                eyebrow="Principles"
                title="How we evaluate every project."
                description="Our standards guide how we scope deliverables, write production code, and communicate with partners."
              />

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {companyOverview.values.map((v) => (
                  <Card key={v.title} className="p-6 space-y-2">
                    <h3 className="text-h3 font-semibold text-text">
                      {v.title}
                    </h3>
                    <p className="text-body text-text-muted leading-relaxed">
                      {v.description}
                    </p>
                  </Card>
                ))}

                <Card className="p-6 space-y-2">
                  <h3 className="text-h3 font-semibold text-text">
                    Remote-first discipline
                  </h3>
                  <p className="text-body text-text-muted leading-relaxed">
                    {companyOverview.remoteFirstStatement}
                  </p>
                </Card>
              </div>
            </div>
          </RevealOnScroll>
        </Container>
      </Section>

      {/* 4. Team */}
      <Section id="team" variant="subtle">
        <Container>
          <RevealOnScroll>
            <div className="space-y-10">
              <SectionHeading
                eyebrow="Team"
                title="The engineers behind the work."
                description="A four-member core team with direct technical ownership across every engagement."
              />

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {teamMembersData.map((member) => (
                  <Card
                    key={member.fullName}
                    className="p-6 flex flex-col justify-between gap-6"
                  >
                    <div className="space-y-3">
                      <div className="w-10 h-10 rounded-lg bg-bg border border-border text-text flex items-center justify-center font-semibold text-caption">
                        {member.fullName
                          .split(' ')
                          .map((n) => n[0])
                          .join('')}
                      </div>

                      <div>
                        <h3 className="text-body-lg font-semibold text-text">
                          {member.fullName}
                        </h3>
                        <div className="text-caption text-accent-ink mt-0.5">
                          {member.roleTitle}
                        </div>
                      </div>

                      <p className="text-body text-text-muted leading-relaxed">
                        {member.bio}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-border space-y-2">
                      <div className="text-caption font-medium text-text-subtle">
                        Focus areas
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {member.interests.slice(0, 3).map((item) => (
                          <span
                            key={item}
                            className="text-caption px-2 py-0.5 rounded bg-bg border border-border text-text-subtle"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          </RevealOnScroll>
        </Container>
      </Section>
    </div>
  );
}
