import { useState, type MouseEvent } from 'react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
} from 'motion/react';
import { Menu, X } from 'lucide-react';
import { MOTION_TIMINGS, PORTFOLIO_SECTIONS } from '../config';
import { PROFILE } from '../data/profile';

interface NavbarProps {
  activeSection: string;
  onOpenCv: () => void;
}

function scrollToTarget(targetId: string, reducedMotion: boolean): void {
  const behavior: ScrollBehavior = reducedMotion ? 'auto' : 'smooth';
  if (targetId === 'hero') {
    window.scrollTo({ top: 0, behavior });
    return;
  }
  const target = document.getElementById(targetId);
  if (target) {
    target.scrollIntoView({ behavior, block: 'start' });
  }
}

/**
 * Sticky single-row 3-zone header with Motion useScroll progress bar
 * and layoutId active-section indicator.
 */
export function Navbar({ activeSection, onOpenCv }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const prefersReducedMotion = Boolean(useReducedMotion());

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 32,
    restDelta: 0.001,
  });

  const handleLinkClick = (e: MouseEvent<HTMLAnchorElement>, targetId: string) => {
    e.preventDefault();
    setMobileOpen(false);
    scrollToTarget(targetId, prefersReducedMotion);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0B0D12]/95">
      {/* Scroll Progress Indicator powered by Motion useScroll */}
      <div aria-hidden="true" className="h-[2px] w-full bg-white/5">
        <motion.div
          data-testid="scroll-progress-bar"
          className="h-full origin-left bg-[#22D3EE]"
          style={{ scaleX: prefersReducedMotion ? scrollYProgress : smoothProgress }}
        />
      </div>

      {/* Strict 3-Zone Top Bar */}
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Brand Wordmark */}
        <a
          href="#hero"
          onClick={(e) => handleLinkClick(e, 'hero')}
          className="inline-flex min-h-[44px] shrink-0 items-center gap-2.5 whitespace-nowrap font-display text-base font-bold tracking-tight text-[#E8ECF4] transition-colors hover:text-[#22D3EE]"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className="h-4 w-4 shrink-0 text-[#22D3EE]"
          >
            <path
              d="M8 4H5V9M16 4H19V9M8 20H5V15M16 20H19V15"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="square"
            />
            <rect x="9.5" y="9.5" width="5" height="5" fill="#22D3EE" />
          </svg>
          <span>{PROFILE.name}</span>
        </a>

        {/* Zone 2: Section Navigation Links with layoutId indicator */}
        <nav aria-label="Primary navigation" className="hidden items-center lg:flex lg:gap-5 xl:gap-6">
          {PORTFOLIO_SECTIONS.map((sec) => {
            const isActive = activeSection === sec.id;
            return (
              <a
                key={sec.id}
                href={`#${sec.id}`}
                onClick={(e) => handleLinkClick(e, sec.id)}
                aria-current={isActive ? 'location' : undefined}
                data-active={isActive ? 'true' : 'false'}
                className={`relative inline-flex min-h-[44px] shrink-0 items-center whitespace-nowrap px-1 text-sm font-medium transition-colors ${
                  isActive ? 'text-[#22D3EE]' : 'text-slate-300 hover:text-white'
                }`}
              >
                <span>{sec.label}</span>
                {isActive && (
                  <motion.span
                    layoutId="nav-active-indicator"
                    transition={MOTION_TIMINGS.springInteractive}
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-1.5 h-[2px] bg-[#22D3EE]"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action + Mobile Menu Trigger */}
        <div className="flex shrink-0 items-center gap-2">
          <motion.button
            type="button"
            onClick={onOpenCv}
            whileHover={prefersReducedMotion ? undefined : { y: -1 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
            transition={{ duration: 0.4, ease: MOTION_TIMINGS.easeOut }}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center whitespace-nowrap rounded-lg bg-[#22D3EE] px-4 py-2 text-xs font-semibold text-[#0B0D12] transition-colors hover:bg-[#67E8F9]"
          >
            Download CV
          </motion.button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-lg border border-white/10 text-slate-200 transition-colors hover:border-[#22D3EE]/60 hover:text-white lg:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Accessible Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: MOTION_TIMINGS.easeOut }}
            aria-label="Mobile navigation"
            className="overflow-hidden border-t border-white/10 bg-[#0B0D12] px-4 py-3 lg:hidden"
          >
            <div className="flex flex-col gap-1">
              {PORTFOLIO_SECTIONS.map((sec) => {
                const isActive = activeSection === sec.id;
                return (
                  <a
                    key={sec.id}
                    href={`#${sec.id}`}
                    onClick={(e) => handleLinkClick(e, sec.id)}
                    aria-current={isActive ? 'location' : undefined}
                    className={`flex min-h-[44px] items-center justify-between rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[#22D3EE]/12 text-[#22D3EE]'
                        : 'text-slate-200 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <span>{sec.label}</span>
                    <span className="font-mono text-xs text-slate-400">{sec.index}</span>
                  </a>
                );
              })}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
