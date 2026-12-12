import type { SectionCameraKeyframe } from '../config';
import type { AchievementCategory, AchievementItem } from '../data/achievements';
import type { TimelineTrack } from '../data/experience';
import type { ProjectCategory, ProjectItem } from '../data/projects';
import type { SkillCategory, SkillItem } from '../data/skills';

export interface ContactFormInput {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface ContactValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof ContactFormInput, string>>;
}

export interface ParticleBufferSet {
  positions: Float32Array;
  morphPositionsA: Float32Array;
  morphPositionsB: Float32Array;
  phases: Float32Array;
  scales: Float32Array;
  mixWeights: Float32Array;
}

export interface ScrollSceneTarget {
  cameraPosition: [number, number, number];
  lookAt: [number, number, number];
  primaryColor: string;
  secondaryColor: string;
  blendT: number;
}

/**
 * Deterministic PRNG (Mulberry32) so particle point distributions are reproducible and testable.
 */
export function createSeededRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Computes the runtime particle count, reducing by 70% on mobile viewports.
 */
export function computeEffectiveParticleCount(
  defaultCount: number,
  isMobile: boolean,
  mobileScale = 0.3,
): number {
  const safeBase = Math.max(100, Math.round(Number.isFinite(defaultCount) ? defaultCount : 8000));
  if (!isMobile) return safeBase;
  const clampedScale = Math.min(1, Math.max(0.05, Number.isFinite(mobileScale) ? mobileScale : 0.3));
  return Math.max(100, Math.round(safeBase * clampedScale));
}

/**
 * Generates deterministic 3D coordinates across three sculptural formations
 * (torus flow, hyperboloid lattice, orbital helix), per-point phase offsets,
 * scale multipliers, and dual-color mix weights for the R3F particle field.
 */
export function generateParticleBuffers(count: number, seed = 2026): ParticleBufferSet {
  const safeCount = Math.max(1, Math.round(count));
  const positions = new Float32Array(safeCount * 3);
  const morphPositionsA = new Float32Array(safeCount * 3);
  const morphPositionsB = new Float32Array(safeCount * 3);
  const phases = new Float32Array(safeCount);
  const scales = new Float32Array(safeCount);
  const mixWeights = new Float32Array(safeCount);
  const rand = createSeededRng(seed);

  for (let i = 0; i < safeCount; i++) {
    // Distribute 68% along an organic torus-shell flow field and 32% as ambient depth stars
    const isCoreField = rand() < 0.68;

    if (isCoreField) {
      const u = rand() * Math.PI * 2;
      const v = rand() * Math.PI * 2;
      const majorR = 3.1 + (rand() - 0.5) * 1.45;
      const minorR = 1.15 + (rand() - 0.5) * 0.95;

      const x = (majorR + minorR * Math.cos(v)) * Math.cos(u);
      const y = minorR * Math.sin(v) * 1.15 + Math.sin(u * 2.0) * 0.45;
      const z = (majorR + minorR * Math.cos(v)) * Math.sin(u) * 0.72 - 0.6;

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;
      scales[i] = 0.75 + rand() * 1.15;

      // Morph A: Hyperbolic architectural saddle lattice
      const gx = ((i % 64) / 63 - 0.5) * 7.6 + (rand() - 0.5) * 0.22;
      const gz = (Math.floor(i / 64) / Math.max(1, Math.ceil(safeCount / 64)) - 0.5) * 6.4;
      const gy = (gx * gx - gz * gz) * 0.14 + Math.sin(gx * 1.4) * 0.32;
      morphPositionsA[i * 3] = gx;
      morphPositionsA[i * 3 + 1] = gy;
      morphPositionsA[i * 3 + 2] = gz - 0.4;

      // Morph B: Double orbital DNA/gyroscope helix
      const strand = i % 2 === 0 ? 1 : -1;
      const t = (i / safeCount) * Math.PI * 6.0;
      const helixR = 1.85 + (rand() - 0.5) * 0.55;
      morphPositionsB[i * 3] = Math.cos(t) * helixR * strand * 1.25;
      morphPositionsB[i * 3 + 1] = ((i / safeCount) - 0.5) * 5.8 + (rand() - 0.5) * 0.25;
      morphPositionsB[i * 3 + 2] = Math.sin(t) * helixR * 0.9 - 0.5;
    } else {
      const radius = 3.2 + rand() * 5.8;
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);

      const sx = radius * Math.sin(phi) * Math.cos(theta) * 1.35;
      const sy = radius * Math.cos(phi) * 0.9;
      const sz = radius * Math.sin(phi) * Math.sin(theta) * 0.85 - 1.5;

      positions[i * 3] = sx;
      positions[i * 3 + 1] = sy;
      positions[i * 3 + 2] = sz;

      morphPositionsA[i * 3] = sx * 1.08;
      morphPositionsA[i * 3 + 1] = sy * 0.85;
      morphPositionsA[i * 3 + 2] = sz;

      morphPositionsB[i * 3] = sx * 0.95;
      morphPositionsB[i * 3 + 1] = sy * 1.05;
      morphPositionsB[i * 3 + 2] = sz - 0.35;

      scales[i] = 0.45 + rand() * 0.85;
    }

    phases[i] = rand() * Math.PI * 2;
    mixWeights[i] = rand();
  }

  return { positions, morphPositionsA, morphPositionsB, phases, scales, mixWeights };
}

/**
 * Computes normalized [torus, lattice, helix] morph weights from scroll progress [0..1].
 */
export function computeMorphWeights(scrollProgress: number): [number, number, number] {
  const p = Math.min(1, Math.max(0, Number.isFinite(scrollProgress) ? scrollProgress : 0));
  if (p <= 0.5) {
    const t = p / 0.5;
    const smooth = t * t * (3 - 2 * t);
    return [1 - smooth, smooth, 0];
  }
  const t = (p - 0.5) / 0.5;
  const smooth = t * t * (3 - 2 * t);
  return [0, 1 - smooth, smooth];
}

/**
 * Computes clamped 3D perspective card tilt angles and normalized radial spotlight coordinates.
 */
export function computeCardTilt(
  clientX: number,
  clientY: number,
  rect: { left: number; top: number; width: number; height: number },
  maxDeg = 7,
): { rotateX: number; rotateY: number; spotlightX: number; spotlightY: number } {
  const safeW = Math.max(1, rect.width);
  const safeH = Math.max(1, rect.height);
  const nx = Math.min(1, Math.max(0, (clientX - rect.left) / safeW));
  const ny = Math.min(1, Math.max(0, (clientY - rect.top) / safeH));
  const rotateY = (nx - 0.5) * 2 * maxDeg + 0;
  const rotateX = -(ny - 0.5) * 2 * maxDeg + 0;
  return {
    rotateX,
    rotateY,
    spotlightX: nx * safeW,
    spotlightY: ny * safeH,
  };
}

/**
 * Snaps an arbitrary drag rotation angle to the nearest 360-degree full-turn rest state.
 */
export function snapSpinToFullTurn(angleDeg: number): number {
  const safeAngle = Number.isFinite(angleDeg) ? angleDeg : 0;
  return Math.round(safeAngle / 360) * 360 + 0;
}

/**
 * Computes the next wrapped slide index for cyclic carousel display.
 */
export function advanceSlideIndex(currentIndex: number, total: number, delta = 1): number {
  if (!Number.isFinite(total) || total <= 0) return 0;
  const safeTotal = Math.floor(total);
  const safeCurrent = Number.isFinite(currentIndex) ? Math.floor(currentIndex) : 0;
  const safeDelta = Number.isFinite(delta) ? Math.floor(delta) : 1;
  return (((safeCurrent + safeDelta) % safeTotal) + safeTotal) % safeTotal;
}

/**
 * Distributes items evenly across vertical slider columns via round-robin assignment.
 */
export function partitionSlidesIntoColumns<T>(items: readonly T[], columnCount: number): T[][] {
  const safeCols = Math.max(1, Math.floor(Number.isFinite(columnCount) ? columnCount : 1));
  const columns: T[][] = Array.from({ length: safeCols }, () => []);
  items.forEach((item, index) => {
    columns[index % safeCols].push(item);
  });
  return columns;
}

export interface CarouselSlotTransform {
  wrappedOffset: number;
  translateX: number;
  translateZ: number;
  rotateY: number;
  scale: number;
  opacity: number;
  zIndex: number;
}

/**
 * Computes cyclic 3D spatial arc coordinates for a card at `index` relative to a
 * continuous `virtualCursor` across `total` carousel slots.
 */
export function computeCarouselSlotTransform(
  index: number,
  virtualCursor: number,
  total: number,
  spacingPx = 285,
): CarouselSlotTransform {
  const safeTotal = Math.max(1, Math.floor(Number.isFinite(total) ? total : 1));
  const safeCursor = Number.isFinite(virtualCursor) ? virtualCursor : 0;
  let offset = (index - safeCursor) % safeTotal;
  if (offset > safeTotal / 2) offset -= safeTotal;
  if (offset < -safeTotal / 2) offset += safeTotal;

  const absOffset = Math.abs(offset);
  const translateX = offset * spacingPx + 0;
  const translateZ = -Math.pow(absOffset, 1.35) * 125 + 0;
  const rotateY = Math.max(-52, Math.min(52, -offset * 21)) + 0;
  const scale = Math.max(0.62, 1 - absOffset * 0.13);
  const opacity = absOffset > 2.65 ? 0 : Math.max(0, 1 - absOffset * 0.28);
  const zIndex = Math.round(50 - absOffset * 10);

  return {
    wrappedOffset: offset + 0,
    translateX,
    translateZ,
    rotateY,
    scale,
    opacity,
    zIndex,
  };
}

/**
 * Interpolates camera coordinates and active color stops smoothly across section keyframes.
 */
export function interpolateScrollSceneTarget(
  scrollProgress: number,
  keyframes: readonly SectionCameraKeyframe[],
): ScrollSceneTarget {
  if (keyframes.length === 0) {
    return {
      cameraPosition: [0, 0, 7.5],
      lookAt: [0, 0, 0],
      primaryColor: '#22D3EE',
      secondaryColor: '#38BDF8',
      blendT: 0,
    };
  }

  const p = Math.min(1, Math.max(0, Number.isFinite(scrollProgress) ? scrollProgress : 0));

  let startFrame = keyframes[0];
  let endFrame = keyframes[keyframes.length - 1];

  for (let i = 0; i < keyframes.length - 1; i++) {
    const a = keyframes[i];
    const b = keyframes[i + 1];
    if (p >= a.scrollStop && p <= b.scrollStop) {
      startFrame = a;
      endFrame = b;
      break;
    }
  }

  const span = Math.max(1e-5, endFrame.scrollStop - startFrame.scrollStop);
  const rawT = startFrame === endFrame ? 0 : (p - startFrame.scrollStop) / span;
  const smoothT = rawT * rawT * (3 - 2 * rawT);

  const lerp = (a: number, b: number, t: number) => a * (1 - t) + b * t;

  return {
    cameraPosition: [
      lerp(startFrame.cameraPosition[0], endFrame.cameraPosition[0], smoothT),
      lerp(startFrame.cameraPosition[1], endFrame.cameraPosition[1], smoothT),
      lerp(startFrame.cameraPosition[2], endFrame.cameraPosition[2], smoothT),
    ],
    lookAt: [
      lerp(startFrame.lookAt[0], endFrame.lookAt[0], smoothT),
      lerp(startFrame.lookAt[1], endFrame.lookAt[1], smoothT),
      lerp(startFrame.lookAt[2], endFrame.lookAt[2], smoothT),
    ],
    primaryColor: startFrame.primaryColor,
    secondaryColor: endFrame.primaryColor,
    blendT: smoothT,
  };
}

/**
 * Filters projects by category and optional search query.
 */
export function filterProjects(
  projects: readonly ProjectItem[],
  category: ProjectCategory,
  searchQuery = '',
): ProjectItem[] {
  const q = searchQuery.trim().toLowerCase();
  return projects.filter((project) => {
    const matchesCat = category === 'All' || project.category === category;
    if (!matchesCat) return false;
    if (!q) return true;
    const hay = `${project.title} ${project.summary} ${project.category} ${project.stack.join(' ')}`.toLowerCase();
    return hay.includes(q);
  });
}

/**
 * Filters skills by discipline category.
 */
export function filterSkills(
  skills: readonly SkillItem[],
  category: SkillCategory,
): SkillItem[] {
  if (category === 'All') return [...skills];
  return skills.filter((skill) => skill.category === category);
}

/**
 * Filters achievement gallery plates by exhibition category.
 */
export function filterAchievements(
  achievements: readonly AchievementItem[],
  category: AchievementCategory,
): AchievementItem[] {
  if (category === 'All') return [...achievements];
  return achievements.filter((item) => item.category === category);
}

/**
 * Filters timeline entries by track while keeping chronological order.
 */
export function filterTimelineEntries<T extends { kind: string }>(
  entries: readonly T[],
  track: TimelineTrack,
): T[] {
  if (track === 'All') return [...entries];
  return entries.filter((entry) => entry.kind === track);
}

/**
 * Determines which section is currently active given viewport-relative tops.
 */
export function resolveActiveSection(
  sections: readonly { id: string; top: number }[],
  anchorY: number,
  atBottom = false,
): string {
  if (sections.length === 0) return 'hero';
  if (atBottom) return sections[sections.length - 1].id;

  let active = sections[0].id;
  for (const sec of sections) {
    if (sec.top <= anchorY) {
      active = sec.id;
    }
  }
  return active;
}

/**
 * Validates contact form fields with descriptive user-facing error messages.
 */
export function validateContactForm(input: ContactFormInput): ContactValidationResult {
  const errors: Partial<Record<keyof ContactFormInput, string>> = {};
  const name = input.name.trim();
  const email = input.email.trim();
  const subject = input.subject.trim();
  const message = input.message.trim();

  if (name.length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).';
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!emailPattern.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (subject.length < 3) {
    errors.subject = 'Please include a short subject (at least 3 characters).';
  }

  if (message.length < 15) {
    errors.message = 'Please write a message of at least 15 characters.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
