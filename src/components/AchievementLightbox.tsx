import { useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Award, X } from 'lucide-react';
import { MOTION_TIMINGS } from '../config';
import type { AchievementItem } from '../data/achievements';
import type { ProjectItem } from '../data/projects';
import { GALLERY_IMAGES } from '../utils/galleryImages';

interface AchievementLightboxProps {
  achievement: AchievementItem | null;
  allVisible: readonly AchievementItem[];
  relatedProject: ProjectItem | null;
  onClose: () => void;
  onNavigate: (item: AchievementItem) => void;
  onOpenProject: (project: ProjectItem) => void;
}

/**
 * Shared-element layoutId Lightbox inspecting an achievement artifact in full detail,
 * complete with keyboard Escape/Arrow navigation and direct related case-study linking.
 */
export function AchievementLightbox({
  achievement,
  allVisible,
  relatedProject,
  onClose,
  onNavigate,
  onOpenProject,
}: AchievementLightboxProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());

  const currentIdx = achievement
    ? allVisible.findIndex((item) => item.id === achievement.id)
    : -1;

  useEffect(() => {
    if (!achievement) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight' && allVisible.length > 1 && currentIdx >= 0) {
        onNavigate(allVisible[(currentIdx + 1) % allVisible.length]);
      } else if (e.key === 'ArrowLeft' && allVisible.length > 1 && currentIdx >= 0) {
        onNavigate(
          allVisible[(currentIdx - 1 + allVisible.length) % allVisible.length],
        );
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [achievement, allVisible, currentIdx, onClose, onNavigate]);

  return (
    <AnimatePresence>
      {achievement && (
        <motion.div
          key="achievement-lightbox-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: MOTION_TIMINGS.easeOut }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#06080C]/85 p-4 backdrop-blur-md sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="achievement-lightbox-title"
        >
          <motion.div
            layoutId={
              prefersReducedMotion
                ? undefined
                : `achievement-plate-${achievement.id}`
            }
            transition={MOTION_TIMINGS.springLayout}
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#22D3EE]/35 bg-[#0D1119] shadow-[0_32px_90px_rgba(0,0,0,0.85)]"
          >
            {/* Header Bar */}
            <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-4 sm:px-7">
              <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                <Award className="h-4 w-4 text-[#22D3EE]" aria-hidden="true" />
                <span className="text-[#22D3EE]">{achievement.category}</span>
                <span aria-hidden="true" className="text-slate-600">
                  ·
                </span>
                <span className="text-slate-300">{achievement.venue}</span>
                <span aria-hidden="true" className="text-slate-600">
                  ·
                </span>
                <span className="tabular-nums text-slate-400">{achievement.year}</span>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close achievement exhibition dialog"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-white/10 bg-[#111622] text-slate-300 transition-colors hover:border-[#22D3EE]/60 hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="grid grid-cols-1 overflow-y-auto lg:grid-cols-12">
              {/* Visual Plate */}
              <div className="relative bg-[#080A0F] lg:col-span-7">
                <img
                  src={GALLERY_IMAGES[achievement.imageKey]}
                  alt={achievement.imageAlt}
                  className="h-64 w-full object-cover sm:h-80 lg:h-full lg:min-h-[380px]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D1119]/70 via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-[#0D1119]/50"
                />
              </div>

              {/* Specification & Story */}
              <div className="flex flex-col justify-between space-y-6 p-6 sm:p-7 lg:col-span-5">
                <div className="space-y-4">
                  <p className="font-mono text-xs font-semibold text-[#22D3EE]">
                    {achievement.distinction}
                  </p>

                  <h3
                    id="achievement-lightbox-title"
                    className="font-display text-2xl font-bold leading-tight text-[#F8FAFC]"
                  >
                    {achievement.title}
                  </h3>

                  <p className="text-sm leading-relaxed text-slate-300">
                    {achievement.story}
                  </p>

                  <ul className="space-y-2 border-t border-white/10 pt-4 text-sm text-slate-200">
                    {achievement.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <span
                          aria-hidden="true"
                          className="mt-2 h-1.5 w-1.5 shrink-0 rotate-45 bg-[#22D3EE]"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Footer Controls: Related Project + Prev/Next */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                  {relatedProject ? (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenProject(relatedProject);
                      }}
                      className="inline-flex min-h-[44px] items-center gap-1.5 font-mono text-xs font-medium text-[#22D3EE] transition-colors hover:text-[#67E8F9]"
                    >
                      <span>Open {relatedProject.title}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  ) : (
                    <span />
                  )}

                  {allVisible.length > 1 && currentIdx >= 0 && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          onNavigate(
                            allVisible[
                              (currentIdx - 1 + allVisible.length) % allVisible.length
                            ],
                          )
                        }
                        aria-label="Previous achievement"
                        className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-white/10 bg-[#111622] text-slate-300 transition-colors hover:border-[#22D3EE]/50 hover:text-[#22D3EE]"
                      >
                        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <span className="px-1.5 font-mono text-xs tabular-nums text-slate-400">
                        {String(currentIdx + 1).padStart(2, '0')} /{' '}
                        {String(allVisible.length).padStart(2, '0')}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onNavigate(allVisible[(currentIdx + 1) % allVisible.length])
                        }
                        aria-label="Next achievement"
                        className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-white/10 bg-[#111622] text-slate-300 transition-colors hover:border-[#22D3EE]/50 hover:text-[#22D3EE]"
                      >
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
