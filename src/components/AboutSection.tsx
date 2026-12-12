import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, FileText } from 'lucide-react';
import { MOTION_TIMINGS } from '../config';
import { PROFILE } from '../data/profile';
import { SectionReveal } from './Reveal';

interface AboutSectionProps {
  onOpenCv: () => void;
}

/**
 * Editorial About section displaying biography, portrait with fallback,
 * quantitative academic/engineering highlights, and profile links.
 */
export function AboutSection({ onOpenCv }: AboutSectionProps) {
  const [imgError, setImgError] = useState(false);
  const prefersReducedMotion = Boolean(useReducedMotion());

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="border-t border-white/10 py-24 md:py-32"
    >
      <SectionReveal className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Narrative Bio Column */}
          <div className="space-y-6 lg:col-span-7">
            <div className="space-y-3">
              <p className="font-mono text-xs font-medium tracking-widest text-[#22D3EE]">
                01 · About
              </p>
              <h2
                id="about-heading"
                className="font-display font-bold leading-[1.1] tracking-tight text-[#F8FAFC] text-[clamp(1.75rem,3vw,2.5rem)]"
              >
                {PROFILE.aboutHeadline}
              </h2>
            </div>

            <div className="max-w-[65ch] space-y-4 text-base leading-relaxed text-slate-300">
              {PROFILE.aboutParagraphs.map((paragraph) => (
                <p key={paragraph.slice(0, 24)}>{paragraph}</p>
              ))}
            </div>

            <nav aria-label="Profile links" className="flex flex-wrap items-center gap-4 pt-2">
              <motion.button
                type="button"
                onClick={onOpenCv}
                whileHover={prefersReducedMotion ? undefined : { y: -1 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                transition={{ duration: 0.4, ease: MOTION_TIMINGS.easeOut }}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-white/15 bg-[#11151E]/90 px-4 py-2 text-sm font-medium text-[#E8ECF4] transition-colors hover:border-[#22D3EE]/60 hover:text-[#22D3EE]"
              >
                <FileText className="h-4 w-4 text-[#22D3EE]" aria-hidden="true" />
                <span>Download CV</span>
              </motion.button>

              <a
                href={PROFILE.github}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[44px] items-center gap-1.5 px-3 text-sm font-medium text-slate-300 transition-colors hover:text-[#22D3EE]"
              >
                <span>GitHub</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>

              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[44px] items-center gap-1.5 px-3 text-sm font-medium text-slate-300 transition-colors hover:text-[#22D3EE]"
              >
                <span>LinkedIn</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </nav>
          </div>

          {/* Portrait Column */}
          <div className="lg:col-span-5">
            <figure className="mx-auto max-w-[340px]">
              <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#11151E]">
                {!imgError ? (
                  <img
                    src={PROFILE.portrait}
                    alt={`${PROFILE.name}, Computer Science student specializing in systems and graphics`}
                    width={400}
                    height={440}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="aspect-[400/440] w-full object-cover object-top"
                  />
                ) : (
                  <div className="flex aspect-[400/440] w-full flex-col items-center justify-center bg-[#11151E] p-6 text-center">
                    <span className="font-display text-xl font-bold text-[#F8FAFC]">
                      {PROFILE.name}
                    </span>
                    <span className="mt-2 font-mono text-xs text-[#22D3EE]">
                      {PROFILE.university}
                    </span>
                  </div>
                )}
              </div>
              <figcaption className="mt-3 flex items-center justify-between font-mono text-xs text-slate-400">
                <span>{PROFILE.name}</span>
                <span className="text-[#22D3EE]">{PROFILE.location}</span>
              </figcaption>
            </figure>
          </div>
        </div>

        {/* Highlight Metrics Row */}
        <dl className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PROFILE.highlights.map((metric) => (
            <div
              key={metric.id}
              className="rounded-xl border border-white/10 bg-[#11151E]/85 p-5"
            >
              <dt className="font-mono text-xs text-slate-400">{metric.label}</dt>
              <dd className="mt-2 font-display text-2xl font-bold tracking-tight text-[#F8FAFC] tabular-nums">
                {metric.value}
              </dd>
              <p className="mt-1 text-xs text-slate-400">{metric.detail}</p>
            </div>
          ))}
        </dl>
      </SectionReveal>
    </section>
  );
}
