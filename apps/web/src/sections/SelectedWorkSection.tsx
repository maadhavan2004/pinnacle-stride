import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Badge, Card, Container, RevealOnScroll, Section, SectionHeading, buttonVariants } from '@ps/ui';
import { homeContent, projectsData } from '@ps/content';

export const SelectedWorkSection: React.FC = () => {
  const { selectedWork } = homeContent;
  const featuredProjects = projectsData.filter((p) => p.isFeatured).slice(0, 3);

  return (
    <Section>
      <Container>
        <RevealOnScroll>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <SectionHeading
              eyebrow={selectedWork.eyebrow}
              title={selectedWork.title}
              description={selectedWork.description}
            />
            <Link
              href="/projects"
              className={buttonVariants({
                variant: 'link',
                className: 'shrink-0 self-start sm:self-end text-caption gap-1.5',
              })}
            >
              <span>{selectedWork.viewAllLabel}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredProjects.map((project) => (
              <Link
                key={project.slug}
                href={`/projects/${project.slug}`}
                className="block h-full rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
              >
                <Card interactive className="h-full flex flex-col justify-between gap-6">
                  <div className="space-y-3">
                    <h3 className="text-h3 text-text">{project.title}</h3>
                    <p className="text-body text-text-muted">{project.summary}</p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {project.technologies.slice(0, 3).map((tech) => (
                      <Badge key={tech}>{tech}</Badge>
                    ))}
                  </div>
                </Card>
              </Link>
            ))}
          </div>

          <p className="mt-8 text-caption text-text-subtle">
            {selectedWork.stackSummary}
          </p>
        </RevealOnScroll>
      </Container>
    </Section>
  );
};
