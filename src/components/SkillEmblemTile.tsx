import { useRef, useState, type PointerEvent } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { MOTION_TIMINGS } from '../config';
import type { SkillItem } from '../data/skills';
import { computeCardTilt, snapSpinToFullTurn } from '../utils/portfolioLogic';
import { SkillIcon } from './SkillIcon';

interface SkillEmblemTileProps {
  skill: SkillItem;
  index: number;
}

/**
 * Minimal architectural 3D skill emblem containing strictly Logo + Name.
 * Features pointer-tracked 3D card tilt, dual-plane 3D tilted gyroscopic orbit arcs,
 * and interactive 360-degree dual-sided medallion rotation on hover, click, or horizontal drag.
 */
export function SkillEmblemTile({ skill, index }: SkillEmblemTileProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [spinDeg, setSpinDeg] = useState<number>(0);
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [tilt, setTilt] = useState<{
    rotateX: number;
    rotateY: number;
    spotlightX: number;
    spotlightY: number;
  }>({
    rotateX: 0,
    rotateY: 0,
    spotlightX: 90,
    spotlightY: 72,
  });

  const dragStartRef = useRef<{ x: number; startSpin: number; moved: boolean } | null>(
    null,
  );

  const handlePointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    if (prefersReducedMotion) return;
    dragStartRef.current = { x: e.clientX, startSpin: spinDeg, moved: false };
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!prefersReducedMotion) {
      setTilt(computeCardTilt(e.clientX, e.clientY, rect, 8));
    }

    const drag = dragStartRef.current;
    if (drag && isDragging && !prefersReducedMotion) {
      const dx = e.clientX - drag.x;
      if (Math.abs(dx) > 4) drag.moved = true;
      setSpinDeg(drag.startSpin + dx * 2.2);
    }
  };

  const handlePointerUp = (e: PointerEvent<HTMLButtonElement>) => {
    if (dragStartRef.current && isDragging) {
      setIsDragging(false);
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
      if (dragStartRef.current.moved) {
        setSpinDeg((prev) => snapSpinToFullTurn(prev));
      }
    }
  };

  const handleClick = () => {
    if (prefersReducedMotion) return;
    if (dragStartRef.current?.moved) {
      dragStartRef.current = null;
      return;
    }
    dragStartRef.current = null;
    setSpinDeg((prev) => prev + 360);
  };

  const staggerOffsetClass =
    index % 2 === 1 ? 'lg:translate-y-2.5' : 'lg:-translate-y-1';

  return (
    <motion.div
      layout={!prefersReducedMotion}
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.94 }}
      transition={{ duration: 0.4, ease: MOTION_TIMINGS.easeOut }}
      className={`w-[calc(50%-0.5rem)] sm:w-[184px] ${staggerOffsetClass}`}
      style={{ perspective: 900 }}
    >
      <motion.button
        type="button"
        data-testid={`skill-tile-${skill.id}`}
        aria-label={`${skill.name} — click or drag to rotate 360 degrees`}
        onPointerEnter={() => {
          setIsHovered(true);
          if (!prefersReducedMotion && !isDragging) {
            setSpinDeg((prev) => prev + 360);
          }
        }}
        onPointerLeave={() => {
          setIsHovered(false);
          setIsDragging(false);
          dragStartRef.current = null;
          setTilt((prev) => ({ ...prev, rotateX: 0, rotateY: 0 }));
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onClick={handleClick}
        animate={
          prefersReducedMotion
            ? undefined
            : {
                rotateX: tilt.rotateX,
                rotateY: tilt.rotateY,
              }
        }
        whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
        transition={MOTION_TIMINGS.springInteractive}
        style={{ transformStyle: 'preserve-3d' }}
        className={`group relative flex h-[144px] w-full flex-col items-center justify-center gap-3.5 overflow-hidden rounded-2xl border px-3 py-4 text-center transition-colors sm:h-[154px] ${
          isHovered
            ? 'border-[#22D3EE]/55 bg-[#101622]/95'
            : 'border-white/10 bg-[#0D1119]/85 hover:border-[#22D3EE]/40'
        } ${isDragging ? 'cursor-grabbing' : 'cursor-pointer'}`}
      >
        {/* Radial Cyan Pointer Spotlight */}
        <div
          aria-hidden="true"
          style={{
            background: `radial-gradient(140px circle at ${tilt.spotlightX}px ${tilt.spotlightY}px, rgba(34,211,238,0.16), transparent 72%)`,
          }}
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        />

        {/* 3D Gyroscopic Emblem Assembly (360-degree dual-sided medallion + tilted orbital halos) */}
        <div
          aria-hidden="true"
          style={{ perspective: 720, transformStyle: 'preserve-3d' }}
          className="relative flex h-16 w-16 items-center justify-center"
        >
          {/* Plane 1: Tilted 3D Gyroscopic Ring with Visible Cyan Orbiting Arc & Pinpoint */}
          {!prefersReducedMotion && (
            <div
              style={{
                transform: 'rotateX(66deg) rotateY(18deg)',
                transformStyle: 'preserve-3d',
              }}
              className="pointer-events-none absolute inset-0 flex items-center justify-center"
            >
              <motion.span
                animate={{ rotate: 360 }}
                transition={{
                  duration: isHovered ? 2.8 : 11,
                  repeat: Infinity,
                  ease: 'linear',
                }}
                className={`relative block h-16 w-16 rounded-full border-t border-r transition-colors ${
                  isHovered
                    ? 'border-t-[#22D3EE] border-r-[#22D3EE]/50 border-b-[#22D3EE]/15 border-l-transparent'
                    : 'border-t-[#22D3EE]/55 border-r-[#22D3EE]/25 border-b-white/5 border-l-transparent'
                }`}
              >
                <span className="absolute -top-0.5 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-[#22D3EE]" />
              </motion.span>
            </div>
          )}

          {/* Plane 2: Counter-tilted Inner 3D Meridian Arc */}
          {!prefersReducedMotion && (
            <div
              style={{
                transform: 'rotateX(68deg) rotateY(-24deg)',
                transformStyle: 'preserve-3d',
              }}
              className="pointer-events-none absolute inset-0 flex items-center justify-center"
            >
              <motion.span
                animate={{ rotate: -360 }}
                transition={{
                  duration: isHovered ? 4 : 16,
                  repeat: Infinity,
                  ease: 'linear',
                }}
                className="block h-14 w-14 rounded-full border border-dashed border-white/20"
              />
            </div>
          )}

          {/* 360-degree Double-Faced 3D Medallion Core */}
          <motion.div
            animate={{ rotateY: spinDeg }}
            transition={{ duration: isDragging ? 0 : 0.72, ease: MOTION_TIMINGS.easeOut }}
            style={{ transformStyle: 'preserve-3d' }}
            className="relative h-12 w-12"
          >
            {/* Front Face */}
            <div
              style={{
                backfaceVisibility: 'hidden',
                transform: 'translateZ(3px)',
              }}
              className={`absolute inset-0 flex items-center justify-center rounded-xl border bg-[#0B0D12] text-[#22D3EE] transition-colors ${
                isHovered
                  ? 'border-[#22D3EE]/70 shadow-[0_0_24px_rgba(34,211,238,0.28)]'
                  : 'border-white/15'
              }`}
            >
              <SkillIcon skillId={skill.id} className="h-6 w-6" />
            </div>

            {/* Reverse 180-degree Prism Face (visible mid-360° spin) */}
            <div
              style={{
                backfaceVisibility: 'hidden',
                transform: 'rotateY(180deg) translateZ(3px)',
              }}
              className="absolute inset-0 flex items-center justify-center rounded-xl border border-[#22D3EE] bg-[#22D3EE] text-[#0B0D12]"
            >
              <SkillIcon skillId={skill.id} className="h-6 w-6" />
            </div>
          </motion.div>
        </div>

        {/* Clean Skill Name Only */}
        <h3 className="relative z-10 font-display text-sm font-semibold tracking-tight text-[#F8FAFC] transition-colors group-hover:text-[#22D3EE]">
          {skill.name}
        </h3>
      </motion.button>
    </motion.div>
  );
}
