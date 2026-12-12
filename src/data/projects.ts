/**
 * Portfolio projects dataset — 6 flagship Computer Science engineering case studies.
 * Loaded directly by ProjectsSection and ProjectDetailModal.
 */

export type ProjectCategory = 'All' | 'Systems' | 'Graphics & AI' | 'Full-Stack';

export interface ProjectChallenge {
  title: string;
  solution: string;
}

export interface ProjectBenchmark {
  label: string;
  value: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  category: Exclude<ProjectCategory, 'All'>;
  year: string;
  role: string;
  tagline: string;
  summary: string;
  resultMetric: string;
  stack: readonly string[];
  image?: string;
  diagramType?: 'ebpf' | 'crdt';
  problem: string;
  architecture: string;
  challenges: readonly ProjectChallenge[];
  benchmarks: readonly ProjectBenchmark[];
  repoUrl: string;
  demoUrl?: string;
}

export const PROJECT_CATEGORIES: readonly ProjectCategory[] = [
  'All',
  'Systems',
  'Graphics & AI',
  'Full-Stack',
];

export const PROJECTS: readonly ProjectItem[] = [
  {
    id: 'kestrel-kv',
    title: 'KestrelKV',
    category: 'Systems',
    year: '2026',
    role: 'Solo Author · Consensus & Storage Engine',
    tagline: 'Linearizable Raft key-value engine with io_uring write-ahead logging',
    summary:
      'A multi-node linearizable storage cluster in Rust using io_uring asynchronous disk flushes and pipelined Raft replication.',
    resultMetric: '142k ops/sec · p99 1.84 ms across 5 nodes',
    stack: ['Rust', 'Raft', 'io_uring', 'gRPC', 'Docker'],
    image: '/src/assets/images/project_distributed_kv_1796879879377.jpg',
    problem:
      'Educational Raft implementations frequently block worker threads on fsync() and stall under network partitions or asymmetric slow disks.',
    architecture:
      'Decoupled Raft state-machine ticks from disk I/O via a ring-buffered io_uring submission queue, paired with ReadIndex leader leases and incremental LSM-tree snapshots.',
    challenges: [
      {
        title: 'Tail-latency spikes during log compaction',
        solution:
          'Implemented chunked snapshot streaming with bounded bandwidth throttling so followers catch up without starving foreground client reads.',
      },
      {
        title: 'Verifying linearizability under split-brain',
        solution:
          'Built a deterministic Docker netem fault injector testing packet drops, clock skew, and asymmetric partitions against a Porcupine checker.',
      },
    ],
    benchmarks: [
      { label: 'Sustained Write Throughput', value: '142,400 ops/s' },
      { label: 'p99 Read Latency (Lease)', value: '1.84 ms' },
      { label: 'Failover Recovery Time', value: '310 ms' },
    ],
    repoUrl: 'https://github.com/unknown-name/kestrel-kv',
    demoUrl: 'https://kestrelkv-bench.unknownname.dev',
  },
  {
    id: 'prism-rt',
    title: 'PrismRT',
    category: 'Graphics & AI',
    year: '2026',
    role: 'Lead Graphics Engineer · Waterloo Graphics Lab',
    tagline: 'Real-time Vulkan path tracer with ReSTIR DI and temporal accumulation',
    summary:
      'A hardware-accelerated ray-traced renderer written in C++20 and Vulkan supporting glTF 2.0 PBR materials, glass refraction, and spatio-temporal resampling.',
    resultMetric: '60 fps at 1440p · 1 SPP denoised',
    stack: ['C++20', 'Vulkan', 'GLSL', 'RenderDoc'],
    image: '/src/assets/images/project_vulkan_raytracer_1796879879892.jpg',
    problem:
      'Naive Monte Carlo path tracing at 1 sample per pixel produces severe fireflies in scenes with hundreds of emissive light triangles.',
    architecture:
      'Implemented a two-pass ReSTIR (Reservoir Spatio-Temporal Importance Resampling) pipeline in Vulkan compute shaders followed by an edge-avoiding A-Trous wavelet denoiser.',
    challenges: [
      {
        title: 'Divergent secondary bounce rays hurting GPU occupancy',
        solution:
          'Sorted ray payloads by material roughness bucket before shading passes, improving warp coherence and cutting frame time by 28%.',
      },
      {
        title: 'Ghosting on moving dielectric glass objects',
        solution:
          'Added per-pixel motion vectors with depth/normal disocclusion rejection in the temporal reprojection buffer.',
      },
    ],
    benchmarks: [
      { label: 'Frame Time (1440p, RTX 4070)', value: '14.2 ms' },
      { label: 'Variance Reduction vs Uniform', value: '9.4x lower RMSE' },
      { label: 'VRAM Footprint (Sponza)', value: '412 MB' },
    ],
    repoUrl: 'https://github.com/unknown-name/prism-rt',
    demoUrl: 'https://prismrt-gallery.unknownname.dev',
  },
  {
    id: 'tensor-weld',
    title: 'TensorWeld',
    category: 'Graphics & AI',
    year: '2026',
    role: 'Solo Author · IR Lowering & WGSL Codegen',
    tagline: 'Graph-level ML operator fusion compiler targeting WebGPU & WGSL',
    summary:
      'An ahead-of-time ONNX computation graph compiler that fuses elementwise chains and matmul epilogues into single-dispatch WGSL compute kernels.',
    resultMetric: '2.7x faster browser inference · -54% VRAM passes',
    stack: ['Rust', 'TypeScript', 'WebGPU', 'WGSL', 'ONNX Runtime'],
    image: '/src/assets/images/project_neural_compiler_1796879880177.jpg',
    problem:
      'Running transformer blocks naively in WebGPU dispatches dozens of tiny kernels per layer, bottlenecking execution on global GPU memory round-trips.',
    architecture:
      'Parses ONNX protobuf graphs into a static SSA IR, runs producer-consumer fusion heuristics, and emits tiled WGSL compute shaders with workgroup shared memory.',
    challenges: [
      {
        title: 'Register pressure when fusing Softmax + LayerNorm',
        solution:
          'Added an online 2-pass numerically stable reduction emitter and an occupancy-aware fusion cost model that splits kernels above threshold.',
      },
      {
        title: 'Cross-vendor WebGPU driver variance',
        solution:
          'Built a differential test suite comparing compiled WGSL outputs against PyTorch FP32 reference tensors across Metal, Vulkan, and D3D12.',
      },
    ],
    benchmarks: [
      { label: 'ViT-B/16 Inference Speedup', value: '2.7x vs unfused' },
      { label: 'Global Memory Traffic Cut', value: '-54%' },
      { label: 'Max Numerical Drift (FP32)', value: '< 1.2e-5' },
    ],
    repoUrl: 'https://github.com/unknown-name/tensor-weld',
    demoUrl: 'https://tensorweld.unknownname.dev',
  },
  {
    id: 'lattice-dsp',
    title: 'LatticeDSP',
    category: 'Systems',
    year: '2025',
    role: 'Solo Author · DSP Kernel & Oscilloscope UI',
    tagline: 'Lock-free WebAssembly & C++20 polyphonic modular synthesizer',
    summary:
      'A zero-allocation 16-voice modular audio graph compiled from C++20 SIMD to WebAssembly running inside a real-time AudioWorklet thread.',
    resultMetric: '2.6 ms round-trip latency · 0 audio dropouts',
    stack: ['C++20', 'WebAssembly', 'TypeScript', 'WebGL2'],
    image: '/src/assets/images/project_realtime_synth_1796879880644.jpg',
    problem:
      'JavaScript garbage collection pauses inside Web Audio nodes cause audible clicks during dense polyphonic modulation and live patch rewiring.',
    architecture:
      'Pre-allocated a linear arena inside Wasm memory paired with an SPSC lock-free ring buffer for UI parameter atomics and a WebGL2 instanced oscilloscope visualizer.',
    challenges: [
      {
        title: 'Aliasing in hard-synced oscillators and waveshapers',
        solution:
          'Implemented PolyBLEP anti-aliased oscillators with 4x oversampled zero-delay feedback state-variable filters.',
      },
      {
        title: 'Glitch-free patch cable topology updates',
        solution:
          'Double-buffered topological node ordering on the control thread and swapped pointers atomically at 128-sample block boundaries.',
      },
    ],
    benchmarks: [
      { label: 'Audio Quantum Budget', value: '0.41 ms / 2.67 ms' },
      { label: 'Peak Polyphony (48 kHz)', value: '16 voices @ 4x OS' },
      { label: 'Heap Allocations on Audio Thread', value: '0 bytes' },
    ],
    repoUrl: 'https://github.com/unknown-name/lattice-dsp',
    demoUrl: 'https://latticedsp.unknownname.dev',
  },
  {
    id: 'pulse-trace',
    title: 'PulseTrace',
    category: 'Systems',
    year: '2025',
    role: 'Core Systems Contributor · 1st Place SystemsHacks',
    tagline: 'Zero-instrumentation Linux eBPF HTTP/gRPC latency flamegraph profiler',
    summary:
      'Attaches kernel uprobes and sockops eBPF programs to trace distributed microservice tail latency without recompiling application binaries.',
    resultMetric: '< 0.8% CPU overhead at 90k req/s',
    stack: ['Rust', 'eBPF', 'gRPC', 'TypeScript', 'Linux perf'],
    diagramType: 'ebpf',
    problem:
      'Sidecar service meshes and user-space SDK tracing inject 5–12% CPU overhead and miss kernel-level TCP retransmits causing p99 latency spikes.',
    architecture:
      'Kernel eBPF probes correlate socket file descriptors with HTTP/2 frame headers, streaming compact ring-buffer events to a Rust collector and React flamegraph explorer.',
    challenges: [
      {
        title: 'Correlating TLS encrypted buffers without MITM proxies',
        solution:
          'Hooked OpenSSL SSL_write/SSL_read uprobes at entry/return to capture plaintext frame headers prior to kernel encryption.',
      },
      {
        title: 'Ring-buffer drops during traffic bursts',
        solution:
          'Added per-CPU histograms in eBPF maps for baseline requests and emitted full stack spans only when latency exceeded adaptive p95 thresholds.',
      },
    ],
    benchmarks: [
      { label: 'Profiler CPU Overhead', value: '0.78% @ 90k RPS' },
      { label: 'Kernel Event Capture Rate', value: '1.2M events/s' },
      { label: 'Root-Cause Triage Time', value: '-68% in load tests' },
    ],
    repoUrl: 'https://github.com/unknown-name/pulse-trace',
  },
  {
    id: 'orbit-graph',
    title: 'OrbitGraph',
    category: 'Full-Stack',
    year: '2025',
    role: 'Full-Stack & Spatial Canvas Lead',
    tagline: 'Collaborative spatial knowledge graph powered by Rust CRDTs & Three.js',
    summary:
      'A real-time multiplayer spatial canvas enabling engineering teams to co-edit architecture graphs with conflict-free offline sync and 60 fps camera panning.',
    resultMetric: 'Sub-18 ms sync across 2,500 graph nodes',
    stack: ['TypeScript', 'Three.js', 'Rust', 'WebAssembly', 'React 19'],
    diagramType: 'crdt',
    problem:
      'Traditional DOM-based whiteboard tools drop frames above 400 nodes and suffer last-write-wins overwrites during concurrent architecture edits.',
    architecture:
      'Compiled a Yjs-inspired sequence/map CRDT in Rust to WebAssembly for deterministic offline merges, rendered over an instanced Three.js spatial graph.',
    challenges: [
      {
        title: 'Force-directed layout thrashing during multi-user drags',
        solution:
          'Moved Barnes-Hut quadtree repulsion to a dedicated Web Worker and interpolated node positions with exponential damping on the render thread.',
      },
      {
        title: 'Crisp typography inside a zoomable 3D canvas',
        solution:
          'Implemented MSDF text atlases and LOD culling so node labels stay sharp from 0.2x overview to 4x detail zoom.',
      },
    ],
    benchmarks: [
      { label: 'Concurrent Graph Capacity', value: '2,500 nodes @ 60 fps' },
      { label: 'CRDT Delta Broadcast Size', value: '180 bytes avg' },
      { label: 'Offline Merge Time (1k ops)', value: '3.4 ms' },
    ],
    repoUrl: 'https://github.com/unknown-name/orbit-graph',
    demoUrl: 'https://orbitgraph.unknownname.dev',
  },
];
