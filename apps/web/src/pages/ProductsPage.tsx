import React from 'react';
import { Link } from '@/components/AppLink';
import { Container, Section, Card, Badge, buttonVariants } from '@ps/ui';
import { Reveal } from '@/components/motion';
import { PageMeta } from '@/components/PageMeta';
import { productsData } from '@ps/content';
import { ArrowRight, CheckCircle2, Database, Lock, Search, ShieldCheck } from 'lucide-react';

export default function ProductsPage() {
  const activeProduct =
    productsData.find(
      (p) => p.slug === 'stride-flow-rag' || p.productStatus === 'IN_DEVELOPMENT'
    ) || productsData[0]!;

  const specs = [
    { icon: Database, label: 'Vector storage', value: 'PostgreSQL + pgvector' },
    { icon: Search, label: 'Search engine', value: 'Dense + BM25 fusion' },
    { icon: ShieldCheck, label: 'Grounding', value: 'Sentence citations' },
    { icon: Lock, label: 'Privacy mode', value: 'Local LLM (Ollama)' },
  ];

  return (
    <div>
      <PageMeta
        title="Products — In-Development Software | PinnacleStride"
        description="Explore StrideFlow Knowledge Engine, PinnacleStride’s flagship private RAG platform currently in active development."
      />
      {/* 1. Header */}
      <Section>
        <Container>
          <div className="max-w-[720px] space-y-4">
            <span className="block text-caption font-medium text-accent-ink">
              In-house software
            </span>
            <h1 className="text-display font-semibold tracking-tight text-text">
              Software built for real workflows.
            </h1>
            <p className="text-body-lg text-text-muted leading-relaxed">
              We build and operate our own software tools alongside client work, keeping our
              engineering standards sharp and grounded in production realities.
            </p>
          </div>
        </Container>
      </Section>

      {/* 2. Featured Product */}
      <Section variant="subtle">
        <Container>
          <Reveal>
            <Card className="p-6 md:p-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
                <div className="lg:col-span-7 space-y-6">
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="text-caption font-medium text-accent-ink">
                        Flagship product
                      </span>
                      <Badge variant="warning" size="sm">
                        In development
                      </Badge>
                    </div>
                    <h2 className="text-h2 font-semibold text-text">{activeProduct.name}</h2>
                    <p className="text-body-lg font-medium text-text">{activeProduct.tagline}</p>
                  </div>

                  <p className="text-body text-text-muted leading-relaxed">
                    A private, self-hosted Retrieval-Augmented Generation (RAG) platform that
                    connects to your internal technical documentation, repositories, PDFs, and
                    architecture specifications so teams get direct answers without sending
                    confidential code to external providers.
                  </p>

                  <div className="p-4 rounded-lg bg-bg border border-border space-y-1.5">
                    <div className="text-caption font-medium text-text">The problem it solves</div>
                    <p className="text-body text-text-muted leading-relaxed">
                      {activeProduct.problem}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-4 rounded-lg bg-bg border border-border space-y-1.5">
                      <div className="text-caption font-medium text-text">Target users</div>
                      <p className="text-caption text-text-muted leading-relaxed">
                        {activeProduct.targetUsers ||
                          'Engineering leads, architects, support teams, and operators.'}
                      </p>
                    </div>

                    <div className="p-4 rounded-lg bg-bg border border-border space-y-1.5">
                      <div className="text-caption font-medium text-text">Expected value</div>
                      <p className="text-caption text-text-muted leading-relaxed">
                        Grounded answers with sentence-level citations and complete data privacy via
                        local models.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h3 className="text-caption font-medium text-text">Key capabilities</h3>
                    <ul className="space-y-2">
                      {activeProduct.features.map((feature, i) => (
                        <li key={i} className="flex items-start gap-2.5 text-body text-text-muted">
                          <CheckCircle2
                            className="w-4 h-4 text-accent-ink shrink-0 mt-1"
                            aria-hidden="true"
                          />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Architecture Sidebar Card */}
                <div className="lg:col-span-5 space-y-5">
                  <div className="p-6 rounded-xl bg-bg border border-border space-y-5">
                    <div className="flex items-center justify-between pb-4 border-b border-border">
                      <div>
                        <div className="text-body font-semibold text-text">StrideFlow Engine</div>
                        <div className="text-caption font-mono text-text-subtle">
                          Hybrid RAG Stack
                        </div>
                      </div>
                      <Badge variant="info" size="sm">
                        Active sprint
                      </Badge>
                    </div>

                    <div className="space-y-2.5">
                      {specs.map((spec) => {
                        const Icon = spec.icon;
                        return (
                          <div
                            key={spec.label}
                            className="p-3 rounded-lg bg-surface border border-border flex items-center justify-between gap-3"
                          >
                            <div className="flex items-center gap-2 text-caption text-text">
                              <Icon
                                className="w-4 h-4 text-accent-ink shrink-0"
                                aria-hidden="true"
                              />
                              <span>{spec.label}</span>
                            </div>
                            <span className="text-caption font-mono text-text-muted">
                              {spec.value}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    <div className="pt-2 space-y-2">
                      <Link
                        href="/contact"
                        className={buttonVariants({
                          size: 'md',
                          variant: 'primary',
                          className: 'w-full group',
                        })}
                      >
                        <span>Request early access</span>
                        <ArrowRight
                          className="w-4 h-4 transition-transform duration-fast ease-out group-hover:translate-x-[3px] group-focus-visible:translate-x-[3px]"
                          aria-hidden="true"
                        />
                      </Link>
                      <p className="text-caption text-center text-text-subtle">
                        Private previews scheduled by invitation
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </Reveal>
        </Container>
      </Section>

      {/* 3. Suggest an Idea */}
      <Section>
        <Container size="narrow">
          <Reveal>
            <div className="text-center space-y-4">
              <h2 className="text-h2 font-semibold text-text">
                Encountering a workflow bottleneck?
              </h2>
              <p className="text-body text-text-muted max-w-md mx-auto leading-relaxed">
                If your team runs into a recurring operational problem without good tooling, tell us
                about it.
              </p>
              <div className="pt-2">
                <Link
                  href="/contact"
                  className={buttonVariants({
                    size: 'md',
                    variant: 'secondary',
                    className: 'group',
                  })}
                >
                  <span>Share a problem or idea</span>
                  <ArrowRight
                    className="w-4 h-4 transition-transform duration-fast ease-out group-hover:translate-x-[3px] group-focus-visible:translate-x-[3px]"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </div>
          </Reveal>
        </Container>
      </Section>
    </div>
  );
}
