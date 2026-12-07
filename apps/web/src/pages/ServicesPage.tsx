import React from 'react';
import { Link } from '@/components/AppLink';
import { Container, Section, Card, Badge, buttonVariants } from '@ps/ui';
import { Reveal } from '@/components/motion';
import { PageMeta } from '@/components/PageMeta';
import { servicesData } from '@ps/content';
import { ArrowRight, CheckCircle2 } from 'lucide-react';

export default function ServicesPage() {
  return (
    <div>
      <PageMeta
        title="Services — Custom Web, Full-Stack & AI Systems | PinnacleStride"
        description="Explore PinnacleStride’s custom digital engineering capabilities: commercial websites, full-stack web apps, ML inference pipelines, and GenAI agent systems."
      />
      {/* 1. Header */}
      <Section>
        <Container>
          <div className="max-w-[720px] space-y-4">
            <span className="block text-caption font-medium text-accent-ink">Services</span>
            <h1 className="text-display font-semibold tracking-tight text-text">
              Software built for real operational needs.
            </h1>
            <p className="text-body-lg text-text-muted leading-relaxed">
              We partner with founders and teams to build fast websites, full-stack applications,
              and reliable AI systems scoped honestly to your goals, timeline, and budget.
            </p>
          </div>
        </Container>
      </Section>

      {/* 2. Services Listing */}
      <Section variant="subtle">
        <Container>
          <Reveal>
            <div className="space-y-6">
              {servicesData.map((service, index) => (
                <Card key={service.slug} id={service.slug} className="p-6 md:p-8">
                  <div className="flex flex-col lg:flex-row gap-8 items-start justify-between">
                    <div className="lg:max-w-xl space-y-4">
                      <div className="flex items-center gap-2.5">
                        <span className="text-caption font-medium text-accent-ink tabular-nums">
                          0{index + 1}
                        </span>
                        <Badge variant="default">{service.serviceType.replace('_', ' ')}</Badge>
                      </div>

                      <h2 className="text-h2 font-semibold text-text">{service.title}</h2>

                      <p className="text-body-lg text-text font-medium">{service.tagline}</p>

                      <p className="text-body text-text-muted leading-relaxed">{service.summary}</p>

                      <div className="pt-2 space-y-1.5">
                        <div className="text-caption font-medium text-text">Problem addressed</div>
                        <p className="text-body text-text-muted leading-relaxed p-3.5 rounded-lg bg-bg border border-border">
                          {service.problemSolved}
                        </p>
                      </div>

                      <div className="pt-2 flex flex-wrap items-center gap-3">
                        <Link
                          href={`/services/${service.slug}`}
                          className={buttonVariants({
                            size: 'md',
                            variant: 'secondary',
                            className: 'group',
                          })}
                        >
                          <span>Service details</span>
                          <ArrowRight
                            className="w-4 h-4 transition-transform duration-fast ease-out group-hover:translate-x-[3px] group-focus-visible:translate-x-[3px]"
                            aria-hidden="true"
                          />
                        </Link>
                        <Link
                          href={`/contact?service=${service.serviceType}`}
                          className={buttonVariants({ size: 'md', variant: 'ghost' })}
                        >
                          Discuss scope
                        </Link>
                      </div>
                    </div>

                    <div className="w-full lg:w-80 space-y-5 p-5 rounded-lg bg-bg border border-border">
                      <div className="space-y-3">
                        <h3 className="text-caption font-medium text-text">What we build</h3>
                        <ul className="space-y-2">
                          {service.whatWeBuild.map((item, i) => (
                            <li
                              key={i}
                              className="flex items-start gap-2 text-caption text-text-muted"
                            >
                              <CheckCircle2
                                className="w-4 h-4 text-accent-ink shrink-0 mt-0.5"
                                aria-hidden="true"
                              />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="pt-4 border-t border-border space-y-2">
                        <div className="text-caption font-medium text-text-subtle">Core stack</div>
                        <div className="flex flex-wrap gap-1.5">
                          {service.techFocus.map((tech) => (
                            <span
                              key={tech}
                              className="text-caption font-mono px-2.5 py-0.5 rounded bg-surface border border-border text-text-muted"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </Reveal>
        </Container>
      </Section>

      {/* 3. CTA */}
      <Section>
        <Container>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-[560px]">
              <h2 className="text-h2 font-semibold text-text">
                Not sure which fit matches your project?
              </h2>
              <p className="text-body text-text-muted">
                Tell us what you are trying to solve and we will recommend a straightforward scope.
              </p>
            </div>
            <Link
              href="/contact"
              className={buttonVariants({ size: 'lg', variant: 'primary', className: 'group' })}
            >
              <span>Start a project</span>
              <ArrowRight
                className="w-4 h-4 transition-transform duration-fast ease-out group-hover:translate-x-[3px] group-focus-visible:translate-x-[3px]"
                aria-hidden="true"
              />
            </Link>
          </div>
        </Container>
      </Section>
    </div>
  );
}
