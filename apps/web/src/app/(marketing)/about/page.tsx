import React from 'react';
import type { Metadata } from 'next';
import { Container, Card, SectionHeading } from '@ps/ui';
import { companyOverview, teamMembersData } from '@ps/content';
import {
  Target,
  Compass,
  Globe2,
  ShieldCheck,
  HeartHandshake,
  Zap,
  Lock,
  Sparkles,
  Code2,
} from 'lucide-react';

export const metadata: Metadata = {
  title: 'About PinnacleStride — Purpose, Vision & Engineering Values',
  description:
    'Learn about PinnacleStride: our mission, five core engineering values, remote-first distributed model, and the founding team.',
};

export default function AboutPage() {
  const valueIcons = [HeartHandshake, Target, Compass, Zap, Lock];

  return (
    <div className="flex flex-col gap-20 sm:gap-28 py-12 sm:py-20 overflow-hidden relative">
      {/* 1. HERO HEADER */}
      <section>
        <Container size="narrow">
          <div className="text-center space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-medium bg-surface border border-border text-primary shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-primary" />
              <span>Our Identity & Purpose</span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-text leading-[1.1]">
              Building Technology{' '}
              <span className="text-primary">With Purpose & Craftsmanship.</span>
            </h1>
            <p className="text-[15px] sm:text-lg text-text-muted leading-relaxed max-w-2xl mx-auto pt-2">
              PinnacleStride is an independent, remote-first product engineering startup. We engineer our own software tools while partnering with ambitious businesses to architect custom, high-resilience digital systems.
            </p>
          </div>
        </Container>
      </section>

      {/* 2. THE THREE PILLARS OF OUR APPROACH */}
      <section>
        <Container>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 sm:p-8 rounded-2xl bg-surface/85 backdrop-blur-md border border-border hover:border-primary/50 transition-all duration-200 space-y-3.5 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/25 text-primary flex items-center justify-center">
                <Code2 className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-bold text-text">Who We Are</h2>
              <p className="text-[15px] text-text-muted leading-relaxed">
                A tight-knit team of full-stack engineers and product architects. We believe that software should be built with strict type safety, open standards, and zero vendor lock-in.
              </p>
            </div>

            <div className="p-6 sm:p-8 rounded-2xl bg-surface/85 backdrop-blur-md border border-border hover:border-primary/50 transition-all duration-200 space-y-3.5 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/25 text-primary flex items-center justify-center">
                <Target className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-bold text-text">What We Aim to Achieve</h2>
              <p className="text-[15px] text-text-muted leading-relaxed">
                To replace bloated, fragile web systems with fast, deterministic applications and grounded AI tools that solve real operational bottlenecks for teams and users.
              </p>
            </div>

            <div className="p-6 sm:p-8 rounded-2xl bg-surface/85 backdrop-blur-md border border-border hover:border-primary/50 transition-all duration-200 space-y-3.5 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-success flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-bold text-text">Our Problem-Solving Approach</h2>
              <p className="text-[15px] text-text-muted leading-relaxed">
                Honest technical scoping, continuous integration testing, and measurable delivery milestones. We don&apos;t overpromise or deploy unverified technology.
              </p>
            </div>
          </div>
        </Container>
      </section>

      {/* 3. VISION & MISSION CARDS */}
      <section className="relative">
        <Container>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-8 sm:p-10 rounded-2xl bg-surface/85 backdrop-blur-md border border-border space-y-4 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/25 text-primary flex items-center justify-center">
                <Compass className="w-5 h-5" />
              </div>
              <h2 className="text-2xl font-bold text-text tracking-tight">
                Our Vision
              </h2>
              <p className="text-[15px] text-text-muted leading-relaxed">
                {companyOverview.vision}
              </p>
            </div>

            <div className="p-8 sm:p-10 rounded-2xl bg-surface/85 backdrop-blur-md border border-border space-y-4 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/25 text-primary flex items-center justify-center">
                <Target className="w-5 h-5" />
              </div>
              <h2 className="text-2xl font-bold text-text tracking-tight">
                Our Mission
              </h2>
              <p className="text-[15px] text-text-muted leading-relaxed">
                {companyOverview.mission}
              </p>
            </div>
          </div>
        </Container>
      </section>

      {/* 4. FIVE CORE VALUES */}
      <section className="bg-bg-subtle/60 backdrop-blur-[2px] py-16 sm:py-20 border-y border-border relative">
        <Container>
          <SectionHeading
            eyebrow="Non-Negotiable Principles"
            title="The Values We Build By"
            description="Our standards that dictate how we scope projects, write code, communicate with partners, and deliver long-term value."
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {companyOverview.values.map((v, i) => {
              const Icon = valueIcons[i % valueIcons.length]!;
              return (
                <div
                  key={v.title}
                  className="p-6 rounded-2xl bg-surface border border-border hover:border-primary/50 transition-all duration-200 space-y-3 shadow-xs"
                >
                  <div className="w-9 h-9 rounded-lg bg-primary/10 border border-primary/25 text-primary flex items-center justify-center">
                    <Icon className="w-4 h-4" />
                  </div>
                  <h3 className="font-bold text-base text-text">
                    {v.title}
                  </h3>
                  <p className="text-sm text-text-muted leading-relaxed">
                    {v.description}
                  </p>
                </div>
              );
            })}

            <div className="p-6 rounded-2xl bg-surface border border-border hover:border-primary/50 transition-all duration-200 space-y-3 shadow-xs">
              <div className="w-9 h-9 rounded-lg bg-primary/10 border border-primary/25 text-primary flex items-center justify-center">
                <Globe2 className="w-4 h-4" />
              </div>
              <h3 className="font-bold text-base text-text">
                Remote-First Discipline
              </h3>
              <p className="text-sm text-text-muted leading-relaxed">
                {companyOverview.remoteFirstStatement}
              </p>
            </div>
          </div>
        </Container>
      </section>

      {/* 5. TEAM SECTION */}
      <section id="team">
        <Container>
          <SectionHeading
            eyebrow="Leadership & Engineers"
            title="Meet the Core Team"
            description="A four-member core engineering team with direct responsibilities, technical craftsmanship, and shared accountability."
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {teamMembersData.map((member) => (
              <Card key={member.fullName} className="flex flex-col justify-between p-6 rounded-2xl bg-surface">
                <div className="space-y-3.5">
                  <div className="w-12 h-12 rounded-xl bg-bg border border-primary/35 text-text flex items-center justify-center font-mono font-bold text-sm">
                    {member.fullName
                      .split(' ')
                      .map((n) => n[0])
                      .join('')}
                  </div>

                  <div>
                    <h3 className="font-bold text-base text-text">
                      {member.fullName}
                    </h3>
                    <div className="text-xs font-mono text-primary mt-0.5">
                      {member.roleTitle}
                    </div>
                  </div>

                  <p className="text-sm text-text-muted leading-relaxed">
                    {member.bio}
                  </p>
                </div>

                <div className="pt-4 mt-4 border-t border-border space-y-2">
                  <div className="text-xs font-mono uppercase tracking-wider text-text-subtle font-semibold">
                    Core Focus:
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {member.interests.slice(0, 3).map((item) => (
                      <span
                        key={item}
                        className="text-xs font-mono px-2 py-0.5 rounded bg-bg border border-border text-text-subtle"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </Container>
      </section>
    </div>
  );
}
