import { useMemo, useState, type PointerEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { MOTION_TIMINGS } from '../config';
import {
  ACHIEVEMENT_CATEGORIES,
  ACHIEVEMENTS,
  type AchievementCategory,
  type AchievementItem,
} from '../data/achievements';
import { PROJECTS, type ProjectItem } from '../data/projects';
import { GALLERY_IMAGES } from '../utils/galleryImages';
import { computeCardTilt, filterAchievements } from '../utils/portfolioLogic';
import { AchievementLightbox } from './AchievementLightbox';
import { SectionReveal } from './Reveal';

interface AchievementsGallerySectionProps {
  onSelectProject: (project: ProjectItem) => void;
}

const BENTO_SPAN_ALL = [
  'lg:col-span-7',
  'lg:col-span-5',
  'lg:col-span-5',
  'lg:col-span-7',
  'lg:col-span-8',
  'lg:col-span-4',
] as const;

interface GalleryPlateCardProps {
  item: AchievementItem;
  index: number;
  spanClass: string;
  isExpanded: boolean;
  onOpen: (item: AchievementItem) => void;
}

function GalleryPlateCard({
  item,
  index,
  spanClass,
  isExpanded,
  onOpen,
}: GalleryPlateCardProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [hovered, setHovered] = useState(false);
  const [tilt, setTilt] = useState<{
    rotateX: number;
    rotateY: number;
    spotlightX: number;
    spotlightY: number;
  }>({
    rotateX: 0,
    rotateY: 0,
    spotlightX: 200,
    spotlightY: 140,
  });

  if (isExpanded && !prefersReducedMotion) {
    return (
      <div
        aria-hidden="true"
        className={`${spanClass} h-[290px] rounded-2xl border border-[#22D3EE]/25 bg-[#0D1119]/40 sm:h-[320px]`}
      />
    );
  }

  const handlePointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    if (prefersReducedMotion) return;
    setTilt(
      computeCardTilt(
        e.clientX,
        e.clientY,
        e.currentTarget.getBoundingClientRect(),
        4,
      ),
    );
  };

  return (
    <motion.div
      layout={!prefersReducedMotion}
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{
        duration: 0.5,
        delay: prefersReducedMotion ? 0 : index * 0.05,
        ease: MOTION_TIMINGS.easeOut,
      }}
      className={spanClass}
      style={{ perspective: 1000 }}
    >
      <motion.button
        type="button"
        layoutId={prefersReducedMotion ? undefined : `achievement-plate-${item.id}`}
        data-testid={`achievement-card-${item.id}`}
        aria-label={`Inspect ${item.title} achievement`}
        onClick={() => onOpen(item)}
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => {
          setHovered(false);
          setTilt((prev) => ({ ...prev, rotateX: 0, rotateY: 0 }));
        }}
        onPointerMove={handlePointerMove}
        animate={
          prefersReducedMotion
            ? undefined
            : {
                rotateX: tilt.rotateX,
                rotateY: tilt.rotateY,
              }
        }
        whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
        transition={MOTION_TIMINGS.springLayout}
        style={{ transformStyle: 'preserve-3d' }}
        className="group relative flex h-[290px] w-full flex-col justify-end overflow-hidden rounded-2xl border border-white/10 bg-[#0D1119] text-left transition-colors hover:border-[#22D3EE]/55 sm:h-[320px]"
      >
        {/* Background Exhibition Plate Photography */}
        <img
          src={GALLERY_IMAGES[item.imageKey]}
          alt={item.imageAlt}
          loading="lazy"
          className={`absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out ${
            hovered && !prefersReducedMotion ? 'scale-[1.05]' : 'scale-100'
          }`}
        />

        {/* High-Contrast Obsidian Gradient Scrim */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#07090E] from-20% via-[#0B0D12]/80 via-60% to-[#0B0D12]/25"
        />

        {/* Radial Cyan Pointer Spotlight */}
        <div
          aria-hidden="true"
          style={{
            background: `radial-gradient(280px circle at ${tilt.spotlightX}px ${tilt.spotlightY}px, rgba(34,211,238,0.16), transparent 72%)`,
          }}
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        />

        {/* Subtle Architectural Corner Brackets */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-4 top-4 h-3 w-3 border-l border-t border-[#22D3EE]/60 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-4 top-4 h-3 w-3 border-r border-t border-[#22D3EE]/60 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        />

        {/* Minimal Exhibition Caption Bar */}
        <div className="relative z-10 flex w-full flex-col gap-2 p-6 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
            <span className="text-[#22D3EE]">
              {item.distinction}
            </span>
            <span className="tabular-nums text-slate-300">
              {item.category} · {item.year}
            </span>
          </div>

          <div className="flex items-end justify-between gap-4">
            <div className="min-w-0">
              <h3 className="font-display text-lg font-bold leading-snug text-[#F8FAFC] transition-colors group-hover:text-white sm:text-xl">
                {item.title}
              </h3>
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-300 sm:text-sm">
                {item.caption}
              </p>
            </div>

            <span
              aria-hidden="true"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-[#0B0D12]/80 text-[#22D3EE] transition-colors group-hover:border-[#22D3EE]/70 group-hover:bg-[#22D3EE] group-hover:text-[#0B0D12]"
            >
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </div>
        </div>
      </motion.button>
    </motion.div>
  );
}

/**
 * Asymmetric Bento Exhibition Gallery showcasing competitions, graphics research,
 * and systems engineering distinctions with shared layoutId Lightbox inspection.
 */
export function AchievementsGallerySection({
  onSelectProject,
}: AchievementsGallerySectionProps) {
  const [category, setCategory] = useState<AchievementCategory>('All');
  const [activeAchievement, setActiveAchievement] =
    useState<AchievementItem | null>(null);

  const visibleAchievements = useMemo(
    () => filterAchievements(ACHIEVEMENTS, category),
    [category],
  );

  const projectMap = useMemo(() => {
    const map = new Map<string, ProjectItem>();
    for (const p of PROJECTS) map.set(p.id, p);
    return map;
  }, []);

  const relatedProject = activeAchievement?.relatedProjectId
    ? projectMap.get(activeAchievement.relatedProjectId) ?? null
    : null;

  return (
    <section
      id="achievements"
      aria-labelledby="achievements-heading"
      className="scroll-mt-20 border-t border-white/10 py-24 md:py-32"
    >
      <SectionReveal className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-xl space-y-3">
            <p className="font-mono text-xs font-medium tracking-widest text-[#22D3EE]">
              05 · Gallery
            </p>
            <h2
              id="achievements-heading"
              className="font-display font-bold leading-[1.1] tracking-tight text-[#F8FAFC] text-[clamp(1.75rem,3vw,2.5rem)]"
            >
              Achievements, Honours &amp; Exhibition Plates
            </h2>
            <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
              Selected competition finishes, academic distinctions, and rendered lab artifacts. Select any frame to open full inspection.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter achievement gallery"
            className="flex flex-wrap gap-1.5"
          >
            {ACHIEVEMENT_CATEGORIES.map((item) => {
              const selected = category === item;
              return (
                <button
                  key={item}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setCategory(item)}
                  className={`relative min-h-[44px] shrink-0 whitespace-nowrap rounded-lg border px-4 py-2 text-xs font-semibold transition-colors ${
                    selected
                      ? 'border-transparent text-[#0B0D12]'
                      : 'border-white/10 bg-[#11151E]/85 text-slate-300 hover:border-[#22D3EE]/50 hover:text-white'
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="achievements-filter-tab"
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

        {/* Asymmetric Bento Exhibition Grid */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <AnimatePresence mode="popLayout">
            {visibleAchievements.map((item, idx) => {
              const spanClass =
                category === 'All'
                  ? (BENTO_SPAN_ALL[idx] ?? 'lg:col-span-6')
                  : 'lg:col-span-6';

              return (
                <GalleryPlateCard
                  key={item.id}
                  item={item}
                  index={idx}
                  spanClass={spanClass}
                  isExpanded={activeAchievement?.id === item.id}
                  onOpen={setActiveAchievement}
                />
              );
            })}
          </AnimatePresence>
        </div>
      </SectionReveal>

      <AchievementLightbox
        achievement={activeAchievement}
        allVisible={visibleAchievements}
        relatedProject={relatedProject}
        onClose={() => setActiveAchievement(null)}
        onNavigate={setActiveAchievement}
        onOpenProject={onSelectProject}
      />
    </section>
  );
}
