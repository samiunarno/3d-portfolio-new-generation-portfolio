import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ArrowDown, ArrowRight, FileText } from 'lucide-react';
import { MOTION_TIMINGS } from '../config';
import { PROFILE } from '../data/profile';

interface HeroSectionProps {
  onOpenCv: () => void;
}

/**
 * Opening Hero section featuring staggered Motion headline typography,
 * scroll-linked parallax depth, fluid clamp() sizing, and primary portfolio / CV actions
 * framed alongside the R3F morphing particle field and gyroscopic sculpture.
 */
export function HeroSection({ onOpenCv }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = Boolean(useReducedMotion());

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const parallaxY = useTransform(scrollYProgress, [0, 1], [0, -56]);
  const parallaxOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.35]);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: prefersReducedMotion ? 0 : MOTION_TIMINGS.headlineStagger,
        delayChildren: prefersReducedMotion ? 0 : MOTION_TIMINGS.headlineDelay,
      },
    },
  };

  const lineVariants = {
    hidden: {
      opacity: 0,
      y: prefersReducedMotion ? 0 : 24,
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: prefersReducedMotion ? 0.4 : 0.65,
        ease: MOTION_TIMINGS.easeOut,
      },
    },
  };

  const handleScrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
  };

  return (
    <section
      ref={sectionRef}
      id="hero"
      aria-labelledby="hero-heading"
      className="relative flex min-h-[calc(100vh-4.25rem)] flex-col justify-between py-16 md:py-24"
    >
      <motion.div
        style={prefersReducedMotion ? undefined : { y: parallaxY, opacity: parallaxOpacity }}
        className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-4 sm:px-6 lg:px-8"
      >
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="max-w-3xl space-y-7"
        >
          {/* Unboxed metadata eyebrow */}
          <motion.p
            variants={lineVariants}
            className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs tracking-wide text-slate-300 sm:text-sm"
          >
            <span className="text-[#22D3EE]">{PROFILE.name}</span>
            <span aria-hidden="true" className="text-slate-500">
              ·
            </span>
            <span>{PROFILE.university}</span>
            <span aria-hidden="true" className="text-slate-500">
              ·
            </span>
            <span className="text-slate-400">{PROFILE.location}</span>
          </motion.p>

          {/* Fluid staggered headline */}
          <h1
            id="hero-heading"
            className="font-display font-bold leading-[1.04] tracking-tight text-[#F8FAFC] text-[clamp(2.35rem,5.4vw,4.35rem)]"
          >
            {PROFILE.heroHeadlineLines.map((line, index) => (
              <span key={line} className="block overflow-hidden">
                <motion.span variants={lineVariants} className="block">
                  {index === PROFILE.heroHeadlineLines.length - 1 ? (
                    <>
                      for <span className="text-[#22D3EE]">deterministic scale.</span>
                    </>
                  ) : (
                    line
                  )}
                </motion.span>
              </span>
            ))}
          </h1>

          {/* Lead summary */}
          <motion.p
            variants={lineVariants}
            className="max-w-2xl text-[clamp(1rem,1.25vw,1.1875rem)] leading-relaxed text-slate-300"
          >
            {PROFILE.heroPitch}
          </motion.p>

          {/* Action Row (>= 44px touch targets) */}
          <motion.div
            variants={lineVariants}
            className="flex flex-wrap items-center gap-4 pt-2"
          >
            <motion.a
              href="#projects"
              onClick={(e) => {
                e.preventDefault();
                handleScrollTo('projects');
              }}
              whileHover={prefersReducedMotion ? undefined : { y: -2, scale: 1.015 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
              transition={MOTION_TIMINGS.springInteractive}
              className="group inline-flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-[#22D3EE] px-6 py-3 text-sm font-semibold text-[#0B0D12] transition-colors hover:bg-[#67E8F9]"
            >
              <span>View Projects</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </motion.a>

            <motion.button
              type="button"
              onClick={onOpenCv}
              whileHover={prefersReducedMotion ? undefined : { y: -2, scale: 1.015 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
              transition={MOTION_TIMINGS.springInteractive}
              className="inline-flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-white/15 bg-[#11151E]/90 px-5 py-3 text-sm font-semibold text-[#E8ECF4] transition-colors hover:border-[#22D3EE]/60 hover:text-white"
            >
              <FileText className="h-4 w-4 text-[#22D3EE]" aria-hidden="true" />
              <span>Resume / CV</span>
            </motion.button>
          </motion.div>
        </motion.div>
      </motion.div>

      {/* Bottom section cue */}
      <div className="mx-auto mt-12 w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <a
          href="#about"
          onClick={(e) => {
            e.preventDefault();
            handleScrollTo('about');
          }}
          className="inline-flex min-h-[44px] items-center gap-2 font-mono text-xs text-slate-400 transition-colors hover:text-[#22D3EE]"
        >
          <ArrowDown className="h-3.5 w-3.5 text-[#22D3EE]" aria-hidden="true" />
          <span>{PROFILE.availability}</span>
        </a>
      </div>
    </section>
  );
}
