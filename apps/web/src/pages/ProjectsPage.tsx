import React from 'react';
import { Container, Section } from '@ps/ui';
import { projectsData } from '@ps/content';
import { ProjectFilterGrid } from '@/features/projects/ProjectFilterGrid';
import { PageMeta } from '@/components/PageMeta';

export default function ProjectsPage() {
  return (
    <div>
      <PageMeta
        title="Selected Work — Projects & Case Studies | PinnacleStride"
        description="Explore PinnacleStride’s portfolio of internal software products, RAG systems, full-stack web platforms, and technical prototypes."
      />
      <Section>
        <Container>
          <div className="max-w-[720px] space-y-4">
            <span className="block text-caption font-medium text-accent-ink">Selected work</span>
            <h1 className="text-display font-semibold tracking-tight text-text">
              Projects built and maintained by our team.
            </h1>
            <p className="text-body-lg text-text-muted leading-relaxed">
              Every project listed here was designed, written, and deployed by our engineers across
              independent software products, internal systems, and client platforms.
            </p>
          </div>
        </Container>
      </Section>

      <Section variant="subtle">
        <Container>
          <ProjectFilterGrid projects={projectsData} />
        </Container>
      </Section>
    </div>
  );
}
