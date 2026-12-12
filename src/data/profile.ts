/**
 * Personal profile, biography, academic metrics, and contact channels.
 * Update `name` and handles here without modifying any UI component.
 */

export interface HighlightMetric {
  id: string;
  label: string;
  value: string;
  detail: string;
}

export interface ProfileData {
  name: string;
  role: string;
  university: string;
  location: string;
  availability: string;
  email: string;
  github: string;
  linkedin: string;
  portrait: string;
  heroEyebrow: string;
  heroHeadlineLines: readonly string[];
  heroPitch: string;
  aboutHeadline: string;
  aboutParagraphs: readonly string[];
  highlights: readonly HighlightMetric[];
  footerCopyright: string;
}

export const PROFILE: ProfileData = {
  // Replace with your own name when ready
  name: 'Unknown Name',
  role: 'Computer Science Student · Systems & Real-Time Graphics',
  university: 'University of Waterloo · B.CS Honours, Class of 2027',
  location: 'Waterloo, ON · Open to Relocate',
  availability: 'Open to 2027 New-Grad & Summer Internships',
  email: 'hello@unknownname.dev',
  github: 'https://github.com/unknown-name',
  linkedin: 'https://www.linkedin.com/in/unknown-name',
  portrait: '/src/assets/images/portrait_cs_developer_1796879879248.jpg',
  heroEyebrow: 'Computer Science · Distributed Systems & Real-Time Graphics',
  heroHeadlineLines: [
    'Engineering systems',
    'and graphics built',
    'for deterministic scale.',
  ],
  heroPitch:
    'I build low-latency distributed storage engines, hardware-accelerated Vulkan & WebGPU renderers, and crisp interactive developer tools.',
  aboutHeadline: 'Bridging bare-metal systems reliability with tactile 60 fps interfaces.',
  aboutParagraphs: [
    'I am a senior Computer Science student at the University of Waterloo focusing on distributed consensus, Linux kernel observability, and real-time GPU rendering. Across internships and undergraduate graphics research, I have shipped linearizable Raft storage kernels, eBPF latency profilers, and ReSTIR ray-traced renderers.',
    'Every system I build starts with a captured profiler baseline and finishes as software engineers can inspect directly—whether that is an io_uring write-ahead log under chaos fault injection or a WebGPU compute compiler running at native refresh rates.',
  ],
  highlights: [
    {
      id: 'gpa',
      label: 'Academic Standing',
      value: '3.92 / 4.00',
      detail: 'Dean’s Honours List · CS 350 & CS 488 TA',
    },
    {
      id: 'experience',
      label: 'Engineering Experience',
      value: '3+ Years',
      detail: 'Storage Internships & Graphics Research',
    },
    {
      id: 'projects',
      label: 'Shipped Systems',
      value: '6 Projects',
      detail: 'Benchmarked Rust, C++20, Vulkan & WebGPU',
    },
    {
      id: 'availability',
      label: 'Next Availability',
      value: 'May 2027',
      detail: 'Systems, Infrastructure & Graphics Roles',
    },
  ],
  footerCopyright: '© 2026 Ambriun Ltd. Built with React, TypeScript, Three.js & Motion.',
};
