/**
 * Chronological career, research, and education timeline entries.
 */

export type TimelineTrack = 'All' | 'Experience' | 'Research' | 'Education';

export interface TimelineEntry {
  id: string;
  period: string;
  kind: Exclude<TimelineTrack, 'All'>;
  title: string;
  organization: string;
  location: string;
  summary: string;
  highlights: readonly string[];
  metrics: readonly { label: string; value: string }[];
  tech: readonly string[];
  relatedProjectId?: string;
}

export const TIMELINE_TRACKS: readonly TimelineTrack[] = [
  'All',
  'Experience',
  'Research',
  'Education',
];

export const EXPERIENCE_ITEMS: readonly TimelineEntry[] = [
  {
    id: 'exp-storage',
    period: 'May 2026 — Aug 2026',
    kind: 'Experience',
    title: 'Software Engineering Intern · Distributed Storage',
    organization: 'CoreScale Cloud Systems',
    location: 'Toronto, ON',
    summary:
      'Built write-ahead log batching and adaptive read-hedging for a multi-tenant metadata service handling 400k+ QPS.',
    highlights: [
      'Reduced p99 metadata read latency by 31% using hedged quorum reads and zero-copy Protobuf arenas.',
      'Authored automated Jepsen-style partition chaos tests integrated into nightly CI.',
    ],
    metrics: [
      { label: 'Metadata Throughput', value: '400k+ QPS' },
      { label: 'p99 Read Latency', value: '-31%' },
    ],
    tech: ['Rust', 'Raft', 'gRPC', 'Docker'],
    relatedProjectId: 'kestrel-kv',
  },
  {
    id: 'res-graphics',
    period: 'Sep 2025 — Apr 2026',
    kind: 'Research',
    title: 'Undergraduate Research Assistant · Computer Graphics Lab',
    organization: 'University of Waterloo',
    location: 'Waterloo, ON',
    summary:
      'Researched real-time neural radiance caching and spatio-temporal reservoir resampling for interactive architectural lighting.',
    highlights: [
      'Implemented Vulkan ray-query pipelines and RenderDoc shader occupancy benchmarks.',
      'Co-authored a workshop short paper on material-sorted secondary ray scheduling.',
    ],
    metrics: [
      { label: 'Shading Pipeline', value: 'Vulkan Ray Query' },
      { label: 'Frame Time Gain', value: '-28% @ 1440p' },
    ],
    tech: ['C++20', 'Vulkan', 'GLSL', 'RenderDoc'],
    relatedProjectId: 'prism-rt',
  },
  {
    id: 'exp-viz',
    period: 'May 2025 — Aug 2025',
    kind: 'Experience',
    title: 'Software Engineering Intern · Visualization & Tooling',
    organization: 'TelemetryFlow Inc.',
    location: 'San Francisco, CA',
    summary:
      'Engineered an interactive WebGL2/Three.js trace topology explorer and keyboard-accessible flamegraph timeline for production telemetry.',
    highlights: [
      'Replaced SVG DOM rendering with InstancedMesh edge/node batches, lifting frame rates from 14 fps to 60 fps on 3k-node graphs.',
      'Shipped keyboard-first navigation and automated Playwright visual regression checks.',
    ],
    metrics: [
      { label: 'Frame Rate Lift', value: '14 → 60 fps' },
      { label: 'Topology Scale', value: '3,000 nodes' },
    ],
    tech: ['TypeScript', 'Three.js', 'WebGL2', 'Playwright'],
    relatedProjectId: 'orbit-graph',
  },
  {
    id: 'edu-uwaterloo',
    period: 'Sep 2022 — May 2027',
    kind: 'Education',
    title: 'B.CS Honours Computer Science (Co-op)',
    organization: 'University of Waterloo',
    location: 'Waterloo, ON',
    summary:
      'Relevant coursework: Distributed Systems, Computer Graphics, Compilers, Operating Systems, Database Internals, Parallel Algorithms.',
    highlights: [
      'Cumulative GPA: 3.92 / 4.00 · Dean’s Honours List every academic term.',
      'Teaching Assistant for CS 350 (Operating Systems) and CS 488 (Computer Graphics).',
    ],
    metrics: [
      { label: 'Cumulative GPA', value: '3.92 / 4.00' },
      { label: 'Teaching Assistant', value: 'CS 350 & CS 488' },
    ],
    tech: ['C++20', 'Rust', 'Linux perf', 'SQL'],
    relatedProjectId: 'tensor-weld',
  },
];
