/**
 * Display-only 3-column vertical automatic exhibition slider dataset (12 distinct frames).
 */

export type ShowcaseImageKey =
  | 'anechoic'
  | 'serverBlade'
  | 'fluidSim'
  | 'mechanicalDesk'
  | 'lidarTerrain'
  | 'caustics'
  | 'oscilloscope'
  | 'wireframe'
  | 'wafer'
  | 'bench'
  | 'lattice'
  | 'storageNode';

export interface ShowcaseSlideItem {
  id: string;
  indexLabel: string;
  title: string;
  discipline: string;
  imageKey: ShowcaseImageKey;
  imageAlt: string;
}

export const SHOWCASE_VERTICAL_LANES = 3;

export const SHOWCASE_SLIDES: readonly ShowcaseSlideItem[] = [
  {
    id: 'anechoic-beam',
    indexLabel: '01',
    title: 'Acoustic Anechoic Calibration',
    discipline: 'Audio DSP',
    imageKey: 'anechoic',
    imageAlt: 'Dark matte obsidian anechoic acoustic chamber illuminated by a crisp cyan calibration beam',
  },
  {
    id: 'compute-blade-cluster',
    indexLabel: '02',
    title: 'Bare-Metal Cluster Interconnect',
    discipline: 'Storage Fabric',
    imageKey: 'serverBlade',
    imageAlt: 'Macro photograph of matte black anodized server compute blade chassis and fiber optic transceivers',
  },
  {
    id: 'cnc-rotary-bench',
    indexLabel: '03',
    title: 'Machined Control Surface',
    discipline: 'Hardware Craft',
    imageKey: 'mechanicalDesk',
    imageAlt: 'Minimal dark studio photograph of a custom black aluminum split keyboard and steel rotary dial',
  },
  {
    id: 'spectral-glass-caustics',
    indexLabel: '04',
    title: 'Spectral Glass Caustics',
    discipline: 'Vulkan Ray Tracing',
    imageKey: 'caustics',
    imageAlt: 'Refracted cyan caustic light patterns inside dark obsidian optical glass render',
  },
  {
    id: 'curl-vortex-sim',
    indexLabel: '05',
    title: 'Curl-Noise Vortex Advection',
    discipline: 'WebGPU Compute',
    imageKey: 'fluidSim',
    imageAlt: 'Three-dimensional silver and cyan aerodynamic vortex streamlines suspended against dark obsidian void',
  },
  {
    id: 'lidar-terrain-mesh',
    indexLabel: '06',
    title: 'Architectural LiDAR Survey',
    discipline: 'Spatial BVH',
    imageKey: 'lidarTerrain',
    imageAlt: 'Isometric silver and cyan LiDAR topographic point cloud mesh over dark obsidian background',
  },
  {
    id: 'raft-storage-node',
    indexLabel: '07',
    title: 'Linearizable Raft Cluster',
    discipline: 'Distributed Systems',
    imageKey: 'storageNode',
    imageAlt: 'Isometric distributed storage nodes linked by glowing cyan replication arcs',
  },
  {
    id: 'fused-kernel-wafer',
    indexLabel: '08',
    title: 'Fused Kernel Silicon Trace',
    discipline: 'IR Compiler',
    imageKey: 'wafer',
    imageAlt: 'Micro-architectural silicon wafer die illuminated by cyan compute trace geometry',
  },
  {
    id: 'crdt-spatial-lattice',
    indexLabel: '09',
    title: 'CRDT Spatial Lattice',
    discipline: 'Three.js & Rust',
    imageKey: 'lattice',
    imageAlt: 'Cyan three-dimensional distributed node lattice connected across dark perspective space',
  },
  {
    id: 'bvh-manifold-wireframe',
    indexLabel: '10',
    title: 'BVH Manifold Wireframe',
    discipline: 'Shader Pipeline',
    imageKey: 'wireframe',
    imageAlt: 'Procedural cyan wireframe geodesic sculpture suspended in deep obsidian space',
  },
  {
    id: 'signal-telemetry-bench',
    indexLabel: '11',
    title: 'Signal Telemetry Bench',
    discipline: 'Hardware Verification',
    imageKey: 'oscilloscope',
    imageAlt: 'Precision systems engineering bench with telemetry oscilloscope trace waveforms',
  },
  {
    id: 'kernel-flamegraph-desk',
    indexLabel: '12',
    title: 'Kernel Observability Bench',
    discipline: 'Linux eBPF',
    imageKey: 'bench',
    imageAlt: 'Minimal dark developer workstation running multi-pane systems profiler and waveform graph',
  },
];
