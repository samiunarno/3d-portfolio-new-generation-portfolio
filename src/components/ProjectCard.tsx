import { useEffect, useState, type PointerEvent } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { MOTION_TIMINGS } from '../config';
import type { ProjectItem } from '../data/projects';
import { computeCardTilt } from '../utils/portfolioLogic';
import { ProjectDiagram } from './ProjectDiagram';

interface ProjectCardProps {
  project: ProjectItem;
  index: number;
  isExpanded: boolean;
  onSelect: (project: ProjectItem) => void;
}

/**
 * Innovative 3D-tilting project case study card featuring cursor-tracked cyan
 * spotlight sheen, corner reticle framing, and shared-element layoutId transitions
 * into the expanded ProjectModal view.
 */
export function ProjectCard({
  project,
  index,
  isExpanded,
  onSelect,
}: ProjectCardProps) {
  const [imgBroken, setImgBroken] = useState(false);
  const [canTilt, setCanTilt] = useState(false);
  const prefersReducedMotion = Boolean(useReducedMotion());

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const spotX = useMotionValue(180);
  const spotY = useMotionValue(120);

  const springRotateX = useSpring(rawRotateX, { stiffness: 260, damping: 24, mass: 0.7 });
  const springRotateY = useSpring(rawRotateY, { stiffness: 260, damping: 24, mass: 0.7 });

  const spotlightBackground = useMotionTemplate`radial-gradient(320px circle at ${spotX}px ${spotY}px, rgba(34, 211, 238, 0.14), transparent 72%)`;

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const updateTiltSupport = () => {
      const finePointer = window.matchMedia('(pointer: fine)').matches;
      setCanTilt(finePointer && window.innerWidth >= 768 && !prefersReducedMotion);
    };
    updateTiltSupport();
    window.addEventListener('resize', updateTiltSupport, { passive: true });
    return () => window.removeEventListener('resize', updateTiltSupport);
  }, [prefersReducedMotion]);

  if (isExpanded && !prefersReducedMotion) {
    return (
      <div
        aria-hidden="true"
        className="min-h-[410px] rounded-2xl border border-[#22D3EE]/20 bg-[#11151E]/25"
      />
    );
  }

  const handlePointerMove = (e: PointerEvent<HTMLElement>) => {
    if (!canTilt) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const tilt = computeCardTilt(e.clientX, e.clientY, rect, 6);
    rawRotateX.set(tilt.rotateX);
    rawRotateY.set(tilt.rotateY);
    spotX.set(tilt.spotlightX);
    spotY.set(tilt.spotlightY);
  };

  const handlePointerLeave = () => {
    rawRotateX.set(0);
    rawRotateY.set(0);
  };

  const indexLabel = String(index + 1).padStart(2, '0');

  return (
    <motion.article
      layoutId={prefersReducedMotion ? undefined : `project-card-${project.id}`}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={
        canTilt
          ? {
              transformPerspective: 1000,
              rotateX: springRotateX,
              rotateY: springRotateY,
              transformStyle: 'preserve-3d',
            }
          : undefined
      }
      whileHover={prefersReducedMotion ? undefined : { y: -5 }}
      whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
      transition={MOTION_TIMINGS.springLayout}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#11151E]/92 transition-colors hover:border-[#22D3EE]/55"
    >
      {/* Dynamic cursor-tracked cyan spotlight overlay */}
      {!prefersReducedMotion && (
        <motion.div
          aria-hidden="true"
          style={{ background: spotlightBackground }}
          className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        />
      )}

      {/* Animated top cyan edge beam on hover */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[2px] origin-left scale-x-0 bg-[#22D3EE] transition-transform duration-500 ease-out group-hover:scale-x-100"
      />

      <button
        type="button"
        onClick={() => onSelect(project)}
        aria-label={`Inspect ${project.title} case study`}
        data-testid={`project-card-${project.id}`}
        className="relative z-20 flex h-full w-full flex-col text-left focus-visible:outline-none"
      >
        {/* Top Metadata Strip */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3 font-mono text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <span className="text-[#22D3EE]">{indexLabel}</span>
            <span aria-hidden="true">/</span>
            <span>{project.category}</span>
          </div>
          <span className="tabular-nums text-slate-400">{project.year}</span>
        </div>

        {/* Visual Preview Stage with shared layoutId & hover reticle framing */}
        <motion.div
          layoutId={prefersReducedMotion ? undefined : `project-media-${project.id}`}
          className="relative aspect-[16/10] w-full overflow-hidden border-b border-white/10 bg-[#080A0F]"
        >
          {project.image && !imgBroken ? (
            <img
              src={project.image}
              alt={`${project.title} preview`}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setImgBroken(true)}
              className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
            />
          ) : project.diagramType ? (
            <div className="h-full w-full transition-transform duration-500 ease-out group-hover:scale-[1.02]">
              <ProjectDiagram type={project.diagramType} />
            </div>
          ) : (
            <div className="flex h-full w-full items-center justify-center p-6 text-slate-300">
              <span className="font-display text-lg font-semibold">{project.title}</span>
            </div>
          )}

          {/* Architectural corner brackets appearing on hover */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-3 h-3 w-3 border-l border-t border-[#22D3EE] opacity-0 transition-all duration-300 group-hover:opacity-100"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-3 top-3 h-3 w-3 border-r border-t border-[#22D3EE] opacity-0 transition-all duration-300 group-hover:opacity-100"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-3 left-3 h-3 w-3 border-b border-l border-[#22D3EE] opacity-0 transition-all duration-300 group-hover:opacity-100"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-3 right-3 h-3 w-3 border-b border-r border-[#22D3EE] opacity-0 transition-all duration-300 group-hover:opacity-100"
          />
        </motion.div>

        {/* Card Content */}
        <div className="flex flex-1 flex-col justify-between gap-5 p-6">
          <div className="space-y-2.5">
            <motion.h3
              layoutId={prefersReducedMotion ? undefined : `project-title-${project.id}`}
              className="font-display text-xl font-bold tracking-tight text-[#F8FAFC] transition-colors group-hover:text-[#22D3EE]"
            >
              {project.title}
            </motion.h3>

            <p className="text-sm leading-relaxed text-slate-300">
              {project.summary}
            </p>
          </div>

          <div className="space-y-3 border-t border-white/10 pt-4">
            <p className="font-mono text-xs font-medium tabular-nums text-[#22D3EE]">
              {project.resultMetric}
            </p>

            <div className="flex items-center justify-between gap-2">
              <p className="truncate font-mono text-xs text-slate-400">
                {project.stack.slice(0, 3).join(' · ')}
              </p>
              <span className="inline-flex min-h-[32px] shrink-0 items-center gap-1 font-mono text-xs font-semibold text-slate-200 transition-colors group-hover:text-[#22D3EE]">
                <span>Open</span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </span>
            </div>
          </div>
        </div>
      </button>
    </motion.article>
  );
}
