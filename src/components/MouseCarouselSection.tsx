import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { MOTION_TIMINGS } from '../config';
import { MOUSE_CAROUSEL_ITEMS } from '../data/mouseCarousel';
import { MOUSE_CAROUSEL_IMAGES } from '../utils/mouseCarouselImages';
import { computeCarouselSlotTransform } from '../utils/portfolioLogic';
import { SectionReveal } from './Reveal';

/**
 * Computes shortest signed cyclic step delta from `fromCursor` to target `toIndex`
 * so clicking any card or index rail takes the shortest smooth 3D rotation path.
 */
function shortestTargetCursor(fromCursor: number, toIndex: number, total: number): number {
  const currentMod = ((Math.round(fromCursor) % total) + total) % total;
  let diff = toIndex - currentMod;
  if (diff > total / 2) diff -= total;
  if (diff < -total / 2) diff += total;
  return Math.round(fromCursor) + diff;
}

/**
 * Interactive 3D Mouse-Driven Spatial Arc Carousel ("07 · Spatial Deck"):
 * supports pointer parallax steering, custom magnetic cursor reticle,
 * click-and-drag kinetic rotation, side-card click focus, and scrub rail.
 */
export function MouseCarouselSection() {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const stageRef = useRef<HTMLDivElement | null>(null);

  const [virtualCursor, setVirtualCursor] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [cardWidth, setCardWidth] = useState(340);

  const dragStateRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startCursor: number;
    maxTravel: number;
  }>({
    active: false,
    pointerId: -1,
    startX: 0,
    startCursor: 0,
    maxTravel: 0,
  });

  const [pointer, setPointer] = useState<{
    inside: boolean;
    x: number;
    y: number;
    nx: number;
    ny: number;
    isFine: boolean;
  }>({
    inside: false,
    x: 0,
    y: 0,
    nx: 0,
    ny: 0,
    isFine: true,
  });

  const total = MOUSE_CAROUSEL_ITEMS.length;
  const activeIndex = ((Math.round(virtualCursor) % total) + total) % total;
  const activeItem = MOUSE_CAROUSEL_ITEMS[activeIndex] ?? MOUSE_CAROUSEL_ITEMS[0];

  useEffect(() => {
    const updateSizing = () => {
      setCardWidth(window.innerWidth < 640 ? 236 : window.innerWidth < 1024 ? 300 : 350);
    };
    updateSizing();
    window.addEventListener('resize', updateSizing, { passive: true });
    return () => window.removeEventListener('resize', updateSizing);
  }, []);

  const spacingPx = cardWidth < 260 ? 190 : cardWidth < 320 ? 245 : 290;

  const stepBy = (delta: number) => {
    setVirtualCursor((prev) => Math.round(prev) + delta);
  };

  const jumpToIndex = (targetIdx: number) => {
    setVirtualCursor((prev) => shortestTargetCursor(prev, targetIdx, total));
  };

  const handleStagePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    // Ignore pointer capture if user clicked an interactive control inside the stage
    if ((e.target as HTMLElement).closest('button[data-nav-control="true"]')) return;

    dragStateRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startCursor: virtualCursor,
      maxTravel: 0,
    };
    setDragging(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events without pointer capture support
    }
  };

  const handleStagePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const nx = rect.width > 0 ? (x / rect.width - 0.5) : 0;
    const ny = rect.height > 0 ? (y / rect.height - 0.5) : 0;

    setPointer({
      inside: true,
      x,
      y,
      nx: Math.max(-0.5, Math.min(0.5, nx)),
      ny: Math.max(-0.5, Math.min(0.5, ny)),
      isFine: e.pointerType !== 'touch',
    });

    if (!dragStateRef.current.active) return;
    const deltaX = e.clientX - dragStateRef.current.startX;
    dragStateRef.current.maxTravel = Math.max(
      dragStateRef.current.maxTravel,
      Math.abs(deltaX),
    );
    const dragDivisor = cardWidth < 260 ? 165 : 230;
    setVirtualCursor(dragStateRef.current.startCursor - deltaX / dragDivisor);
  };

  const finishDrag = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.active) return;
    dragStateRef.current.active = false;
    setDragging(false);
    try {
      if (e.currentTarget.hasPointerCapture(dragStateRef.current.pointerId)) {
        e.currentTarget.releasePointerCapture(dragStateRef.current.pointerId);
      }
    } catch {
      // Ignore synthetic events
    }
    setVirtualCursor((prev) => Math.round(prev));
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      stepBy(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      stepBy(-1);
    }
  };

  const stageTiltY =
    !prefersReducedMotion && pointer.inside && pointer.isFine ? pointer.nx * 7 : 0;
  const stageTiltX =
    !prefersReducedMotion && pointer.inside && pointer.isFine ? -pointer.ny * 4.5 : 0;

  return (
    <section
      id="spatial-deck"
      aria-labelledby="spatial-deck-heading"
      className="scroll-mt-20 border-t border-white/10 py-20 md:py-24"
    >
      <SectionReveal className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Section Header + Telemetry Coordinates */}
        <div className="mb-8 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-xl space-y-3">
            <p className="font-mono text-xs font-medium tracking-widest text-[#22D3EE]">
              07 · Spatial Deck
            </p>
            <h2
              id="spatial-deck-heading"
              className="font-display font-bold leading-[1.1] tracking-tight text-[#F8FAFC] text-[clamp(1.75rem,3vw,2.5rem)]"
            >
              Mouse-Driven 3D Artifact Carousel
            </h2>
            <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
              Move your cursor across the stage for live depth parallax, drag anywhere to spin the arc, or click any angled plate to bring it forward.
            </p>
          </div>

          <div className="flex items-center gap-3 font-mono text-xs tabular-nums">
            <span className="text-[#22D3EE]" data-testid="mouse-carousel-counter">
              {String(activeIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
            </span>
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            <span className="text-slate-300">{activeItem.discipline}</span>
          </div>
        </div>

        {/* Interactive 3D Mouse Stage */}
        <div
          ref={stageRef}
          role="region"
          aria-roledescription="carousel"
          aria-label="Interactive 3D mouse-driven artifact carousel"
          tabIndex={0}
          data-testid="mouse-carousel-stage"
          onKeyDown={handleKeyDown}
          onPointerDown={handleStagePointerDown}
          onPointerMove={handleStagePointerMove}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          onPointerLeave={() => {
            setPointer((prev) => ({ ...prev, inside: false, nx: 0, ny: 0 }));
            if (dragStateRef.current.active) {
              dragStateRef.current.active = false;
              setDragging(false);
              setVirtualCursor((prev) => Math.round(prev));
            }
          }}
          className={`relative flex h-[400px] w-full items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-[#080A0F]/80 select-none focus:outline-none focus-visible:border-[#22D3EE] sm:h-[450px] ${
            dragging ? 'cursor-grabbing' : pointer.isFine ? 'md:cursor-none' : 'cursor-grab'
          }`}
          style={{ perspective: 1400, touchAction: 'pan-y' }}
        >
          {/* Ambient Backlight Glow Tracking Active Pointer X */}
          <div
            aria-hidden="true"
            style={{
              background: pointer.inside
                ? `radial-gradient(520px circle at ${pointer.x}px ${pointer.y}px, rgba(34,211,238,0.13), transparent 70%)`
                : 'radial-gradient(460px circle at 50% 50%, rgba(34,211,238,0.08), transparent 70%)',
            }}
            className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          />

          {/* 3D Perspective Arc Group Steered by Mouse */}
          <motion.div
            animate={{
              rotateY: stageTiltY,
              rotateX: stageTiltX,
            }}
            transition={
              dragging
                ? { duration: 0.08, ease: 'linear' }
                : { type: 'spring', stiffness: 180, damping: 24 }
            }
            style={{ transformStyle: 'preserve-3d' }}
            className="relative flex h-full w-full items-center justify-center"
          >
            {MOUSE_CAROUSEL_ITEMS.map((item, idx) => {
              const slot = computeCarouselSlotTransform(idx, virtualCursor, total, spacingPx);
              const isCenter = Math.abs(slot.wrappedOffset) < 0.25;
              const isVisible = slot.opacity > 0.02;

              return (
                <motion.article
                  key={item.id}
                  data-testid={`mouse-carousel-card-${item.id}`}
                  data-active={isCenter ? 'true' : 'false'}
                  aria-hidden={!isVisible}
                  onClick={() => {
                    if (dragStateRef.current.maxTravel > 6) return;
                    if (!isCenter) jumpToIndex(idx);
                  }}
                  animate={{
                    x: slot.translateX,
                    z: prefersReducedMotion ? 0 : slot.translateZ,
                    rotateY: prefersReducedMotion ? 0 : slot.rotateY,
                    scale: prefersReducedMotion ? (isCenter ? 1 : 0.9) : slot.scale,
                    opacity: prefersReducedMotion ? (isCenter ? 1 : 0) : slot.opacity,
                  }}
                  transition={
                    dragging
                      ? { duration: 0 }
                      : MOTION_TIMINGS.springLayout
                  }
                  style={{
                    zIndex: slot.zIndex,
                    width: cardWidth,
                    transformStyle: 'preserve-3d',
                    pointerEvents: isVisible ? 'auto' : 'none',
                  }}
                  className={`absolute h-[320px] overflow-hidden rounded-2xl border bg-[#0D1119] transition-colors sm:h-[365px] ${
                    isCenter
                      ? 'border-[#22D3EE]/55 shadow-[0_24px_60px_rgba(0,0,0,0.65)]'
                      : 'border-white/10 hover:border-[#22D3EE]/35'
                  }`}
                >
                  <img
                    src={MOUSE_CAROUSEL_IMAGES[item.imageKey]}
                    alt={item.imageAlt}
                    draggable={false}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />

                  {/* Obsidian Contrast Scrim */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#07090E] from-20% via-[#0B0D12]/75 via-58% to-[#0B0D12]/15"
                  />

                  {/* Specular Cyan Sheen on Center Active Card */}
                  {isCenter && pointer.inside && !prefersReducedMotion && (
                    <div
                      aria-hidden="true"
                      style={{
                        background: `radial-gradient(240px circle at ${Math.max(
                          0,
                          Math.min(cardWidth, cardWidth * (0.5 + pointer.nx)),
                        )}px ${Math.max(
                          0,
                          Math.min(380, 380 * (0.5 + pointer.ny)),
                        )}px, rgba(34,211,238,0.2), transparent 72%)`,
                      }}
                      className="pointer-events-none absolute inset-0"
                    />
                  )}

                  {/* Unboxed Artifact Caption */}
                  <div
                    className={`absolute inset-x-0 bottom-0 z-10 flex flex-col gap-1.5 p-5 transition-opacity duration-200 sm:p-6 ${
                      isCenter ? 'opacity-100' : 'opacity-0 sm:opacity-100'
                    }`}
                  >
                    <div className="flex items-center gap-2 font-mono text-[11px] tabular-nums">
                      <span className="text-[#22D3EE]">{item.indexLabel}</span>
                      <span aria-hidden="true" className="text-slate-500">
                        ·
                      </span>
                      <span className="truncate text-slate-300">{item.discipline}</span>
                      <span aria-hidden="true" className="text-slate-500">
                        ·
                      </span>
                      <span className="text-slate-400">{item.year}</span>
                    </div>

                    <h3 className="font-display text-lg font-bold leading-snug text-[#F8FAFC] sm:text-xl">
                      {item.title}
                    </h3>
                    <p className="line-clamp-2 text-xs leading-relaxed text-slate-300">
                      {item.summary}
                    </p>
                  </div>
                </motion.article>
              );
            })}
          </motion.div>

          {/* Custom Magnetic Cursor Reticle (Desktop Fine Pointer) */}
          {!prefersReducedMotion && pointer.inside && pointer.isFine && (
            <motion.div
              aria-hidden="true"
              animate={{
                x: pointer.x,
                y: pointer.y,
                scale: dragging ? 0.78 : 1,
              }}
              transition={{
                type: 'spring',
                stiffness: 480,
                damping: 32,
                mass: 0.4,
              }}
              style={{ left: -24, top: -24 }}
              className="pointer-events-none absolute z-50 hidden h-12 w-12 items-center justify-center rounded-full border border-[#22D3EE]/80 bg-[#22D3EE]/10 md:flex"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#22D3EE]" />
            </motion.div>
          )}
        </div>

        {/* Interactive Scrub Rail & Keyboard-Accessible Step Controls */}
        <div className="mt-6 flex flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="flex items-center gap-2">
            <button
              type="button"
              data-nav-control="true"
              onClick={() => stepBy(-1)}
              aria-label="Previous carousel artifact"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-white/10 bg-[#11151E] text-slate-200 transition-colors hover:border-[#22D3EE]/60 hover:text-[#22D3EE]"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              data-nav-control="true"
              onClick={() => stepBy(1)}
              aria-label="Next carousel artifact"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-white/10 bg-[#11151E] text-slate-200 transition-colors hover:border-[#22D3EE]/60 hover:text-[#22D3EE]"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <span className="ml-2 font-mono text-xs text-slate-400">
              Drag stage, hover-steer, or click side plates
            </span>
          </div>

          {/* 7-Notch Magnetic Scrubbing Track */}
          <div
            role="tablist"
            aria-label="Select carousel artifact"
            className="flex items-center gap-1.5"
          >
            {MOUSE_CAROUSEL_ITEMS.map((item, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-label={`Focus ${item.title}`}
                  data-nav-control="true"
                  onClick={() => jumpToIndex(idx)}
                  onMouseEnter={() => {
                    if (!dragging && pointer.isFine) {
                      jumpToIndex(idx);
                    }
                  }}
                  className="group inline-flex min-h-[44px] min-w-[24px] items-center justify-center px-1"
                >
                  <span
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      isSelected
                        ? 'w-7 bg-[#22D3EE]'
                        : 'w-2.5 bg-white/20 group-hover:w-4 group-hover:bg-[#22D3EE]/65'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>
      </SectionReveal>
    </section>
  );
}
