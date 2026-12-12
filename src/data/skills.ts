/**
 * Technical skills organized by discipline with project cross-references.
 */

export type SkillCategory = 'All' | 'Languages' | 'Systems & Graphics' | 'Web & Tooling';

export interface SkillItem {
  id: string;
  name: string;
  category: Exclude<SkillCategory, 'All'>;
  focus: string;
  projectIds: readonly string[];
}

export const SKILL_CATEGORIES: readonly SkillCategory[] = [
  'All',
  'Languages',
  'Systems & Graphics',
  'Web & Tooling',
];

export const SKILLS: readonly SkillItem[] = [
  {
    id: 'rust',
    name: 'Rust',
    category: 'Languages',
    focus: 'Async runtimes, Raft consensus, lock-free ring buffers, Wasm',
    projectIds: ['kestrel-kv', 'tensor-weld', 'pulse-trace', 'orbit-graph'],
  },
  {
    id: 'cpp',
    name: 'C++20',
    category: 'Languages',
    focus: 'Vulkan ray tracing, SIMD audio DSP, zero-allocation arenas',
    projectIds: ['prism-rt', 'lattice-dsp'],
  },
  {
    id: 'typescript',
    name: 'TypeScript',
    category: 'Languages',
    focus: 'Strict type-safe SPAs, WebGPU tooling, CRDT state graphs',
    projectIds: ['tensor-weld', 'lattice-dsp', 'pulse-trace', 'orbit-graph'],
  },
  {
    id: 'shaders',
    name: 'GLSL / WGSL',
    category: 'Languages',
    focus: 'Ray-marching, ReSTIR reservoirs, tiled compute kernels',
    projectIds: ['prism-rt', 'tensor-weld'],
  },
  {
    id: 'python-sql',
    name: 'Python & SQL',
    category: 'Languages',
    focus: 'PyTorch reference validation, DuckDB trace analytics',
    projectIds: ['tensor-weld'],
  },
  {
    id: 'raft-storage',
    name: 'Raft & io_uring',
    category: 'Systems & Graphics',
    focus: 'Linearizable replication, registered O_DIRECT WAL slabs',
    projectIds: ['kestrel-kv'],
  },
  {
    id: 'vulkan',
    name: 'Vulkan Ray Query',
    category: 'Systems & Graphics',
    focus: 'Hardware ray tracing, A-Trous denoising, roughness sorting',
    projectIds: ['prism-rt'],
  },
  {
    id: 'webgpu',
    name: 'WebGPU Compute',
    category: 'Systems & Graphics',
    focus: 'ONNX operator fusion, workgroup shared-memory tiling',
    projectIds: ['tensor-weld'],
  },
  {
    id: 'ebpf',
    name: 'Linux eBPF / perf',
    category: 'Systems & Graphics',
    focus: 'OpenSSL uprobes, per-CPU ring buffers, tail-latency triage',
    projectIds: ['pulse-trace'],
  },
  {
    id: 'three-r3f',
    name: 'Three.js / R3F',
    category: 'Web & Tooling',
    focus: 'Instanced particle fields, custom ShaderMaterial, 60 fps canvas',
    projectIds: ['orbit-graph'],
  },
  {
    id: 'react-motion',
    name: 'React & Motion',
    category: 'Web & Tooling',
    focus: 'Accessible semantic overlays, layoutId transitions, reduced motion',
    projectIds: ['orbit-graph', 'pulse-trace'],
  },
  {
    id: 'wasm',
    name: 'WebAssembly',
    category: 'Web & Tooling',
    focus: 'AudioWorklet real-time DSP and deterministic client CRDTs',
    projectIds: ['lattice-dsp', 'orbit-graph'],
  },
  {
    id: 'renderdoc',
    name: 'RenderDoc & Chaos QA',
    category: 'Web & Tooling',
    focus: 'GPU register occupancy audits, Docker netem fault harnesses',
    projectIds: ['prism-rt', 'kestrel-kv'],
  },
];
