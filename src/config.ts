/**
 * Central application configuration for 3D particle rendering, scroll choreography,
 * Motion timings, and portfolio navigation structure.
 */

export interface SectionCameraKeyframe {
  id: SectionId;
  label: string;
  scrollStop: number;
  cameraPosition: [number, number, number];
  lookAt: [number, number, number];
  primaryColor: string;
  secondaryColor: string;
}

export type SectionId =
  | 'hero'
  | 'about'
  | 'skills'
  | 'projects'
  | 'experience'
  | 'achievements'
  | 'showcase'
  | 'spatial-deck'
  | 'contact';

export const PORTFOLIO_SECTIONS: readonly { id: SectionId; label: string; index: string }[] = [
  { id: 'about', label: 'About', index: '01' },
  { id: 'skills', label: 'Skills', index: '02' },
  { id: 'projects', label: 'Projects', index: '03' },
  { id: 'experience', label: 'Experience', index: '04' },
  { id: 'achievements', label: 'Gallery', index: '05' },
  { id: 'showcase', label: 'Reel', index: '06' },
  { id: 'spatial-deck', label: 'Deck', index: '07' },
  { id: 'contact', label: 'Contact', index: '08' },
];

export const PARTICLE_FIELD_CONFIG = {
  /** Default desktop particle count (8,000 points). */
  defaultCount: 8000,
  /** Mobile keeps 30% of points (70% reduction) for smooth mobile performance. */
  mobileParticleScale: 0.3,
  /** Viewport width threshold below which mobile optimizations activate. */
  mobileBreakpointPx: 768,
  /** Maximum device pixel ratio passed to the R3F Canvas. */
  maxPixelRatio: 2,
  /** Exponential damping factor for cursor & camera motion. */
  dampingLambda: 4.5,
  /** Maximum pointer parallax/repulsion strength on desktop fine-pointer devices. */
  pointerInfluence: 0.85,
  /** Camera & color keyframes interpolated across page scroll progress [0..1]. */
  sectionKeyframes: [
    {
      id: 'hero',
      label: 'Hero',
      scrollStop: 0,
      cameraPosition: [0, 0.15, 7.6],
      lookAt: [0, 0, 0],
      primaryColor: '#22D3EE',
      secondaryColor: '#38BDF8',
    },
    {
      id: 'about',
      label: 'About',
      scrollStop: 0.15,
      cameraPosition: [0.95, 0.3, 6.8],
      lookAt: [0.15, 0, 0],
      primaryColor: '#22D3EE',
      secondaryColor: '#0EA5E9',
    },
    {
      id: 'skills',
      label: 'Skills',
      scrollStop: 0.3,
      cameraPosition: [-0.85, -0.1, 6.5],
      lookAt: [-0.1, -0.05, 0],
      primaryColor: '#06B6D4',
      secondaryColor: '#67E8F9',
    },
    {
      id: 'projects',
      label: 'Projects',
      scrollStop: 0.45,
      cameraPosition: [0.65, -0.25, 6.2],
      lookAt: [0.05, -0.1, 0],
      primaryColor: '#22D3EE',
      secondaryColor: '#2DD4BF',
    },
    {
      id: 'experience',
      label: 'Experience',
      scrollStop: 0.62,
      cameraPosition: [-0.55, -0.35, 6.9],
      lookAt: [0, -0.1, 0],
      primaryColor: '#0891B2',
      secondaryColor: '#22D3EE',
    },
    {
      id: 'achievements',
      label: 'Gallery',
      scrollStop: 0.76,
      cameraPosition: [0.75, 0.1, 6.4],
      lookAt: [0.05, 0, 0],
      primaryColor: '#22D3EE',
      secondaryColor: '#38BDF8',
    },
    {
      id: 'showcase',
      label: 'Reel',
      scrollStop: 0.82,
      cameraPosition: [-0.45, 0.18, 6.6],
      lookAt: [-0.05, 0, 0],
      primaryColor: '#06B6D4',
      secondaryColor: '#22D3EE',
    },
    {
      id: 'spatial-deck',
      label: 'Deck',
      scrollStop: 0.92,
      cameraPosition: [0.5, -0.15, 6.3],
      lookAt: [0, 0, 0],
      primaryColor: '#22D3EE',
      secondaryColor: '#38BDF8',
    },
    {
      id: 'contact',
      label: 'Contact',
      scrollStop: 1,
      cameraPosition: [0, 0.05, 7.4],
      lookAt: [0, 0, 0],
      primaryColor: '#22D3EE',
      secondaryColor: '#94A3B8',
    },
  ] as readonly SectionCameraKeyframe[],
} as const;

export const MOTION_TIMINGS = {
  /** Standard section reveal duration (0.4s–0.9s range). */
  revealDuration: 0.6,
  /** Stagger interval between hero headline words/lines. */
  headlineStagger: 0.09,
  /** Delay before hero headline stagger begins. */
  headlineDelay: 0.08,
  /** Shared easeOut cubic-bezier curve. */
  easeOut: [0.16, 1, 0.3, 1] as const,
  /** Snappy spring for interactive buttons, tabs, and layoutId transitions. */
  springInteractive: {
    type: 'spring' as const,
    stiffness: 320,
    damping: 30,
    mass: 0.85,
  },
  /** Smooth spring for project card -> detail modal morphing. */
  springLayout: {
    type: 'spring' as const,
    stiffness: 260,
    damping: 28,
    mass: 0.9,
  },
} as const;
