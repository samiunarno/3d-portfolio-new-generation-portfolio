import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowRight, ChevronDown, ExternalLink, Github, X } from 'lucide-react';
import { MOTION_TIMINGS } from '../config';
import { PROJECTS, type ProjectItem } from '../data/projects';
import { ProjectDiagram } from './ProjectDiagram';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
  onSelectProject: (project: ProjectItem) => void;
}

/**
 * Project detail dialog using AnimatePresence and multi-part shared layoutId
 * transitions (card container, media preview, and title) plus staggered open reveal
 * and expandable challenge drawers.
 */
export function ProjectModal({
  project,
  onClose,
  onSelectProject,
}: ProjectModalProps) {
  const [imgError, setImgError] = useState(false);
  const [expandedChallengeIdx, setExpandedChallengeIdx] = useState<number>(0);
  const prefersReducedMotion = Boolean(useReducedMotion());

  const currentIdx = project ? PROJECTS.findIndex((p) => p.id === project.id) : -1;
  const prevProject =
    currentIdx >= 0 ? PROJECTS[(currentIdx - 1 + PROJECTS.length) % PROJECTS.length] : null;
  const nextProject =
    currentIdx >= 0 ? PROJECTS[(currentIdx + 1) % PROJECTS.length] : null;

  useEffect(() => {
    setImgError(false);
    setExpandedChallengeIdx(0);
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && prevProject) onSelectProject(prevProject);
      if (e.key === 'ArrowRight' && nextProject) onSelectProject(nextProject);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose, onSelectProject, prevProject, nextProject]);

  const cascadeContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: prefersReducedMotion ? 0 : 0.07,
        delayChildren: prefersReducedMotion ? 0 : 0.08,
      },
    },
  };

  const cascadeItem = {
    hidden: {
      opacity: 0,
      y: prefersReducedMotion ? 0 : 14,
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: prefersReducedMotion ? 0.4 : 0.5,
        ease: MOTION_TIMINGS.easeOut,
      },
    },
  };

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          key="project-detail-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4, ease: MOTION_TIMINGS.easeOut }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-detail-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#06080C]/85 p-4 backdrop-blur-sm sm:p-6"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            key={project.id}
            layoutId={prefersReducedMotion ? undefined : `project-card-${project.id}`}
            initial={prefersReducedMotion ? { opacity: 0 } : undefined}
            animate={prefersReducedMotion ? { opacity: 1 } : undefined}
            exit={prefersReducedMotion ? { opacity: 0 } : undefined}
            transition={
              prefersReducedMotion
                ? { duration: 0.4, ease: MOTION_TIMINGS.easeOut }
                : MOTION_TIMINGS.springLayout
            }
            className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[#22D3EE]/25 bg-[#11151E] p-6 text-[#E8ECF4] shadow-2xl sm:p-8"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-5">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-slate-400">
                  <span className="text-[#22D3EE]">{project.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{project.year}</span>
                  <span aria-hidden="true">·</span>
                  <span>{project.role}</span>
                </div>
                <motion.h2
                  id="project-detail-title"
                  layoutId={prefersReducedMotion ? undefined : `project-title-${project.id}`}
                  className="font-display text-2xl font-bold tracking-tight text-[#F8FAFC] sm:text-3xl"
                >
                  {project.title}
                </motion.h2>
                <p className="text-sm text-slate-300">{project.tagline}</p>
              </div>

              <motion.button
                type="button"
                onClick={onClose}
                whileHover={prefersReducedMotion ? undefined : { rotate: 90 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.92 }}
                transition={MOTION_TIMINGS.springInteractive}
                aria-label={`Close ${project.title} details`}
                className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-lg border border-white/15 text-slate-300 transition-colors hover:border-[#22D3EE]/60 hover:text-white"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </motion.button>
            </div>

            {/* Preview Stage linked via layoutId */}
            <motion.div
              layoutId={prefersReducedMotion ? undefined : `project-media-${project.id}`}
              className="mt-6 overflow-hidden rounded-xl border border-white/10 bg-[#080A0F]"
            >
              {project.image && !imgError ? (
                <img
                  src={project.image}
                  alt={`${project.title} architecture visual`}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="aspect-[16/9] w-full object-cover"
                />
              ) : project.diagramType ? (
                <div className="aspect-[16/9] w-full">
                  <ProjectDiagram type={project.diagramType} />
                </div>
              ) : null}
            </motion.div>

            {/* Staggered Open Cascade for Deep Technical Details */}
            <motion.div
              key={`cascade-${project.id}`}
              variants={cascadeContainer}
              initial="hidden"
              animate="visible"
            >
              {/* Benchmarks */}
              <motion.dl
                variants={cascadeItem}
                className="mt-6 grid grid-cols-1 gap-4 border-y border-white/10 py-5 sm:grid-cols-3"
              >
                {project.benchmarks.map((b) => (
                  <div key={b.label} className="space-y-1">
                    <dt className="font-mono text-xs text-slate-400">{b.label}</dt>
                    <dd className="font-mono text-base font-semibold tabular-nums text-[#22D3EE]">
                      {b.value}
                    </dd>
                  </div>
                ))}
              </motion.dl>

              {/* Problem & Architecture */}
              <motion.div
                variants={cascadeItem}
                className="mt-6 grid grid-cols-1 gap-6 text-sm leading-relaxed text-slate-300 md:grid-cols-2"
              >
                <div className="space-y-1.5">
                  <h3 className="font-mono text-xs uppercase tracking-wider text-slate-400">
                    Problem
                  </h3>
                  <p>{project.problem}</p>
                </div>
                <div className="space-y-1.5">
                  <h3 className="font-mono text-xs uppercase tracking-wider text-slate-400">
                    Architecture
                  </h3>
                  <p>{project.architecture}</p>
                </div>
              </motion.div>

              {/* Interactive Expandable Challenge Drawers */}
              <motion.div variants={cascadeItem} className="mt-6 space-y-3">
                <h3 className="font-mono text-xs uppercase tracking-wider text-slate-400">
                  Engineering Challenges
                </h3>
                <div className="space-y-2.5">
                  {project.challenges.map((c, idx) => {
                    const isOpen = expandedChallengeIdx === idx;
                    return (
                      <div
                        key={c.title}
                        className={`overflow-hidden rounded-xl border transition-colors ${
                          isOpen
                            ? 'border-[#22D3EE]/45 bg-[#0B0D12]'
                            : 'border-white/10 bg-[#0B0D12]/70 hover:border-white/25'
                        }`}
                      >
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          onClick={() => setExpandedChallengeIdx(isOpen ? -1 : idx)}
                          className="flex min-h-[44px] w-full items-center justify-between gap-4 px-4 py-3 text-left"
                        >
                          <span className="font-display text-sm font-semibold text-[#F8FAFC]">
                            {c.title}
                          </span>
                          <motion.span
                            animate={{ rotate: isOpen ? 180 : 0 }}
                            transition={MOTION_TIMINGS.springInteractive}
                            className="shrink-0 text-[#22D3EE]"
                          >
                            <ChevronDown className="h-4 w-4" aria-hidden="true" />
                          </motion.span>
                        </button>
                        <AnimatePresence initial={false}>
                          {isOpen && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.4, ease: MOTION_TIMINGS.easeOut }}
                              className="overflow-hidden"
                            >
                              <p className="border-t border-white/10 px-4 py-3 text-xs leading-relaxed text-slate-300">
                                {c.solution}
                              </p>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
              </motion.div>

              <motion.div variants={cascadeItem} className="mt-6 space-y-1.5">
                <h3 className="font-mono text-xs uppercase tracking-wider text-slate-400">
                  Stack
                </h3>
                <p className="font-mono text-xs text-slate-200">
                  {project.stack.join(' · ')}
                </p>
              </motion.div>

              {/* Footer Controls */}
              <motion.div
                variants={cascadeItem}
                className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5"
              >
                <div className="flex flex-wrap items-center gap-3">
                  <motion.a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    whileHover={prefersReducedMotion ? undefined : { y: -1 }}
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                    transition={MOTION_TIMINGS.springInteractive}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#22D3EE] px-4 py-2 text-xs font-semibold text-[#0B0D12] transition-colors hover:bg-[#67E8F9]"
                  >
                    <Github className="h-4 w-4" aria-hidden="true" />
                    <span>Source Code</span>
                  </motion.a>
                  {project.demoUrl && (
                    <motion.a
                      href={project.demoUrl}
                      target="_blank"
                      rel="noreferrer"
                      whileHover={prefersReducedMotion ? undefined : { y: -1 }}
                      whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                      transition={MOTION_TIMINGS.springInteractive}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-white/15 px-4 py-2 text-xs font-semibold text-[#E8ECF4] transition-colors hover:border-[#22D3EE]/60 hover:text-[#22D3EE]"
                    >
                      <ExternalLink className="h-4 w-4" aria-hidden="true" />
                      <span>Live Benchmark</span>
                    </motion.a>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {prevProject && (
                    <button
                      type="button"
                      onClick={() => onSelectProject(prevProject)}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-white/15 px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-[#22D3EE]/60 hover:text-white"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Prev</span>
                    </button>
                  )}
                  {nextProject && (
                    <button
                      type="button"
                      onClick={() => onSelectProject(nextProject)}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-white/15 px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-[#22D3EE]/60 hover:text-white"
                    >
                      <span>Next</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </motion.div>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
