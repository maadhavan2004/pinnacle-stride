import React from 'react';
import { Container, Card, Badge, SectionHeading, buttonVariants } from '@ps/ui';
import {
  technologyCategories,
  projectsData,
  productsData,
} from '@ps/content';
import { HomeScrollSync } from '@/features/experience/HomeScrollSync';
import { TransitionLink } from '@/features/experience/TransitionLink';
import {
  ArrowRight,
  Code2,
  Cpu,
  Boxes,
  CheckCircle2,
  ChevronRight,
  Terminal,
  Compass,
} from 'lucide-react';

export default function HomePage() {
  const featuredProjects = projectsData.filter((p) => p.isFeatured).slice(0, 3);
  const activeProduct =
    productsData.find((pr) => pr.slug === 'stride-flow-rag' || pr.productStatus === 'IN_DEVELOPMENT') ||
    productsData[0]!;

  return (
    <HomeScrollSync>
      <div className="flex flex-col gap-20 sm:gap-28 pb-20 overflow-x-clip">
        {/* 1. HERO SECTION (Interactive GPGPU Particle Logo in Persistent 3D Canvas) */}
        <section className="relative pt-14 sm:pt-24 lg:pt-28 pb-14 sm:pb-24 min-h-[78vh] min-h-[78svh] flex items-center">
          <Container>
            <div className="max-w-2xl text-left flex flex-col items-start bg-bg/60 backdrop-blur-sm rounded-xl p-5 sm:p-7">
              <div className="inline-flex flex-wrap items-center gap-x-2 gap-y-0.5 px-3 py-1 rounded-xl sm:rounded-full text-xs font-mono font-medium bg-surface/90 border border-border text-text-muted mb-6 shadow-xs">
                <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                <span>PinnacleStride Engineering</span>
                <span className="text-border">|</span>
                <span className="text-text-subtle">Build Beyond. Stride Ahead.</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-text leading-[1.1] mb-6 text-scrim">
                Turning bold ideas into{' '}
                <span className="text-primary">resilient software.</span>
              </h1>

              <p className="text-[15px] sm:text-lg text-text-muted max-w-xl leading-relaxed mb-8 text-scrim">
                A product-building technology startup that delivers custom web applications, grounded RAG architectures, and reproducible cloud infrastructure.
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
                <TransitionLink
                  href="/contact"
                  className={buttonVariants({ size: 'lg', variant: 'cosmic' })}
                >
                  Start a Project
                  <ArrowRight className="w-4 h-4 ml-1.5" />
                </TransitionLink>
                <TransitionLink
                  href="/projects"
                  className={buttonVariants({ size: 'lg', variant: 'secondary' })}
                >
                  Explore Case Studies
                </TransitionLink>
              </div>
            </div>
          </Container>
        </section>

        {/* 2. THE THREE PILLARS */}
        <section className="relative">
          <Container>
            <SectionHeading
              eyebrow="Core Competencies"
              title="The Three Pillars of PinnacleStride"
              description="We combine the rigor of building our own independent software products with the discipline of engineering custom solutions for client partners."
            />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <TransitionLink href="/services" className="group block">
                <Card className="h-full flex flex-col justify-between p-6">
                  <div>
                    <div className="w-10 h-10 rounded-lg bg-surface-hover border border-border text-primary flex items-center justify-center mb-5 group-hover:border-primary/50 transition-colors">
                      <Code2 className="w-5 h-5" />
                    </div>
                    <h3 className="text-lg font-semibold mb-2 text-text group-hover:text-primary transition-colors">
                      Custom Digital Solutions
                    </h3>
                    <p className="text-[15px] text-text-muted leading-relaxed mb-5">
                      Full-stack web applications, accessible marketing engines, and internal backoffices engineered with Next.js, NestJS, and PostgreSQL.
                    </p>
                  </div>
                  <div className="flex items-center text-sm font-medium text-text group-hover:text-primary transition-colors">
                    <span>Explore Services</span>
                    <ChevronRight className="w-4 h-4 ml-1 opacity-70 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </Card>
              </TransitionLink>

              <TransitionLink href="/services/genai-agentic-ai" className="group block">
                <Card className="h-full flex flex-col justify-between p-6">
                  <div>
                    <div className="w-10 h-10 rounded-lg bg-surface-hover border border-border text-primary flex items-center justify-center mb-5 group-hover:border-primary/50 transition-colors">
                      <Cpu className="w-5 h-5" />
                    </div>
                    <h3 className="text-lg font-semibold mb-2 text-text group-hover:text-primary transition-colors">
                      AI & Intelligent Systems
                    </h3>
                    <p className="text-[15px] text-text-muted leading-relaxed mb-5">
                      Grounded RAG assistants, autonomous multi-step agents, and predictive machine learning models with verifiable citations and guardrails.
                    </p>
                  </div>
                  <div className="flex items-center text-sm font-medium text-text group-hover:text-primary transition-colors">
                    <span>View AI Capabilities</span>
                    <ChevronRight className="w-4 h-4 ml-1 opacity-70 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </Card>
              </TransitionLink>

              <TransitionLink href="/products" className="group block">
                <Card className="h-full flex flex-col justify-between p-6">
                  <div>
                    <div className="w-10 h-10 rounded-lg bg-surface-hover border border-border text-primary flex items-center justify-center mb-5 group-hover:border-primary/50 transition-colors">
                      <Boxes className="w-5 h-5" />
                    </div>
                    <h3 className="text-lg font-semibold mb-2 text-text group-hover:text-primary transition-colors">
                      Our Own Products
                    </h3>
                    <p className="text-[15px] text-text-muted leading-relaxed mb-5">
                      We dogfood our engineering by conceiving, building, and operating independent SaaS tools and open-source infrastructure packages.
                    </p>
                  </div>
                  <div className="flex items-center text-sm font-medium text-text group-hover:text-primary transition-colors">
                    <span>Discover Products</span>
                    <ChevronRight className="w-4 h-4 ml-1 opacity-70 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </Card>
              </TransitionLink>
            </div>
          </Container>
        </section>

        {/* 3. IN-DEVELOPMENT FLAGSHIP PRODUCT PREVIEW */}
        <section className="relative">
          <Container>
            <div className="rounded-2xl border border-border bg-surface/80 backdrop-blur-md p-6 sm:p-10 shadow-md">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="space-y-3 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-xs font-mono uppercase tracking-wider text-primary font-semibold">
                      Flagship In-Development Product
                    </span>
                    <Badge variant="status-amber" size="sm">
                      In Development
                    </Badge>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-text">
                    {activeProduct.name}
                  </h2>
                  <p className="text-[15px] text-text-muted leading-relaxed">
                    {activeProduct.problem}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
                    {activeProduct.features.slice(0, 4).map((f) => (
                      <div key={f} className="flex items-start gap-2 text-sm text-text-muted">
                        <CheckCircle2 className="w-4 h-4 text-success shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:w-72 p-5 rounded-xl bg-bg/65 backdrop-blur-sm border border-border space-y-4 shrink-0">
                  <div className="text-xs font-mono text-text-muted">
                    Target users: Technical teams & software architects
                  </div>
                  <TransitionLink
                    href="/products"
                    className={buttonVariants({ size: 'sm', variant: 'cosmic', className: 'w-full' })}
                  >
                    Explore Product Details
                    <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                  </TransitionLink>
                </div>
              </div>
            </div>
          </Container>
        </section>

        {/* 4. FEATURED PROJECTS / PORTFOLIO */}
        <section className="relative bg-bg-subtle/60 backdrop-blur-[2px] py-14 sm:py-16 border-y border-border">
          <Container>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 sm:mb-10 gap-3">
              <div>
                <span className="text-xs font-mono uppercase tracking-wider text-primary font-semibold">
                  Verified Case Studies
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-text mt-1">
                  Engineering Work
                </h2>
              </div>
              <TransitionLink
                href="/projects"
                className="text-sm font-medium text-text-muted hover:text-text flex items-center gap-1 transition-colors"
              >
                <span>Browse full portfolio</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </TransitionLink>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {featuredProjects
                .filter((p) => p.slug !== 'internal-knowledge-rag-assistant')
                .map((project) => (
                  <Card key={project.slug} className="flex flex-col justify-between p-6">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/25">
                          {project.category.replace('_', ' ')}
                        </span>
                        <span className="text-xs font-mono text-text-subtle">
                          Engineering Spec
                        </span>
                      </div>

                      <h3 className="text-base font-semibold text-text mb-2">
                        {project.title}
                      </h3>
                      <p className="text-[15px] text-text-muted leading-relaxed mb-4">
                        {project.summary}
                      </p>

                      <div className="flex flex-wrap gap-1.5 mb-5">
                        {project.technologies.slice(0, 4).map((tech) => (
                          <span
                            key={tech}
                            className="text-xs font-mono px-2 py-0.5 rounded bg-bg border border-border text-text-muted"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-border">
                      <TransitionLink
                        href={`/projects/${project.slug}`}
                        className="inline-flex items-center text-sm font-medium text-text hover:text-primary transition-colors"
                      >
                        <span>Read Case Study</span>
                        <ArrowRight className="w-3.5 h-3.5 ml-1" />
                      </TransitionLink>
                    </div>
                  </Card>
                ))}
            </div>
          </Container>
        </section>

        {/* 5. TECHNOLOGIES (6 CATEGORIES) */}
        <section className="relative">
          <Container>
            <SectionHeading
              eyebrow="Open Standards"
              title="Engineered With Modern Foundations"
              description="We select proven technologies that we master and use daily—no vaporware or unverified hype."
            />

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {technologyCategories.map((cat) => (
                <div
                  key={cat.id}
                  className="p-5 rounded-xl bg-surface/80 backdrop-blur-md border border-border space-y-3 shadow-xs"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-sm text-text">
                      {cat.name}
                    </h3>
                    <Terminal className="w-4 h-4 text-text-subtle" />
                  </div>
                  <p className="text-sm text-text-muted leading-relaxed">
                    {cat.description}
                  </p>
                  <div className="space-y-1.5 pt-2 border-t border-border/60">
                    {cat.items.map((tech) => (
                      <div key={tech.name} className="flex items-baseline justify-between gap-2 text-xs">
                        <span className="font-mono font-medium text-text">
                          {tech.name}
                        </span>
                        <span className="text-text-subtle text-right truncate max-w-[165px]">
                          {tech.description}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Container>
        </section>

        {/* 6. HOW WE WORK TEASER (LINKS DIRECTLY TO 3D FLY-THROUGH) */}
        <section className="relative bg-bg-subtle/60 backdrop-blur-[2px] py-16 sm:py-20 border-y border-border">
          <Container>
            <div className="max-w-3xl mx-auto text-center space-y-5">
              <span className="inline-block text-xs font-mono uppercase tracking-wider text-primary font-semibold">
                Methodology
              </span>
              <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-text">
                A 5-Stage Engineering Pipeline, Built in Real Time
              </h2>
              <p className="text-[15px] sm:text-base text-text-muted leading-relaxed">
                From Discovery and Architecture Planning to Testing and Production Cutover—explore our five delivery stations in an interactive 3D fly-through with transparent deliverables and 100% IP ownership.
              </p>
              <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                <TransitionLink
                  href="/how-we-work"
                  className={buttonVariants({ size: 'lg', variant: 'cosmic' })}
                >
                  <Compass className="w-4 h-4 mr-1.5" />
                  Launch 3D Process Fly-Through
                  <ArrowRight className="w-4 h-4 ml-1.5" />
                </TransitionLink>
              </div>
            </div>
          </Container>
        </section>

        {/* 7. FINAL CALL TO ACTION */}
        <section className="relative">
          <Container>
            <div className="rounded-2xl p-8 sm:p-12 bg-surface/80 backdrop-blur-md border border-border text-center flex flex-col items-center max-w-3xl mx-auto shadow-md">
              <span className="text-xs font-mono uppercase tracking-wider text-primary font-semibold mb-2">
                Start a Conversation
              </span>
              <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-text mb-3">
                Have an idea worth building?
              </h2>
              <p className="text-[15px] sm:text-base text-text-muted leading-relaxed max-w-lg mb-6">
                Whether you need a high-conversion marketing platform, a modular SaaS backoffice, or a grounded RAG intelligence assistant, we’re ready to discuss requirements.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full sm:w-auto">
                <TransitionLink
                  href="/contact"
                  className={buttonVariants({ size: 'lg', variant: 'cosmic', className: 'w-full sm:w-auto' })}
                >
                  Start a Project
                  <ArrowRight className="w-4 h-4 ml-1.5" />
                </TransitionLink>
                <a
                  href="mailto:hello@pinnaclestride.com"
                  className="text-sm text-text-muted hover:text-text transition-colors py-2 px-3"
                >
                  Or email hello@pinnaclestride.com
                </a>
              </div>
            </div>
          </Container>
        </section>
      </div>
    </HomeScrollSync>
  );
}
