import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { MOTION_TIMINGS } from '../config';
import {
  PROJECT_CATEGORIES,
  PROJECTS,
  type ProjectCategory,
  type ProjectItem,
} from '../data/projects';
import { filterProjects } from '../utils/portfolioLogic';
import { ProjectCard } from './ProjectCard';
import { SectionReveal } from './Reveal';

interface ProjectsSectionProps {
  selectedProjectId: string | null;
  onSelectProject: (project: ProjectItem) => void;
}

/**
 * Displays the 6 flagship CS case studies from src/data/projects.ts using
 * interactive 3D-tilting ProjectCards with shared-element open animation into ProjectModal.
 */
export function ProjectsSection({
  selectedProjectId,
  onSelectProject,
}: ProjectsSectionProps) {
  const [category, setCategory] = useState<ProjectCategory>('All');

  const filtered = useMemo(
    () => filterProjects(PROJECTS, category),
    [category],
  );

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="border-t border-white/10 py-24 md:py-32"
    >
      <SectionReveal className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-xl space-y-3">
            <p className="font-mono text-xs font-medium tracking-widest text-[#22D3EE]">
              03 · Projects
            </p>
            <h2
              id="projects-heading"
              className="font-display font-bold leading-[1.1] tracking-tight text-[#F8FAFC] text-[clamp(1.75rem,3vw,2.5rem)]"
            >
              Selected Systems, Graphics &amp; Full-Stack Work
            </h2>
            <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
              Six benchmarked engineering case studies. Select any card to expand its full architecture, challenges, and measured results.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter projects by category"
            className="flex flex-wrap gap-1.5"
          >
            {PROJECT_CATEGORIES.map((cat) => {
              const selected = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setCategory(cat)}
                  className={`relative min-h-[44px] shrink-0 whitespace-nowrap rounded-lg border px-4 py-2 text-xs font-semibold transition-colors ${
                    selected
                      ? 'border-transparent text-[#0B0D12]'
                      : 'border-white/10 bg-[#11151E]/85 text-slate-300 hover:border-[#22D3EE]/50 hover:text-white'
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="projects-filter-tab"
                      transition={MOTION_TIMINGS.springInteractive}
                      aria-hidden="true"
                      className="absolute inset-0 rounded-lg bg-[#22D3EE]"
                    />
                  )}
                  <span className="relative z-10">{cat}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 6-Card Interactive Project Grid */}
        <motion.div layout className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filtered.map((project, idx) => (
              <ProjectCard
                key={project.id}
                project={project}
                index={idx}
                isExpanded={selectedProjectId === project.id}
                onSelect={onSelectProject}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      </SectionReveal>
    </section>
  );
}
