/**
 * Achievements exhibition gallery dataset for showcase plates and lightbox inspection.
 */

export type AchievementCategory = 'All' | 'Competitions' | 'Research' | 'Engineering';

export type GalleryImageKey =
  | 'caustics'
  | 'oscilloscope'
  | 'wireframe'
  | 'wafer'
  | 'bench'
  | 'lattice';

export interface AchievementItem {
  id: string;
  title: string;
  venue: string;
  year: string;
  category: Exclude<AchievementCategory, 'All'>;
  distinction: string;
  caption: string;
  story: string;
  imageKey: GalleryImageKey;
  imageAlt: string;
  highlights: readonly string[];
  relatedProjectId?: string;
}

export const ACHIEVEMENT_CATEGORIES: readonly AchievementCategory[] = [
  'All',
  'Competitions',
  'Research',
  'Engineering',
];

export const ACHIEVEMENTS: readonly AchievementItem[] = [
  {
    id: 'cs488-raytracer',
    title: 'Best Technical Achievement · Ray Tracing',
    venue: 'University of Waterloo · CS 488 Showcase',
    year: '2026',
    category: 'Research',
    distinction: '1st of 140 Submissions',
    caption: 'Interactive spectral refraction and volumetric caustics rendered with Vulkan ray queries.',
    story:
      'Awarded top honours in CS 488 for building a real-time path tracer featuring Beer-Lambert glass absorption, ReSTIR direct lighting reservoirs, and dispersion caustics verified against offline spectral ground truth.',
    imageKey: 'caustics',
    imageAlt: 'Refracted cyan caustic light patterns inside dark obsidian optical glass render',
    highlights: [
      'Maintained 60 fps at 1440p with single-ray-per-pixel spatio-temporal variance-guided filtering.',
      'Featured in the Computer Graphics Lab spring open house showcase.',
    ],
    relatedProjectId: 'prism-rt',
  },
  {
    id: 'icpc-ecna-systems',
    title: 'ICPC ECNA Regionalist · Top 8% Placement',
    venue: 'ACM International Collegiate Programming Contest',
    year: '2025',
    category: 'Competitions',
    distinction: '7th / 138 Teams',
    caption: 'Five-hour deterministic graph, geometry, and dynamic programming competition run.',
    story:
      'Represented the University of Waterloo at the East Central North America regional, solving 9 of 12 problems in C++20 with zero runtime penalties on lock-free bitset and flow reductions.',
    imageKey: 'oscilloscope',
    imageAlt: 'Precision systems engineering bench with telemetry oscilloscope trace waveforms',
    highlights: [
      'First-to-solve bonus on a 3D convex hull planar slicing problem in 34 minutes.',
      'Built automated fuzzing and stress-test templates shared across campus practice cohorts.',
    ],
    relatedProjectId: 'kestrel-kv',
  },
  {
    id: 'webgpu-compute-hack',
    title: '1st Place · North America WebGPU Compute Track',
    venue: 'Systems & Browser AI Hackathon',
    year: '2026',
    category: 'Competitions',
    distinction: '2.7x Inference Speedup',
    caption: 'Ahead-of-time ONNX graph compiler fusing elementwise operators into single WGSL kernels.',
    story:
      'Engineered an interactive compiler that lowers transformer attention and activation subgraphs into bank-conflict-free shared-memory WGSL compute pipelines directly inside Chromium.',
    imageKey: 'wafer',
    imageAlt: 'Micro-architectural silicon wafer die illuminated by cyan compute trace geometry',
    highlights: [
      'Cut intermediate global VRAM round-trips by 54% compared to unfused eager dispatch.',
      'Won unanimous first place from hardware compiler judges for Chrome GPU trace profiling.',
    ],
    relatedProjectId: 'tensor-weld',
  },
  {
    id: 'siggraph-student-viz',
    title: 'Student Graphics Exhibition Selection',
    venue: 'Interactive Rendering & Shader Symposium',
    year: '2026',
    category: 'Research',
    distinction: 'Selected Technical Artifact',
    caption: 'Procedural BVH manifold sculpture visualizing secondary ray bounce sorting in real time.',
    story:
      'Exhibited an interactive real-time shader visualiser demonstrating how sorting secondary rays by material roughness reduces SIMT warp divergence across complex architectural scenes.',
    imageKey: 'wireframe',
    imageAlt: 'Procedural cyan wireframe geodesic sculpture suspended in deep obsidian space',
    highlights: [
      'Reduced secondary ray shader execution time by 28% on architectural interior benchmarks.',
      'Co-authored reproducible RenderDoc frame capture notebooks for student labs.',
    ],
    relatedProjectId: 'prism-rt',
  },
  {
    id: 'ebpf-systems-prize',
    title: 'Open-Source Systems Craft Recognition',
    venue: 'Waterloo Systems & Kernel Collective',
    year: '2025',
    category: 'Engineering',
    distinction: '< 0.8% Kernel Overhead',
    caption: 'Zero-instrumentation Linux eBPF uprobe profiler built for distributed RPC tail latency.',
    story:
      'Recognised for delivering production-ready kernel observability tooling pairing sockops eBPF probes with a lock-free Rust collector and interactive WebGL flamegraph viewer.',
    imageKey: 'bench',
    imageAlt: 'Minimal dark developer workstation running multi-pane systems profiler and waveform graph',
    highlights: [
      'Measured under 0.8% CPU overhead at 90,000 TLS-encrypted RPCs per second.',
      'Adopted by three student infrastructure teams for container microbenchmark triage.',
    ],
    relatedProjectId: 'pulse-trace',
  },
  {
    id: 'crdt-spatial-fellowship',
    title: 'Undergraduate Engineering Innovation Grant',
    venue: 'Faculty of Mathematics · Applied Systems',
    year: '2025',
    category: 'Engineering',
    distinction: 'Sub-18 ms Peer Merge',
    caption: 'Conflict-free replicated spatial architecture graph running Rust Wasm and Three.js.',
    story:
      'Awarded departmental funding to expand real-time offline-capable multi-user graph editing backed by Rust WebAssembly CRDT deltas and instanced GPU rendering.',
    imageKey: 'lattice',
    imageAlt: 'Cyan three-dimensional distributed node lattice connected across dark perspective space',
    highlights: [
      'Sustained 60 fps pan/zoom across 2,500 live engineering architecture nodes.',
      'Verified deterministic state convergence under simulated packet drops and reconnect bursts.',
    ],
    relatedProjectId: 'orbit-graph',
  },
];
