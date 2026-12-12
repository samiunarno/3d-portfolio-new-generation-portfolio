import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { MOTION_TIMINGS } from '../config';

interface SectionRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

/**
 * Viewport-triggered section reveal using Motion whileInView.
 * Collapses vertical translation to a pure opacity fade under prefers-reduced-motion.
 */
export function SectionReveal({ children, className = '', delay = 0 }: SectionRevealProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{
        duration: prefersReducedMotion ? 0.4 : MOTION_TIMINGS.revealDuration,
        delay,
        ease: MOTION_TIMINGS.easeOut,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
