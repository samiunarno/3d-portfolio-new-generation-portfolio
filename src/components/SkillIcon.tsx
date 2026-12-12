import { Activity, Cpu, Crosshair, Database, Layers } from 'lucide-react';

interface SkillIconProps {
  skillId: string;
  className?: string;
}

/**
 * Crisp custom vector icons and architectural glyphs mapped by skill.id.
 */
export function SkillIcon({ skillId, className = 'h-7 w-7' }: SkillIconProps) {
  switch (skillId) {
    case 'rust':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <circle cx="12" cy="12" r="7.5" stroke="currentColor" strokeWidth="1.75" />
          <path
            d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          <path
            d="M9.2 15.2V8.8h3.3a2 2 0 0 1 0 4H9.2m3.1 0 2.5 2.4"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'cpp':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <path
            d="M12 2.5 20 7.1v9.8L12 21.5 4 16.9V7.1L12 2.5Z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path
            d="M10.4 9.5a3.2 3.2 0 1 0 0 5M13.3 12h3.4M15 10.3v3.4"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'typescript':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <rect x="3" y="3" width="18" height="18" rx="3.5" stroke="currentColor" strokeWidth="1.75" />
          <path
            d="M7 10.2h4.4M9.2 10.2v6.6M17 10.7a1.8 1.8 0 0 0-3-.3c-.7.9.1 1.7 1.4 2.1 1.4.4 2.1 1.1 1.7 2.2-.4 1-1.8 1.4-3.1.8"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'shaders':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <path
            d="M12 3 21 18.5H3L12 3Z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path
            d="M12 3v15.5M7.5 11.2 16.5 11.2M5.4 15h13.2"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'python-sql':
      return <Database className={className} aria-hidden="true" />;

    case 'raft-storage':
      return <Layers className={className} aria-hidden="true" />;

    case 'vulkan':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <path
            d="M4 6.5 12 19.5 20 6.5"
            stroke="currentColor"
            strokeWidth="1.85"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M8.5 6.5 12 12.5 15.5 6.5"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'webgpu':
      return <Cpu className={className} aria-hidden="true" />;

    case 'ebpf':
      return <Activity className={className} aria-hidden="true" />;

    case 'three-r3f':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <path
            d="M12 2.8 20 7.4v9.2L12 21.2 4 16.6V7.4L12 2.8Z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path
            d="M12 12 20 7.4M12 12 4 7.4M12 12v9.2"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'react-motion':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <circle cx="12" cy="12" r="2" fill="currentColor" />
          <ellipse
            cx="12"
            cy="12"
            rx="9"
            ry="3.6"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <ellipse
            cx="12"
            cy="12"
            rx="9"
            ry="3.6"
            transform="rotate(60 12 12)"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <ellipse
            cx="12"
            cy="12"
            rx="9"
            ry="3.6"
            transform="rotate(120 12 12)"
            stroke="currentColor"
            strokeWidth="1.5"
          />
        </svg>
      );

    case 'wasm':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <path
            d="M4 4h4.5a3.5 3.5 0 0 0 7 0H20v16H4V4Z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path
            d="m7.5 11.5 1.4 5 1.6-3.8 1.6 3.8 1.4-5M15.4 16.5l1.5-5 1.5 5m-2.4-1.5h1.8"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'renderdoc':
      return <Crosshair className={className} aria-hidden="true" />;

    default:
      return <Cpu className={className} aria-hidden="true" />;
  }
}
