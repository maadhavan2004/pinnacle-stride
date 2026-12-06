'use client';

import React, { useState } from 'react';
import { SpotlightCard, TransitionLink } from '@/components/motion';
import { Tooltip } from '@/components/micro/Tooltip';
import type { Project } from '@ps/schemas';
import { ArrowRight, ArrowUpRight, Github } from 'lucide-react';

interface Props {
  projects: Project[];
}

const categories: { label: string; value: string }[] = [
  { label: 'All work', value: 'ALL' },
  { label: 'GenAI & RAG', value: 'GENAI_AGENTIC' },
  { label: 'Full-stack', value: 'FULL_STACK_APP' },
  { label: 'Websites', value: 'BUSINESS_WEBSITE' },
  { label: 'Infrastructure', value: 'EXPERIMENTAL' },
];

export const ProjectFilterGrid: React.FC<Props> = ({ projects }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  const activeProjects = projects.filter((p) => p.slug !== 'internal-knowledge-rag-assistant');

  const filteredProjects =
    selectedCategory === 'ALL'
      ? activeProjects
      : activeProjects.filter((p) => p.category === selectedCategory);

  const getCategoryLabel = (category: string) => {
    switch (category) {
      case 'GENAI_AGENTIC':
        return 'GenAI & RAG';
      case 'FULL_STACK_APP':
        return 'Full-stack application';
      case 'BUSINESS_WEBSITE':
        return 'Web platform';
      case 'EXPERIMENTAL':
        return 'Infrastructure';
      default:
        return category.replace('_', ' ');
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center overflow-x-auto pb-2 sm:pb-0">
        <div
          className="inline-flex items-center gap-1 p-1 rounded-lg border border-border bg-surface shrink-0"
          role="tablist"
          aria-label="Filter projects by category"
        >
          {categories.map((cat) => {
            const isActive = selectedCategory === cat.value;
            return (
              <button
                key={cat.value}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSelectedCategory(cat.value)}
                className={`min-h-[40px] px-3.5 rounded-md text-caption font-medium transition-colors duration-fast ease-out whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                  isActive
                    ? 'bg-accent text-accent-fg'
                    : 'text-text-muted hover:text-text hover:bg-surface-hover'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProjects.map((project) => (
          <SpotlightCard
            key={project.slug}
            interactive
            className="p-6 flex flex-col justify-between gap-6 group"
          >
            <div className="space-y-3">
              <div className="text-caption font-medium text-accent-ink">
                {getCategoryLabel(project.category)}
              </div>

              <h2
                className="text-h3 font-semibold text-text group-hover:text-accent-ink transition-colors duration-fast ease-out"
                style={{ viewTransitionName: `project-title-${project.slug}` }}
              >
                {project.title}
              </h2>

              <p className="text-body text-text-muted leading-relaxed line-clamp-3">
                {project.summary}
              </p>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {project.technologies.slice(0, 4).map((tech) => (
                  <span
                    key={tech}
                    className="text-caption font-mono px-2 py-0.5 rounded bg-bg border border-border text-text-subtle"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-border flex items-center justify-between">
              <TransitionLink
                href={`/projects/${project.slug}`}
                className="inline-flex items-center gap-1.5 min-h-[44px] text-caption font-medium text-text hover:text-accent-ink transition-colors duration-fast ease-out"
              >
                <span>Read case study</span>
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-fast ease-out group-hover:translate-x-[3px] group-focus-visible:translate-x-[3px]"
                  aria-hidden="true"
                />
              </TransitionLink>

              <div className="flex items-center gap-1.5">
                {project.repoUrl && (
                  <Tooltip content="Repository">
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${project.title} repository`}
                      className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-md text-text-subtle hover:text-text hover:bg-surface-hover border border-border transition-colors duration-fast ease-out"
                    >
                      <Github className="w-4 h-4" aria-hidden="true" />
                    </a>
                  </Tooltip>
                )}
                {project.liveUrl && (
                  <Tooltip content="Live site">
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${project.title} live site`}
                      className="group min-w-[44px] min-h-[44px] flex items-center justify-center rounded-md text-text-subtle hover:text-text hover:bg-surface-hover border border-border transition-colors duration-fast ease-out"
                    >
                      <ArrowUpRight
                        className="w-4 h-4 transition-transform duration-fast ease-out group-hover:translate-x-[2px] group-hover:-translate-y-[2px] group-focus-visible:translate-x-[2px] group-focus-visible:-translate-y-[2px]"
                        aria-hidden="true"
                      />
                    </a>
                  </Tooltip>
                )}
              </div>
            </div>
          </SpotlightCard>
        ))}
      </div>
    </div>
  );
};
