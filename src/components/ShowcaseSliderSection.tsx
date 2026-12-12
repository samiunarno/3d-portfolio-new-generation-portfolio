import { useMemo } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  SHOWCASE_SLIDES,
  SHOWCASE_VERTICAL_LANES,
  type ShowcaseSlideItem,
} from '../data/showcaseSlides';
import { partitionSlidesIntoColumns } from '../utils/portfolioLogic';
import { SHOWCASE_IMAGES } from '../utils/showcaseImages';
import { SectionReveal } from './Reveal';

interface HorizontalRowConfig {
  id: string;
  direction: 'left' | 'right';
  durationSec: number;
}

const ROW_CONFIGS: readonly HorizontalRowConfig[] = [
  { id: 'row-left-1', direction: 'left', durationSec: 46 },
  { id: 'row-right-2', direction: 'right', durationSec: 52 },
  { id: 'row-left-3', direction: 'left', durationSec: 42 },
];

function ImageOnlyPlate({
  slide,
  duplicate = false,
}: {
  slide: ShowcaseSlideItem;
  duplicate?: boolean;
}) {
  return (
    <div
      data-testid={duplicate ? undefined : `showcase-slide-${slide.id}`}
      aria-hidden={duplicate}
      className="pointer-events-none aspect-[16/10] w-[220px] shrink-0 overflow-hidden rounded-xl border border-white/10 bg-[#0D1119] select-none sm:w-[300px] lg:w-[360px]"
    >
      <img
        src={SHOWCASE_IMAGES[slide.imageKey]}
        alt={duplicate ? '' : slide.imageAlt}
        referrerPolicy="no-referrer"
        className="h-full w-full object-cover"
      />
    </div>
  );
}

/**
 * Full-bleed edge-to-edge 3-row automatic horizontal image slider ("just image horizontally"):
 * spans the full viewport width with no enclosing container box.
 */
export function ShowcaseSliderSection() {
  const prefersReducedMotion = Boolean(useReducedMotion());

  const rows = useMemo(
    () => partitionSlidesIntoColumns(SHOWCASE_SLIDES, SHOWCASE_VERTICAL_LANES),
    [],
  );

  return (
    <section
      id="showcase"
      aria-labelledby="showcase-heading"
      className="scroll-mt-20 border-t border-white/10 py-24 md:py-32"
    >
      {/* Aligned Section Header */}
      <SectionReveal className="mx-auto mb-10 max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="space-y-3">
          <p className="font-mono text-xs font-medium tracking-widest text-[#22D3EE]">
            06 · Visual Reel
          </p>
          <h2
            id="showcase-heading"
            className="font-display font-bold leading-[1.1] tracking-tight text-[#F8FAFC] text-[clamp(1.75rem,3vw,2.5rem)]"
          >
            Exhibition Image Stream
          </h2>
        </div>
      </SectionReveal>

      {/* Full-Frame Edge-to-Edge 3-Row Auto-Sliding Pure-Image Stream */}
      <div
        aria-label="Automatic 3-row full-width horizontal image showcase slider"
        data-testid="horizontal-slider-stage"
        className="relative w-full overflow-hidden"
      >
        <div className="flex flex-col gap-3.5 sm:gap-4 lg:gap-5">
          {rows.map((rowItems, rowIdx) => {
            const cfg = ROW_CONFIGS[rowIdx] ?? ROW_CONFIGS[0];
            const isRight = cfg.direction === 'right';
            // Double each half-track so every seamless -50% loop comfortably exceeds ultrawide viewports
            const halfTrackItems = [...rowItems, ...rowItems];

            return (
              <div
                key={cfg.id}
                data-testid={`horizontal-row-${rowIdx + 1}`}
                data-direction={cfg.direction}
                className="w-full overflow-hidden"
              >
                {prefersReducedMotion ? (
                  <div className="grid grid-cols-2 gap-3 px-4 sm:grid-cols-4 sm:gap-4 sm:px-6">
                    {rowItems.map((slide) => (
                      <div
                        key={slide.id}
                        data-testid={`showcase-slide-${slide.id}`}
                        className="aspect-[16/10] w-full overflow-hidden rounded-xl border border-white/10 bg-[#0D1119]"
                      >
                        <img
                          src={SHOWCASE_IMAGES[slide.imageKey]}
                          alt={slide.imageAlt}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      </div>
                    ))}
                  </div>
                ) : (
                  <motion.div
                    animate={{
                      x: isRight ? ['-50%', '0%'] : ['0%', '-50%'],
                    }}
                    transition={{
                      duration: cfg.durationSec,
                      ease: 'linear',
                      repeat: Infinity,
                    }}
                    className="flex w-max flex-row will-change-transform"
                  >
                    {/* Half Track 1 */}
                    <div className="flex shrink-0 flex-row gap-3.5 pr-3.5 sm:gap-4 sm:pr-4 lg:gap-5 lg:pr-5">
                      {halfTrackItems.map((slide, i) => (
                        <ImageOnlyPlate
                          key={`${slide.id}-a-${i}`}
                          slide={slide}
                          duplicate={i >= rowItems.length}
                        />
                      ))}
                    </div>
                    {/* Half Track 2 */}
                    <div className="flex shrink-0 flex-row gap-3.5 pr-3.5 sm:gap-4 sm:pr-4 lg:gap-5 lg:pr-5">
                      {halfTrackItems.map((slide, i) => (
                        <ImageOnlyPlate
                          key={`${slide.id}-b-${i}`}
                          slide={slide}
                          duplicate
                        />
                      ))}
                    </div>
                  </motion.div>
                )}
              </div>
            );
          })}
        </div>

        {/* Subtle Viewport-Edge Fade */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-20 w-8 bg-gradient-to-r from-[#0B0D12] to-transparent sm:w-16"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-20 w-8 bg-gradient-to-l from-[#0B0D12] to-transparent sm:w-16"
        />
      </div>
    </section>
  );
}
