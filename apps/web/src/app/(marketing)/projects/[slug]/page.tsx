import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { TransitionLink } from '@/components/motion';
import { Container, Section, Card, Badge, buttonVariants } from '@ps/ui';
import { projectsData } from '@ps/content';
import { ArrowLeft, ArrowRight, ArrowUpRight, CheckCircle2, Github } from 'lucide-react';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return projectsData.map((p) => ({
    slug: p.slug,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = projectsData.find((p) => p.slug === slug);
  if (!project) return { title: 'Project Not Found' };

  return {
    title: `${project.title} — Case Study`,
    description: project.summary,
  };
}

export default async function CaseStudyPage({ params }: Props) {
  const { slug } = await params;
  const project = projectsData.find((p) => p.slug === slug);

  if (!project) {
    notFound();
  }

  const sections = [
    { id: 'overview', title: 'Overview' },
    { id: 'problem', title: 'Problem statement' },
    { id: 'solution', title: 'Architecture & solution' },
    { id: 'features', title: 'Key capabilities' },
    { id: 'technologies', title: 'Technology stack' },
    { id: 'contribution', title: 'Engineering ownership' },
    ...(project.results ? [{ id: 'results', title: 'Outcomes' }] : []),
    { id: 'links', title: 'Next steps' },
  ];

  const badgeVariant =
    project.projectType === 'INTERNAL_PORTFOLIO'
      ? 'success'
      : project.projectType === 'INDEPENDENT_PRODUCT'
        ? 'info'
        : 'default';

  const projectTypeLabel =
    project.projectType === 'INTERNAL_PORTFOLIO'
      ? 'Internal portfolio'
      : project.projectType === 'INDEPENDENT_PRODUCT'
        ? 'Independent product'
        : 'Client work';

  return (
    <div>
      <Section>
        <Container>
          <TransitionLink
            href="/projects"
            className="inline-flex items-center gap-1.5 text-caption text-text-muted hover:text-text mb-8 transition-colors duration-fast ease-out"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to all case studies</span>
          </TransitionLink>

          <div className="max-w-3xl space-y-4 pb-8 border-b border-border">
            <div className="flex flex-wrap items-center gap-2.5">
              <Badge variant={badgeVariant} size="sm">
                {projectTypeLabel}
              </Badge>
              <span className="text-caption text-text-subtle">
                {project.category.replace('_', ' ')}
              </span>
            </div>

            <h1
              className="text-display font-semibold tracking-tight text-text"
              style={{ viewTransitionName: `project-title-${project.slug}` }}
            >
              {project.title}
            </h1>

            <p className="text-body-lg text-text-muted leading-relaxed">{project.summary}</p>

            {(project.liveUrl || project.repoUrl) && (
              <div className="flex flex-wrap items-center gap-3 pt-2">
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={buttonVariants({
                      size: 'sm',
                      variant: 'primary',
                      className: 'group',
                    })}
                  >
                    <span>Live demo</span>
                    <ArrowUpRight
                      className="w-3.5 h-3.5 transition-transform duration-fast ease-out group-hover:translate-x-[2px] group-hover:-translate-y-[2px] group-focus-visible:translate-x-[2px] group-focus-visible:-translate-y-[2px]"
                      aria-hidden="true"
                    />
                  </a>
                )}
                {project.repoUrl && (
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={buttonVariants({ size: 'sm', variant: 'secondary' })}
                  >
                    <Github className="w-4 h-4" aria-hidden="true" />
                    <span>Source code</span>
                  </a>
                )}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-10 pt-10 items-start">
            <aside className="hidden lg:block lg:col-span-1 sticky top-24">
              <Card className="p-4 space-y-3">
                <div className="text-caption font-medium text-text">On this page</div>
                <nav className="space-y-1" aria-label="Case study sections">
                  {sections.map((s) => (
                    <a
                      key={s.id}
                      href={`#${s.id}`}
                      className="block text-caption text-text-muted hover:text-text py-1 transition-colors duration-fast ease-out"
                    >
                      {s.title}
                    </a>
                  ))}
                </nav>
                <div className="pt-3 border-t border-border">
                  <Link
                    href={`/contact?service=${project.category}`}
                    className={buttonVariants({
                      size: 'sm',
                      variant: 'secondary',
                      className: 'w-full',
                    })}
                  >
                    Discuss scope
                  </Link>
                </div>
              </Card>
            </aside>

            <div className="lg:col-span-3 space-y-10">
              <section id="overview" className="scroll-mt-24 space-y-2">
                <h2 className="text-h3 font-semibold text-text">Overview</h2>
                <p className="text-body text-text-muted leading-relaxed">{project.overview}</p>
              </section>

              <section id="problem" className="scroll-mt-24 space-y-2">
                <h2 className="text-h3 font-semibold text-text">Problem statement</h2>
                <Card className="p-5 bg-bg-subtle">
                  <p className="text-body text-text-muted leading-relaxed">{project.problem}</p>
                </Card>
              </section>

              <section id="solution" className="scroll-mt-24 space-y-2">
                <h2 className="text-h3 font-semibold text-text">Architecture & solution</h2>
                <p className="text-body text-text-muted leading-relaxed">{project.solution}</p>
              </section>

              <section id="features" className="scroll-mt-24 space-y-3">
                <h2 className="text-h3 font-semibold text-text">Key capabilities</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {project.features.map((feature, i) => (
                    <Card key={i} className="p-4 flex items-start gap-2.5">
                      <CheckCircle2
                        className="w-4 h-4 text-accent-ink shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span className="text-caption text-text">{feature}</span>
                    </Card>
                  ))}
                </div>
              </section>

              <section id="technologies" className="scroll-mt-24 space-y-3">
                <h2 className="text-h3 font-semibold text-text">Technology stack</h2>
                <div className="flex flex-wrap gap-2">
                  {project.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="px-3 py-1 rounded-md bg-surface border border-border font-mono text-caption text-text-muted"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </section>

              <section id="contribution" className="scroll-mt-24 space-y-2">
                <h2 className="text-h3 font-semibold text-text">Engineering ownership</h2>
                <p className="text-body text-text-muted leading-relaxed">{project.contribution}</p>
              </section>

              {project.results && (
                <section id="results" className="scroll-mt-24 space-y-2">
                  <h2 className="text-h3 font-semibold text-text">Outcomes</h2>
                  <Card className="p-5 bg-bg-subtle">
                    <p className="text-body text-text leading-relaxed">{project.results}</p>
                  </Card>
                </section>
              )}

              <section id="links" className="scroll-mt-24 pt-6 border-t border-border">
                <Card className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <h2 className="text-h3 font-semibold text-text">
                      Need a similar architecture?
                    </h2>
                    <p className="text-body text-text-muted">
                      Tell us about your requirements and we will outline a tailored plan.
                    </p>
                  </div>
                  <Link
                    href={`/contact?service=${project.category}`}
                    className={buttonVariants({
                      size: 'md',
                      variant: 'primary',
                      className: 'group',
                    })}
                  >
                    <span>Discuss scope</span>
                    <ArrowRight
                      className="w-4 h-4 transition-transform duration-fast ease-out group-hover:translate-x-[3px] group-focus-visible:translate-x-[3px]"
                      aria-hidden="true"
                    />
                  </Link>
                </Card>
              </section>
            </div>
          </div>
        </Container>
      </Section>
    </div>
  );
}
