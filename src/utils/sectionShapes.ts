import type { SectionId } from '../config';
import { createSeededRng } from './portfolioLogic';

export type SectionShapeId =
  | 'code-icon'
  | 'orbital-atom'
  | 'hex-prism'
  | 'tesseract-cube'
  | 'double-helix'
  | 'trophy-crown'
  | 'aperture-iris'
  | 'spatial-fan'
  | 'signal-beacon';

export interface SectionShapeMeta {
  sectionId: SectionId;
  shapeId: SectionShapeId;
  label: string;
  /** Target desktop anchor [x, y, z] for the procedural 3D wireframe sculpture. */
  focalDesktopPos: [number, number, number];
  /** Target mobile anchor [x, y, z] for the procedural 3D wireframe sculpture. */
  focalMobilePos: [number, number, number];
  /** Focal wireframe opacity multiplier (prominent in Hero, subtle behind dense sections). */
  desktopOpacity: number;
}

export const SECTION_SHAPE_CONFIG: Record<SectionId, SectionShapeMeta> = {
  hero: {
    sectionId: 'hero',
    shapeId: 'code-icon',
    label: 'Code Emblem </>',
    focalDesktopPos: [2.05, 0.08, -0.3],
    focalMobilePos: [0.65, 1.9, -1.6],
    desktopOpacity: 1.0,
  },
  about: {
    sectionId: 'about',
    shapeId: 'orbital-atom',
    label: 'Orbital Core',
    focalDesktopPos: [-2.75, 0.25, -1.2],
    focalMobilePos: [-0.85, 1.75, -2.0],
    desktopOpacity: 0.78,
  },
  skills: {
    sectionId: 'skills',
    shapeId: 'hex-prism',
    label: 'Hexagonal Stack',
    focalDesktopPos: [2.85, -0.15, -1.25],
    focalMobilePos: [0.85, 1.85, -2.1],
    desktopOpacity: 0.72,
  },
  projects: {
    sectionId: 'projects',
    shapeId: 'tesseract-cube',
    label: 'Tesseract Matrix',
    focalDesktopPos: [-2.85, -0.1, -1.35],
    focalMobilePos: [-0.8, 1.8, -2.1],
    desktopOpacity: 0.7,
  },
  experience: {
    sectionId: 'experience',
    shapeId: 'double-helix',
    label: 'Chronology Helix',
    focalDesktopPos: [2.8, 0.15, -1.3],
    focalMobilePos: [0.8, 1.85, -2.1],
    desktopOpacity: 0.74,
  },
  achievements: {
    sectionId: 'achievements',
    shapeId: 'trophy-crown',
    label: 'Faceted Star',
    focalDesktopPos: [-2.75, 0.2, -1.3],
    focalMobilePos: [-0.8, 1.85, -2.1],
    desktopOpacity: 0.76,
  },
  showcase: {
    sectionId: 'showcase',
    shapeId: 'aperture-iris',
    label: 'Optical Aperture',
    focalDesktopPos: [2.75, 0.1, -1.35],
    focalMobilePos: [0.8, 1.85, -2.1],
    desktopOpacity: 0.72,
  },
  'spatial-deck': {
    sectionId: 'spatial-deck',
    shapeId: 'spatial-fan',
    label: 'Spatial Arc Fan',
    focalDesktopPos: [-2.75, 0.12, -1.3],
    focalMobilePos: [-0.8, 1.85, -2.1],
    desktopOpacity: 0.74,
  },
  contact: {
    sectionId: 'contact',
    shapeId: 'signal-beacon',
    label: 'Telemetry Beacon',
    focalDesktopPos: [2.65, 0.05, -1.15],
    focalMobilePos: [0.75, 1.85, -2.0],
    desktopOpacity: 0.8,
  },
};

export const ALL_SECTION_SHAPES: readonly SectionShapeId[] = [
  'code-icon',
  'orbital-atom',
  'hex-prism',
  'tesseract-cube',
  'double-helix',
  'trophy-crown',
  'aperture-iris',
  'spatial-fan',
  'signal-beacon',
];

/**
 * Resolves the active 3D sculpture & particle constellation metadata for a section ID.
 */
export function resolveSectionShape(sectionId: string): SectionShapeMeta {
  if (sectionId in SECTION_SHAPE_CONFIG) {
    return SECTION_SHAPE_CONFIG[sectionId as SectionId];
  }
  return SECTION_SHAPE_CONFIG.hero;
}

function sampleSegment(
  ax: number,
  ay: number,
  az: number,
  bx: number,
  by: number,
  bz: number,
  t: number,
  jitterX: number,
  jitterY: number,
  jitterZ: number,
): [number, number, number] {
  return [
    ax + (bx - ax) * t + jitterX,
    ay + (by - ay) * t + jitterY,
    az + (bz - az) * t + jitterZ,
  ];
}

/**
 * Generates deterministic 3D particle coordinates (`count * 3`) for a given section shape.
 * Approximately 72% of points outline the recognizable 3D geometric motif while 28% create
 * ambient spatial depth.
 */
export function generateSectionShapeBuffer(
  shapeId: SectionShapeId,
  count: number,
  seedOffset = 0,
): Float32Array {
  const safeCount = Math.max(1, Math.round(count));
  const out = new Float32Array(safeCount * 3);
  const rand = createSeededRng(4099 + seedOffset * 131);

  for (let i = 0; i < safeCount; i++) {
    const isCore = rand() < 0.72;
    let x = 0;
    let y = 0;
    let z = 0;

    if (!isCore) {
      // Shared ambient starfield envelope for depth continuity across section transitions
      const radius = 3.8 + rand() * 5.2;
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);
      x = radius * Math.sin(phi) * Math.cos(theta) * 1.35;
      y = radius * Math.cos(phi) * 0.92;
      z = radius * Math.sin(phi) * Math.sin(theta) * 0.82 - 1.5;
    } else {
      const u = rand();
      const jx = (rand() - 0.5) * 0.16;
      const jy = (rand() - 0.5) * 0.16;
      const jz = (rand() - 0.5) * 0.24;

      switch (shapeId) {
        case 'code-icon': {
          // Centered around Hero right-flank focal anchor (x ≈ 2.05) forming crisp </>
          const cx = 2.05;
          const cy = 0.08;
          const cz = -0.25;
          const pick = rand();
          let p: [number, number, number];
          if (pick < 0.2) {
            // Left bracket upper stroke (<)
            p = sampleSegment(-1.55, 0, 0, -0.72, 0.82, 0, u, jx * 0.7, jy * 0.7, jz);
          } else if (pick < 0.4) {
            // Left bracket lower stroke (<)
            p = sampleSegment(-1.55, 0, 0, -0.72, -0.82, 0, u, jx * 0.7, jy * 0.7, jz);
          } else if (pick < 0.6) {
            // Center forward slash (/)
            p = sampleSegment(-0.32, -1.0, 0, 0.32, 1.0, 0, u, jx * 0.7, jy * 0.7, jz);
          } else if (pick < 0.8) {
            // Right bracket upper stroke (>)
            p = sampleSegment(1.55, 0, 0, 0.72, 0.82, 0, u, jx * 0.7, jy * 0.7, jz);
          } else {
            // Right bracket lower stroke (>)
            p = sampleSegment(1.55, 0, 0, 0.72, -0.82, 0, u, jx * 0.7, jy * 0.7, jz);
          }
          x = cx + p[0] * 1.18;
          y = cy + p[1] * 1.18;
          z = cz + p[2];
          break;
        }

        case 'orbital-atom': {
          const ringIdx = i % 4;
          const angle = u * Math.PI * 2;
          if (ringIdx === 3) {
            // Dense central nucleus sphere
            const r = 0.45 + rand() * 0.55;
            const phi = Math.acos(2 * rand() - 1);
            x = r * Math.sin(phi) * Math.cos(angle);
            y = r * Math.cos(phi);
            z = r * Math.sin(phi) * Math.sin(angle) - 0.5;
          } else {
            const major = 2.95;
            const rx = Math.cos(angle) * major;
            const ry = Math.sin(angle) * major * 0.46;
            const tilt = (ringIdx * Math.PI) / 3;
            x = rx * Math.cos(tilt) - ry * Math.sin(tilt) + jx;
            y = rx * Math.sin(tilt) + ry * Math.cos(tilt) + jy;
            z = Math.sin(angle * 2 + ringIdx) * 0.85 - 0.5 + jz;
          }
          break;
        }

        case 'hex-prism': {
          const layer = (i % 3) - 1; // -1, 0, 1
          const edge = Math.floor(rand() * 6);
          const a0 = (edge / 6) * Math.PI * 2;
          const a1 = ((edge + 1) / 6) * Math.PI * 2;
          const radius = 2.75 - Math.abs(layer) * 0.45;
          const px = Math.cos(a0) * (1 - u) + Math.cos(a1) * u;
          const pz = Math.sin(a0) * (1 - u) + Math.sin(a1) * u;
          x = px * radius + jx;
          y = layer * 1.25 + jy * 0.8;
          z = pz * radius * 0.85 - 0.45 + jz;
          break;
        }

        case 'tesseract-cube': {
          const edges: readonly [
            [number, number, number],
            [number, number, number],
          ][] = [
            [[-1, -1, -1], [1, -1, -1]],
            [[1, -1, -1], [1, 1, -1]],
            [[1, 1, -1], [-1, 1, -1]],
            [[-1, 1, -1], [-1, -1, -1]],
            [[-1, -1, 1], [1, -1, 1]],
            [[1, -1, 1], [1, 1, 1]],
            [[1, 1, 1], [-1, 1, 1]],
            [[-1, 1, 1], [-1, -1, 1]],
            [[-1, -1, -1], [-1, -1, 1]],
            [[1, -1, -1], [1, -1, 1]],
            [[1, 1, -1], [1, 1, 1]],
            [[-1, 1, -1], [-1, 1, 1]],
          ];
          const [a, b] = edges[i % edges.length];
          const isInner = i % 3 === 0;
          const scale = isInner ? 1.15 : 2.15;
          const p = sampleSegment(
            a[0] * scale,
            a[1] * scale,
            a[2] * scale,
            b[0] * scale,
            b[1] * scale,
            b[2] * scale,
            u,
            jx * 0.7,
            jy * 0.7,
            jz * 0.7,
          );
          // Slight isometric twist so cube depth is unmistakable
          const cosY = Math.cos(0.48);
          const sinY = Math.sin(0.48);
          x = p[0] * cosY - p[2] * sinY;
          y = p[1] * 0.92;
          z = p[0] * sinY + p[2] * cosY - 0.6;
          break;
        }

        case 'double-helix': {
          const strand = i % 2 === 0 ? 1 : -1;
          const t = u * Math.PI * 5.5;
          const helixR = 1.9 + (rand() - 0.5) * 0.35;
          if (i % 9 === 0) {
            // Horizontal base-pair rung connecting the two strands
            const rungT = (Math.floor(u * 14) / 14) * Math.PI * 5.5;
            const span = rand() * 2 - 1;
            x = Math.cos(rungT) * helixR * span;
            y = (rungT / (Math.PI * 5.5) - 0.5) * 5.2 + jy * 0.4;
            z = Math.sin(rungT) * helixR * span * 0.85 - 0.5;
          } else {
            x = Math.cos(t) * helixR * strand * 1.15 + jx;
            y = (u - 0.5) * 5.4 + jy * 0.5;
            z = Math.sin(t) * helixR * strand * 0.85 - 0.5 + jz;
          }
          break;
        }

        case 'trophy-crown': {
          // Dual-star polyhedron + radial halo ring
          if (i % 4 === 0) {
            const ang = u * Math.PI * 2;
            const r = 3.15 + (rand() - 0.5) * 0.25;
            x = Math.cos(ang) * r;
            y = Math.sin(ang) * r * 0.32 - 0.9;
            z = Math.sin(ang) * r * 0.6 - 0.5;
          } else {
            const verts: readonly [number, number, number][] = [
              [0, 2.25, 0],
              [-1.85, -0.75, 1.2],
              [1.85, -0.75, 1.2],
              [0, -0.75, -1.9],
              [0, -2.05, 0],
              [-1.85, 0.85, -1.2],
              [1.85, 0.85, -1.2],
              [0, 0.85, 1.9],
            ];
            const pairs: readonly [number, number][] = [
              [0, 1], [0, 2], [0, 3], [1, 2], [2, 3], [3, 1],
              [4, 5], [4, 6], [4, 7], [5, 6], [6, 7], [7, 5],
            ];
            const [vi, vj] = pairs[i % pairs.length];
            const p = sampleSegment(
              verts[vi][0],
              verts[vi][1],
              verts[vi][2],
              verts[vj][0],
              verts[vj][1],
              verts[vj][2],
              u,
              jx * 0.75,
              jy * 0.75,
              jz * 0.75,
            );
            x = p[0];
            y = p[1];
            z = p[2] - 0.45;
          }
          break;
        }

        case 'aperture-iris': {
          const bladeCount = 8;
          const bladeIdx = i % bladeCount;
          const baseAng = (bladeIdx / bladeCount) * Math.PI * 2;
          if (i % 5 === 0) {
            const ringAng = u * Math.PI * 2;
            x = Math.cos(ringAng) * 3.15 + jx * 0.5;
            y = Math.sin(ringAng) * 3.15 + jy * 0.5;
            z = -0.45 + jz * 0.5;
          } else {
            const ax = Math.cos(baseAng) * 1.15;
            const ay = Math.sin(baseAng) * 1.15;
            const bx = Math.cos(baseAng + 0.95) * 3.05;
            const by = Math.sin(baseAng + 0.95) * 3.05;
            const p = sampleSegment(ax, ay, 0, bx, by, 0, u, jx * 0.65, jy * 0.65, jz);
            x = p[0];
            y = p[1];
            z = p[2] - 0.45;
          }
          break;
        }

        case 'spatial-fan': {
          // 5 fanned 3D vertical deck silhouettes arranged in a curved Z arc
          const slot = (i % 5) - 2; // -2 .. +2
          const centerX = slot * 1.25;
          const centerZ = -Math.abs(slot) * 0.75 - 0.25;
          const rotY = -slot * 0.32;
          const side = Math.floor(rand() * 4);
          let lx = 0;
          let ly = 0;
          if (side === 0) {
            lx = (u - 0.5) * 1.3;
            ly = 1.05;
          } else if (side === 1) {
            lx = (u - 0.5) * 1.3;
            ly = -1.05;
          } else if (side === 2) {
            lx = -0.65;
            ly = (u - 0.5) * 2.1;
          } else {
            lx = 0.65;
            ly = (u - 0.5) * 2.1;
          }
          x = centerX + lx * Math.cos(rotY) + jx * 0.55;
          y = ly + jy * 0.55;
          z = centerZ + lx * Math.sin(rotY) + jz * 0.55;
          break;
        }

        case 'signal-beacon': {
          if (i % 3 === 0) {
            // Directional outbound vector arrow / dart silhouette
            const seg = i % 6;
            let p: [number, number, number];
            if (seg === 0) p = sampleSegment(-1.5, -0.95, 0, 1.9, 0.45, 0, u, jx * 0.6, jy * 0.6, jz);
            else if (seg === 3) p = sampleSegment(-1.5, 0.95, 0, 1.9, 0.45, 0, u, jx * 0.6, jy * 0.6, jz);
            else p = sampleSegment(-1.5, -0.95, 0, -0.95, 0.15, 0.55, u, jx * 0.6, jy * 0.6, jz);
            x = p[0] - 0.5;
            y = p[1];
            z = p[2] - 0.3;
          } else {
            // Expanding telemetry broadcast arcs
            const ring = (i % 3) + 1;
            const arcAng = (u - 0.5) * Math.PI * 1.15;
            const radius = ring * 1.05;
            x = 0.25 + Math.cos(arcAng) * radius + jx * 0.6;
            y = Math.sin(arcAng) * radius + jy * 0.6;
            z = -0.45 + jz * 0.6;
          }
          break;
        }
      }
    }

    out[i * 3] = x;
    out[i * 3 + 1] = y;
    out[i * 3 + 2] = z;
  }

  return out;
}

export function generateAllSectionShapeBuffers(
  count: number,
): Record<SectionShapeId, Float32Array> {
  return {
    'code-icon': generateSectionShapeBuffer('code-icon', count, 1),
    'orbital-atom': generateSectionShapeBuffer('orbital-atom', count, 2),
    'hex-prism': generateSectionShapeBuffer('hex-prism', count, 3),
    'tesseract-cube': generateSectionShapeBuffer('tesseract-cube', count, 4),
    'double-helix': generateSectionShapeBuffer('double-helix', count, 5),
    'trophy-crown': generateSectionShapeBuffer('trophy-crown', count, 6),
    'aperture-iris': generateSectionShapeBuffer('aperture-iris', count, 7),
    'spatial-fan': generateSectionShapeBuffer('spatial-fan', count, 8),
    'signal-beacon': generateSectionShapeBuffer('signal-beacon', count, 9),
  };
}
