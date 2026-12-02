import React from 'react';
import type { Metadata } from 'next';
import { Container, Badge, buttonVariants } from '@ps/ui';
import { productsData } from '@ps/content';
import { TransitionLink } from '@/features/experience/TransitionLink';
import {
  CheckCircle2,
  Cpu,
  Database,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  Terminal,
  Lightbulb,
  Search,
  Lock,
} from 'lucide-react';

export const metadata: Metadata = {
  title: 'Products — In-Development Software',
  description:
    'Explore StrideFlow Knowledge Engine, PinnacleStride’s flagship private RAG platform currently in active development.',
};

export default function ProductsPage() {
  const activeProduct =
    productsData.find((p) => p.slug === 'stride-flow-rag' || p.productStatus === 'IN_DEVELOPMENT') ||
    productsData[0]!;

  return (
    <div className="py-12 sm:py-20 space-y-16">
      {/* Header */}
      <Container size="narrow">
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-medium bg-surface border border-border text-primary shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-primary" />
            <span>In-House Software Engineering</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-text">
            Our Software Products
          </h1>
          <p className="text-[15px] sm:text-lg text-text-muted leading-relaxed max-w-xl mx-auto pt-1">
            We build and operate independent software tools. Working on our own products gives us deep architectural discipline, performance standards, and end-user empathy.
          </p>
        </div>
      </Container>

      {/* Featured In-Development Product Showcase */}
      <Container>
        <div className="rounded-2xl border border-border bg-surface/80 backdrop-blur-md p-6 sm:p-10 lg:p-12 shadow-md">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-2">
                <div className="text-xs font-mono text-primary uppercase tracking-wider font-semibold">
                  Flagship Product
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold text-text tracking-tight">
                  {activeProduct.name}
                </h2>
                <p className="text-sm sm:text-base font-medium text-primary leading-snug">
                  {activeProduct.tagline}
                </p>
              </div>

              <div className="space-y-2 text-[15px] text-text-muted leading-relaxed">
                <p>
                  <strong className="text-text font-medium">What it is:</strong> A private, self-hosted Retrieval-Augmented Generation (RAG) platform that connects to your internal technical documentation, repositories, PDFs, and architecture specs to provide fast, high-confidence semantic discovery without leaking confidential code or data to external third-party model providers.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-bg/60 border border-border space-y-2">
                <div className="text-xs font-mono uppercase tracking-wider text-text font-semibold flex items-center gap-1.5">
                  <Terminal className="w-3.5 h-3.5 text-primary" />
                  The Problem It Solves:
                </div>
                <p className="text-[15px] text-text-muted leading-relaxed">
                  {activeProduct.problem}
                </p>
              </div>

              <div className="space-y-2 text-[15px] text-text-muted leading-relaxed">
                <div className="text-xs font-mono uppercase tracking-wider text-text font-semibold">
                  How It Addresses the Challenge:
                </div>
                <p>
                  StrideFlow combines dense vector embeddings with sparse keyword search (hybrid search) powered by PostgreSQL and pgvector. Queries are matched across semantic intent and exact token matches, returning precise sentence-level source citations and confidence scores.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-xl bg-bg/60 border border-border space-y-1.5">
                  <div className="text-xs font-mono uppercase tracking-wider text-text-subtle font-semibold">
                    Target Users
                  </div>
                  <p className="text-sm text-text-muted leading-relaxed">
                    {activeProduct.targetUsers || 'Engineering leads, software architects, support engineers, and technical teams.'}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-bg/60 border border-border space-y-1.5">
                  <div className="text-xs font-mono uppercase tracking-wider text-text-subtle font-semibold">
                    Expected Value
                  </div>
                  <p className="text-sm text-text-muted leading-relaxed">
                    Zero hallucination retrieval, complete data privacy with local model compatibility (Ollama/vLLM), and instant answers with verifiable citations.
                  </p>
                </div>
              </div>

              <div className="space-y-2.5 pt-2">
                <div className="text-xs font-mono uppercase tracking-wider text-text font-semibold">
                  Key Capabilities:
                </div>
                <div className="grid grid-cols-1 gap-2">
                  {activeProduct.features.map((feature, i) => (
                    <div key={i} className="flex items-start gap-2.5 text-sm text-text-muted">
                      <CheckCircle2 className="w-4 h-4 text-success shrink-0 mt-0.5" />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column */}
            <div className="lg:col-span-5 flex flex-col gap-5 w-full">
              <div className="flex items-center justify-between lg:justify-end gap-3 p-3 rounded-xl bg-bg/60 border border-border">
                <span className="text-xs text-text-muted font-medium">Product Status:</span>
                <Badge variant="status-amber" size="md">
                  In Development
                </Badge>
              </div>

              <div className="p-6 rounded-xl bg-bg/60 border border-border space-y-5 shadow-sm">
                <div className="flex items-center justify-between pb-3 border-b border-border">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/25 text-primary flex items-center justify-center">
                      <Cpu className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-text">StrideFlow Engine</div>
                      <div className="text-xs font-mono text-text-subtle">Hybrid RAG Stack</div>
                    </div>
                  </div>
                  <span className="text-xs font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-success border border-emerald-500/25">
                    Active Sprint
                  </span>
                </div>

                <div className="space-y-3 text-xs">
                  <div className="p-3 rounded-lg bg-surface border border-border flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Database className="w-3.5 h-3.5 text-primary" />
                      <span className="text-text font-mono">Vector Storage</span>
                    </div>
                    <span className="font-mono text-text-subtle">PostgreSQL + pgvector</span>
                  </div>

                  <div className="p-3 rounded-lg bg-surface border border-border flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Search className="w-3.5 h-3.5 text-primary" />
                      <span className="text-text font-mono">Search Engine</span>
                    </div>
                    <span className="font-mono text-text-subtle">Dense + BM25 Fusion</span>
                  </div>

                  <div className="p-3 rounded-lg bg-surface border border-border flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-3.5 h-3.5 text-success" />
                      <span className="text-text font-mono">Guardrails</span>
                    </div>
                    <span className="font-mono text-text-subtle">Sentence Citations</span>
                  </div>

                  <div className="p-3 rounded-lg bg-surface border border-border flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Lock className="w-3.5 h-3.5 text-primary" />
                      <span className="text-text font-mono">Privacy Mode</span>
                    </div>
                    <span className="font-mono text-text-subtle">Local LLM (Ollama)</span>
                  </div>
                </div>

                <div className="pt-2">
                  <TransitionLink
                    href="/contact"
                    className={buttonVariants({ size: 'md', variant: 'cosmic', className: 'w-full' })}
                  >
                    Join Early Access & Testing
                    <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                  </TransitionLink>
                  <p className="text-xs text-center text-text-subtle mt-2 font-mono">
                    Private previews scheduled on invitation
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Container>

      {/* Suggest an Idea Card */}
      <Container size="narrow">
        <div className="p-6 sm:p-8 rounded-xl bg-surface/80 backdrop-blur-md border border-border text-center space-y-3 shadow-xs">
          <div className="w-9 h-9 rounded-lg bg-primary/10 border border-primary/25 text-primary flex items-center justify-center mx-auto">
            <Lightbulb className="w-4 h-4" />
          </div>
          <h2 className="text-lg sm:text-xl font-semibold text-text">
            Have a tool or workflow bottleneck you want solved?
          </h2>
          <p className="text-sm text-text-muted max-w-md mx-auto leading-relaxed">
            If you encounter repeated operational bottlenecks in your work, tell us. We actively evaluate open-source and commercial product concepts to build in public.
          </p>
          <div className="pt-2">
            <TransitionLink
              href="/contact"
              className={buttonVariants({ size: 'sm', variant: 'secondary' })}
            >
              Suggest a Product Concept
              <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </TransitionLink>
          </div>
        </div>
      </Container>
    </div>
  );
}
