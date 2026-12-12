import { useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Download, Printer, X } from 'lucide-react';
import { MOTION_TIMINGS } from '../config';
import { EXPERIENCE_ITEMS } from '../data/experience';
import { PROFILE } from '../data/profile';
import { PROJECTS } from '../data/projects';
import { SKILL_CATEGORIES, SKILLS } from '../data/skills';
import { triggerResumeDownload } from '../utils/cvExport';

interface CvModalProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Accessible Curriculum Vitae preview and export dialog populated from
 * the single source-of-truth data modules, with printable sheet support.
 */
export function CvModal({ open, onClose }: CvModalProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const skillGroups = SKILL_CATEGORIES.filter((c) => c !== 'All').map((category) => ({
    category,
    items: SKILLS.filter((skill) => skill.category === category),
  }));

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="cv-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4, ease: MOTION_TIMINGS.easeOut }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="cv-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#06080C]/85 p-4 sm:p-6"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: prefersReducedMotion ? 1 : 0.96, y: prefersReducedMotion ? 0 : 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: prefersReducedMotion ? 1 : 0.97, y: prefersReducedMotion ? 0 : 10 }}
            transition={
              prefersReducedMotion
                ? { duration: 0.4, ease: MOTION_TIMINGS.easeOut }
                : MOTION_TIMINGS.springLayout
            }
            className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-white/15 bg-[#11151E] text-[#E8ECF4] shadow-2xl"
          >
            {/* Toolbar */}
            <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#11151E]/95 px-6 py-4">
              <h2 id="cv-modal-title" className="font-display text-base font-bold text-[#F8FAFC]">
                Curriculum Vitae · {PROFILE.name}
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                <motion.button
                  type="button"
                  onClick={() => triggerResumeDownload()}
                  whileHover={prefersReducedMotion ? undefined : { y: -1 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                  transition={{ duration: 0.4, ease: MOTION_TIMINGS.easeOut }}
                  className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-lg bg-[#22D3EE] px-4 py-2 text-xs font-semibold text-[#0B0D12] transition-colors hover:bg-[#67E8F9]"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>Download (.txt)</span>
                </motion.button>
                <motion.button
                  type="button"
                  onClick={() => window.print()}
                  whileHover={prefersReducedMotion ? undefined : { y: -1 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                  transition={{ duration: 0.4, ease: MOTION_TIMINGS.easeOut }}
                  className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-lg border border-white/15 bg-[#0B0D12] px-4 py-2 text-xs font-semibold text-[#E8ECF4] transition-colors hover:border-[#22D3EE]/60 hover:text-white"
                >
                  <Printer className="h-4 w-4 text-[#22D3EE]" aria-hidden="true" />
                  <span>Print / Save PDF</span>
                </motion.button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close CV preview"
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-white/15 text-slate-300 transition-colors hover:border-[#22D3EE]/60 hover:text-white"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Printable Sheet */}
            <div id="cv-printable-sheet" className="space-y-6 p-6 text-sm sm:p-8">
              <div className="border-b border-white/10 pb-5">
                <h3 className="font-display text-2xl font-bold text-[#F8FAFC]">{PROFILE.name}</h3>
                <p className="mt-1 font-mono text-xs text-slate-400">
                  {PROFILE.university} · {PROFILE.email} · {PROFILE.github.replace('https://', '')}
                </p>
                <p className="mt-3 leading-relaxed text-slate-300">{PROFILE.heroPitch}</p>
              </div>

              <div className="space-y-4">
                <h4 className="font-mono text-xs font-semibold tracking-wider text-[#22D3EE] uppercase">
                  Experience &amp; Education
                </h4>
                {EXPERIENCE_ITEMS.map((item) => (
                  <div key={item.id} className="space-y-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="font-display font-semibold text-[#F8FAFC]">
                        {item.title} — {item.organization}
                      </span>
                      <span className="font-mono text-xs tabular-nums text-slate-400">
                        {item.period}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-slate-300">
                      {item.highlights[0]}
                    </p>
                  </div>
                ))}
              </div>

              <div className="space-y-3 border-t border-white/10 pt-5">
                <h4 className="font-mono text-xs font-semibold tracking-wider text-[#22D3EE] uppercase">
                  Selected Engineering Projects
                </h4>
                {PROJECTS.slice(0, 4).map((p) => (
                  <div key={p.id} className="space-y-0.5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="font-display font-semibold text-[#F8FAFC]">
                        {p.title} ({p.stack.slice(0, 3).join(', ')})
                      </span>
                      <span className="font-mono text-xs tabular-nums text-[#22D3EE]">
                        {p.resultMetric}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-slate-300">{p.summary}</p>
                  </div>
                ))}
              </div>

              <div className="space-y-2 border-t border-white/10 pt-5">
                <h4 className="font-mono text-xs font-semibold tracking-wider text-[#22D3EE] uppercase">
                  Technical Skills
                </h4>
                <div className="space-y-1.5 text-xs text-slate-300">
                  {skillGroups.map((group) => (
                    <p key={group.category}>
                      <span className="font-semibold text-[#F8FAFC]">{group.category}:</span>{' '}
                      {group.items.map((item) => item.name).join(', ')}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
