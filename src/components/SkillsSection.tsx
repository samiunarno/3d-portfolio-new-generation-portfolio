import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { MOTION_TIMINGS } from '../config';
import {
  SKILL_CATEGORIES,
  SKILLS,
  type SkillCategory,
} from '../data/skills';
import { filterSkills } from '../utils/portfolioLogic';
import { SectionReveal } from './Reveal';
import { SkillEmblemTile } from './SkillEmblemTile';

/**
 * Minimal architectural Skills constellation displaying strictly 3D interactive Logo + Name plaques
 * in an open staggered diamond layout above the full-screen Three.js particle field.
 */
export function SkillsSection() {
  const [activeCategory, setActiveCategory] = useState<SkillCategory>('All');

  const visibleSkills = useMemo(
    () => filterSkills(SKILLS, activeCategory),
    [activeCategory],
  );

  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="border-t border-white/10 py-24 md:py-32"
    >
      <SectionReveal className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-14 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-xl space-y-3">
            <p className="font-mono text-xs font-medium tracking-widest text-[#22D3EE]">
              02 · Skills
            </p>
            <h2
              id="skills-heading"
              className="font-display font-bold leading-[1.1] tracking-tight text-[#F8FAFC] text-[clamp(1.75rem,3vw,2.5rem)]"
            >
              Core Languages, Systems &amp; Graphics Stack
            </h2>
            <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
              Hover, click, or drag any emblem to spin its 3D gyroscope 360 degrees.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter skills by discipline"
            className="flex flex-wrap gap-1.5"
          >
            {SKILL_CATEGORIES.map((category) => {
              const selected = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveCategory(category)}
                  className={`relative min-h-[44px] shrink-0 whitespace-nowrap rounded-lg border px-4 py-2 text-xs font-semibold transition-colors ${
                    selected
                      ? 'border-transparent text-[#0B0D12]'
                      : 'border-white/10 bg-[#11151E]/85 text-slate-300 hover:border-[#22D3EE]/50 hover:text-white'
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="skills-active-tab"
                      transition={MOTION_TIMINGS.springInteractive}
                      aria-hidden="true"
                      className="absolute inset-0 rounded-lg bg-[#22D3EE]"
                    />
                  )}
                  <span className="relative z-10">{category}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Open-Space Staggered 3D Logo + Name Architectural Constellation */}
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-center gap-4 sm:gap-5">
          <AnimatePresence mode="popLayout">
            {visibleSkills.map((skill, idx) => (
              <SkillEmblemTile key={skill.id} skill={skill} index={idx} />
            ))}
          </AnimatePresence>
        </div>
      </SectionReveal>
    </section>
  );
}
