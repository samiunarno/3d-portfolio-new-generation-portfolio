/**
 * Interactive 3D Mouse-Driven Spatial Carousel dataset (7 visual artifact cards).
 */

export type MouseCarouselImageKey =
  | 'raytracer'
  | 'neuralCompiler'
  | 'realtimeSynth'
  | 'caustics'
  | 'fluidSim'
  | 'mechanicalDesk'
  | 'lidarTerrain';

export interface MouseCarouselItem {
  id: string;
  indexLabel: string;
  title: string;
  discipline: string;
  year: string;
  summary: string;
  imageKey: MouseCarouselImageKey;
  imageAlt: string;
}

export const MOUSE_CAROUSEL_ITEMS: readonly MouseCarouselItem[] = [
  {
    id: 'restir-optics',
    indexLabel: '01',
    title: 'ReSTIR Volumetric Optics',
    discipline: 'Vulkan Path Tracer',
    year: '2026',
    summary: 'Spatio-temporal reservoir resampling keeping noisy glass caustics stable at 60 fps.',
    imageKey: 'caustics',
    imageAlt: 'Refracted cyan and amber caustics inside dark optical glass cubes',
  },
  {
    id: 'wgsl-fusion-pass',
    indexLabel: '02',
    title: 'Single-Dispatch Compute Graph',
    discipline: 'WebGPU IR Compiler',
    year: '2026',
    summary: 'Fused elementwise and reduction passes cutting global GPU memory round-trips by 54%.',
    imageKey: 'neuralCompiler',
    imageAlt: 'Dark cybernetic compute graph geometry representing fused GPU kernel execution',
  },
  {
    id: 'curl-stream-field',
    indexLabel: '03',
    title: 'Curl-Noise Vortex Field',
    discipline: 'GPU Fluid Advection',
    year: '2026',
    summary: '250,000 divergence-free ribbons advected in shared-memory WGSL compute dispatches.',
    imageKey: 'fluidSim',
    imageAlt: 'Three-dimensional icy cyan aerodynamic vortex ribbons against deep obsidian void',
  },
  {
    id: 'vulkan-bvh-stage',
    indexLabel: '04',
    title: 'Hardware BVH Traversal',
    discipline: 'Ray Query Pipeline',
    year: '2026',
    summary: 'Material-bucketed secondary ray sorting cutting SIMT warp divergence across meshes.',
    imageKey: 'raytracer',
    imageAlt: 'Real-time ray-traced obsidian gallery scene illuminated by precise geometric light shafts',
  },
  {
    id: 'wasm-audioworklet',
    indexLabel: '05',
    title: 'Zero-Allocation Audio Graph',
    discipline: 'C++20 SIMD · Wasm',
    year: '2025',
    summary: '16-voice polyphonic modular synthesizer sustaining 2.6 ms round-trip latency with zero GC.',
    imageKey: 'realtimeSynth',
    imageAlt: 'Real-time modular audio synthesis oscilloscope and dark hardware instrumentation',
  },
  {
    id: 'lidar-octree-mesh',
    indexLabel: '06',
    title: 'Quantized Octree Elevation',
    discipline: 'Spatial LiDAR',
    year: '2025',
    summary: 'Sub-millimeter topographic point clouds streamed over GPU instanced LOD tiles.',
    imageKey: 'lidarTerrain',
    imageAlt: 'Isometric silver and cyan LiDAR topographic survey rendered on dark slate background',
  },
  {
    id: 'rotary-control-deck',
    indexLabel: '07',
    title: 'CNC Split Control Surface',
    discipline: 'Hardware Ergonomics',
    year: '2025',
    summary: 'Machined anodized aluminum deck built around high-resolution optical quadrature dials.',
    imageKey: 'mechanicalDesk',
    imageAlt: 'Matte black anodized aluminum split keyboard with machined steel rotary dial',
  },
];
