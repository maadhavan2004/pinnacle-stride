import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import {
  Container,
  Section,
  Card,
  Badge,
  buttonVariants,
} from '@ps/ui';
import { servicesData } from '@ps/content';
import { CheckCircle2, ArrowRight, ShieldCheck, ArrowLeft } from 'lucide-react';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return servicesData.map((service) => ({
    slug: service.slug,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const service = servicesData.find((s) => s.slug === slug);
  if (!service) return { title: 'Service Not Found' };

  return {
    title: `${service.title} — PinnacleStride Services`,
    description: service.summary,
  };
}

export default async function ServiceDetailPage({ params }: Props) {
  const { slug } = await params;
  const service = servicesData.find((s) => s.slug === slug);

  if (!service) {
    notFound();
  }

  return (
    <div>
      {/* 1. Header */}
      <Section>
        <Container size="narrow">
          <Link
            href="/services"
            className="inline-flex items-center gap-1.5 text-caption text-text-muted hover:text-text mb-8 transition-colors duration-150"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to all services</span>
          </Link>

          <div className="space-y-4">
            <Badge variant="default">
              {service.serviceType.replace('_', ' ')}
            </Badge>
            <h1 className="text-display font-semibold tracking-tight text-text">
              {service.title}
            </h1>
            <p className="text-body-lg font-medium text-accent-ink">
              {service.tagline}
            </p>
            <p className="text-body text-text-muted leading-relaxed">
              {service.summary}
            </p>

            <Card className="p-4 flex items-start gap-3">
              <ShieldCheck
                className="w-4 h-4 text-accent-ink shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span className="text-caption text-text-muted">
                {service.scopingNote}
              </span>
            </Card>
          </div>
        </Container>
      </Section>

      {/* 2. Problem & Deliverables */}
      <Section variant="subtle">
        <Container size="narrow">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="p-6 space-y-3">
              <h2 className="text-h3 font-semibold text-text">
                The problem solved
              </h2>
              <p className="text-body text-text-muted leading-relaxed">
                {service.problemSolved}
              </p>
            </Card>

            <Card className="p-6 space-y-3">
              <h2 className="text-h3 font-semibold text-text">
                Standard deliverables
              </h2>
              <ul className="space-y-2.5">
                {service.deliverables.map((item, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2.5 text-caption text-text-muted"
                  >
                    <CheckCircle2
                      className="w-4 h-4 text-accent-ink shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </Container>
      </Section>

      {/* 3. What We Build, Stack & CTA */}
      <Section>
        <Container size="narrow">
          <div className="space-y-12">
            <div className="space-y-4">
              <h2 className="text-h2 font-semibold text-text">
                What we build
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {service.whatWeBuild.map((item, i) => (
                  <Card key={i} className="p-4 flex items-start gap-2.5">
                    <CheckCircle2
                      className="w-4 h-4 text-accent-ink shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span className="text-body text-text">{item}</span>
                  </Card>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <h2 className="text-h3 font-semibold text-text">
                Core technologies
              </h2>
              <div className="flex flex-wrap gap-2">
                {service.techFocus.map((tech) => (
                  <span
                    key={tech}
                    className="px-3 py-1 rounded-md bg-surface border border-border text-caption font-mono text-text-muted"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-8 border-t border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h2 className="text-h3 font-semibold text-text">
                  Ready to discuss your scope?
                </h2>
                <p className="text-body text-text-muted">
                  Share your requirements for a direct feasibility review.
                </p>
              </div>
              <Link
                href={`/contact?service=${service.serviceType}`}
                className={buttonVariants({ size: 'lg', variant: 'primary' })}
              >
                <span>Start a project</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </Container>
      </Section>
    </div>
  );
}
