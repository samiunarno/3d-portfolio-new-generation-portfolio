import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { MOTION_TIMINGS } from '../config';
import {
  EXPERIENCE_ITEMS,
  TIMELINE_TRACKS,
  type TimelineTrack,
} from '../data/experience';
import { PROJECTS, type ProjectItem } from '../data/projects';
import { computeCardTilt, filterTimelineEntries } from '../utils/portfolioLogic';
import { SectionReveal } from './Reveal';

interface TimelineSectionProps {
  onSelectProject: (project: ProjectItem) => void;
}

/**
 * Architectural Experience Showcase featuring a sleek 5/7 split master-detail ledger:
 * - Left: Minimalist hairline chronological chapter rail with shared layoutId indicator.
 * - Right: Interactive 3D perspective dossier panel displaying KPI telemetry, engineering impact,
 *          and direct links to related case studies.
 */
export function TimelineSection({ onSelectProject }: TimelineSectionProps) {
  const [track, setTrack] = useState<TimelineTrack>('All');
  const [selectedId, setSelectedId] = useState<string>(EXPERIENCE_ITEMS[0]?.id ?? '');
  const [tilt, setTilt] = useState<{
    rotateX: number;
    rotateY: number;
    spotlightX: number;
    spotlightY: number;
  }>({
    rotateX: 0,
    rotateY: 0,
    spotlightX: 280,
    spotlightY: 160,
  });
  const prefersReducedMotion = Boolean(useReducedMotion());

  const visibleEntries = useMemo(
    () => filterTimelineEntries(EXPERIENCE_ITEMS, track),
    [track],
  );

  useEffect(() => {
    if (
      visibleEntries.length > 0 &&
      !visibleEntries.some((entry) => entry.id === selectedId)
    ) {
      setSelectedId(visibleEntries[0].id);
    }
  }, [visibleEntries, selectedId]);

  const projectMap = useMemo(() => {
    const map = new Map<string, ProjectItem>();
    for (const p of PROJECTS) map.set(p.id, p);
    return map;
  }, []);

  const activeIndex = Math.max(
    0,
    visibleEntries.findIndex((entry) => entry.id === selectedId),
  );
  const activeEntry = visibleEntries[activeIndex] ?? visibleEntries[0] ?? null;
  const linkedProject = activeEntry?.relatedProjectId
    ? projectMap.get(activeEntry.relatedProjectId) ?? null
    : null;

  const stepMilestone = (delta: number) => {
    if (visibleEntries.length === 0) return;
    const nextIdx = (activeIndex + delta + visibleEntries.length) % visibleEntries.length;
    setSelectedId(visibleEntries[nextIdx].id);
  };

  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      className="border-t border-white/10 py-24 md:py-32"
    >
      <SectionReveal className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Section Header + Filter Tabs */}
        <div className="mb-12 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-xl space-y-3">
            <p className="font-mono text-xs font-medium tracking-widest text-[#22D3EE]">
              04 · Experience
            </p>
            <h2
              id="experience-heading"
              className="font-display font-bold leading-[1.1] tracking-tight text-[#F8FAFC] text-[clamp(1.75rem,3vw,2.5rem)]"
            >
              Internships, Research &amp; Academic Path
            </h2>
            <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
              Select any chapter to inspect measured latency gains, production architecture, and linked work.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter experience timeline"
            className="flex flex-wrap gap-1.5"
          >
            {TIMELINE_TRACKS.map((item) => {
              const selected = track === item;
              return (
                <button
                  key={item}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setTrack(item)}
                  className={`relative min-h-[44px] shrink-0 whitespace-nowrap rounded-lg border px-4 py-2 text-xs font-semibold transition-colors ${
                    selected
                      ? 'border-transparent text-[#0B0D12]'
                      : 'border-white/10 bg-[#11151E]/85 text-slate-300 hover:border-[#22D3EE]/50 hover:text-white'
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="experience-filter-tab"
                      transition={MOTION_TIMINGS.springInteractive}
                      aria-hidden="true"
                      className="absolute inset-0 rounded-lg bg-[#22D3EE]"
                    />
                  )}
                  <span className="relative z-10">{item}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Architectural 5/7 Master-Detail Stage */}
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Rail: Minimalist Hairline Chronological Chapters */}
          <div className="lg:col-span-5">
            <div
              role="listbox"
              aria-label="Career and academic milestones"
              className="divide-y divide-white/10 border-y border-white/10"
            >
              <AnimatePresence mode="popLayout">
                {visibleEntries.map((entry, idx) => {
                  const isActive = activeEntry?.id === entry.id;
                  const chapterNo = String(idx + 1).padStart(2, '0');

                  return (
                    <motion.button
                      key={entry.id}
                      layout={!prefersReducedMotion}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.4, ease: MOTION_TIMINGS.easeOut }}
                      type="button"
                      role="option"
                      aria-selected={isActive}
                      data-testid={`exp-chapter-${entry.id}`}
                      onClick={() => setSelectedId(entry.id)}
                      className={`group relative flex min-h-[44px] w-full items-start gap-4 px-4 py-5 text-left transition-colors sm:px-5 ${
                        isActive ? 'bg-[#111723]/90' : 'hover:bg-white/[0.03]'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="exp-active-rail"
                          transition={MOTION_TIMINGS.springInteractive}
                          aria-hidden="true"
                          className="absolute inset-y-0 left-0 w-0.5 bg-[#22D3EE]"
                        />
                      )}

                      <span
                        className={`mt-0.5 font-mono text-xs tabular-nums transition-colors ${
                          isActive ? 'text-[#22D3EE]' : 'text-slate-500'
                        }`}
                      >
                        {chapterNo}
                      </span>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-2 font-mono text-xs">
                          <span
                            className={`transition-colors ${
                              isActive ? 'text-[#22D3EE]' : 'text-slate-400'
                            }`}
                          >
                            {entry.kind}
                          </span>
                          <span className="shrink-0 tabular-nums text-slate-500">
                            {entry.period}
                          </span>
                        </div>

                        <h3
                          className={`mt-1.5 font-display text-base font-bold transition-colors sm:text-lg ${
                            isActive
                              ? 'text-[#F8FAFC]'
                              : 'text-slate-300 group-hover:text-white'
                          }`}
                        >
                          {entry.title}
                        </h3>
                        <p className="mt-1 font-mono text-xs text-slate-400">
                          {entry.organization} · {entry.location}
                        </p>
                      </div>
                    </motion.button>
                  );
                })}
              </AnimatePresence>
            </div>
          </div>

          {/* Right Stage: Sticky 3D Perspective Dossier */}
          <div className="lg:sticky lg:top-28 lg:col-span-7" style={{ perspective: 1100 }}>
            {activeEntry && (
              <AnimatePresence mode="wait">
                <motion.article
                  key={activeEntry.id}
                  data-testid="exp-dossier-panel"
                  aria-live="polite"
                  initial={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, y: 14, rotateX: 4 }
                  }
                  animate={{
                    opacity: 1,
                    y: 0,
                    rotateX: prefersReducedMotion ? 0 : tilt.rotateX,
                    rotateY: prefersReducedMotion ? 0 : tilt.rotateY,
                  }}
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, y: -10, rotateX: -3 }
                  }
                  transition={{ duration: 0.45, ease: MOTION_TIMINGS.easeOut }}
                  onPointerMove={(e) => {
                    if (prefersReducedMotion) return;
                    setTilt(
                      computeCardTilt(
                        e.clientX,
                        e.clientY,
                        e.currentTarget.getBoundingClientRect(),
                        4,
                      ),
                    );
                  }}
                  onPointerLeave={() =>
                    setTilt((prev) => ({ ...prev, rotateX: 0, rotateY: 0 }))
                  }
                  style={{ transformStyle: 'preserve-3d' }}
                  className="group relative overflow-hidden rounded-2xl border border-white/15 bg-[#0D121B]/95 p-6 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.65)] sm:p-8"
                >
                  {/* Radial Cyan Edge Highlight */}
                  <div
                    aria-hidden="true"
                    style={{
                      background: `radial-gradient(280px circle at ${tilt.spotlightX}px ${tilt.spotlightY}px, rgba(34,211,238,0.12), transparent 72%)`,
                    }}
                    className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  />

                  <div className="relative z-10">
                    {/* Top Metadata & Chapter Stepper */}
                    <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-xs">
                      <div className="flex flex-wrap items-center gap-2 text-slate-300">
                        <span className="text-[#22D3EE]">{activeEntry.kind}</span>
                        <span aria-hidden="true" className="text-slate-600">
                          ·
                        </span>
                        <span>{activeEntry.organization}</span>
                        <span aria-hidden="true" className="text-slate-600">
                          ·
                        </span>
                        <span className="text-slate-400">{activeEntry.location}</span>
                      </div>
                      <span className="tabular-nums text-slate-400">
                        {activeEntry.period}
                      </span>
                    </div>

                    <h3 className="mt-4 font-display text-2xl font-bold leading-tight tracking-tight text-[#F8FAFC] sm:text-[1.65rem]">
                      {activeEntry.title}
                    </h3>

                    <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
                      {activeEntry.summary}
                    </p>

                    {/* Hairline Measured KPI Telemetry Band */}
                    {activeEntry.metrics.length > 0 && (
                      <dl className="mt-6 grid grid-cols-1 divide-y divide-white/10 border-y border-white/10 sm:grid-cols-2 sm:divide-x sm:divide-y-0">
                        {activeEntry.metrics.map((metric) => (
                          <div key={metric.label} className="py-4 sm:px-5 sm:first:pl-0">
                            <dt className="font-mono text-xs text-slate-400">
                              {metric.label}
                            </dt>
                            <dd className="mt-1 font-display text-2xl font-bold tabular-nums text-[#22D3EE]">
                              {metric.value}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    )}

                    {/* Engineering Deliverables */}
                    <ul className="mt-6 space-y-2.5 text-sm leading-relaxed text-slate-200">
                      {activeEntry.highlights.map((bullet) => (
                        <li key={bullet} className="flex items-start gap-3">
                          <span
                            aria-hidden="true"
                            className="mt-2 h-1.5 w-1.5 shrink-0 rotate-45 bg-[#22D3EE]"
                          />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>

                    {/* Footer: Tech Stack Readout, Linked Case Study, and Prev/Next Controls */}
                    <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
                      <div className="space-y-2">
                        <p className="font-mono text-xs text-slate-400">
                          {activeEntry.tech.join(' · ')}
                        </p>
                        {linkedProject && (
                          <button
                            type="button"
                            onClick={() => onSelectProject(linkedProject)}
                            className="inline-flex min-h-[44px] items-center gap-1.5 font-mono text-xs font-medium text-[#22D3EE] transition-colors hover:text-[#67E8F9]"
                          >
                            <span>Inspect {linkedProject.title} Case Study</span>
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>

                      {visibleEntries.length > 1 && (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => stepMilestone(-1)}
                            aria-label="Previous experience milestone"
                            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-white/10 bg-[#0B0D12] text-slate-300 transition-colors hover:border-[#22D3EE]/50 hover:text-[#22D3EE]"
                          >
                            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <span className="px-2 font-mono text-xs tabular-nums text-slate-400">
                            {String(activeIndex + 1).padStart(2, '0')} /{' '}
                            {String(visibleEntries.length).padStart(2, '0')}
                          </span>
                          <button
                            type="button"
                            onClick={() => stepMilestone(1)}
                            aria-label="Next experience milestone"
                            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-white/10 bg-[#0B0D12] text-slate-300 transition-colors hover:border-[#22D3EE]/50 hover:text-[#22D3EE]"
                          >
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.article>
              </AnimatePresence>
            )}
          </div>
        </div>
      </SectionReveal>
    </section>
  );
}
