import type { MouseEvent } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowUp, ArrowUpRight, ExternalLink, FileText } from 'lucide-react';
import { MOTION_TIMINGS, PORTFOLIO_SECTIONS } from '../config';
import { PROFILE } from '../data/profile';
import { PROJECTS, type ProjectItem } from '../data/projects';

interface FooterProps {
  activeSection: string;
  onOpenCv: () => void;
  onSelectProject: (project: ProjectItem) => void;
}

function scrollToSection(sectionId: string, reducedMotion: boolean): void {
  const behavior: ScrollBehavior = reducedMotion ? 'auto' : 'smooth';
  if (sectionId === 'hero') {
    window.scrollTo({ top: 0, behavior });
    return;
  }
  const el = document.getElementById(sectionId);
  if (el) {
    el.scrollIntoView({ behavior, block: 'start' });
  }
}

/**
 * Semantic site footer with quick section anchors, featured projects,
 * social links, CV download, and Back to Top navigation.
 */
export function Footer({ activeSection, onOpenCv, onSelectProject }: FooterProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const featuredProjects = PROJECTS.slice(0, 4);

  const handleAnchorClick = (e: MouseEvent<HTMLAnchorElement>, sectionId: string) => {
    e.preventDefault();
    scrollToSection(sectionId, prefersReducedMotion);
  };

  return (
    <footer className="border-t border-white/10 bg-[#080A0F]/95 text-slate-400">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 pt-16 pb-12 lg:grid-cols-12">
          {/* Identity & CV Callout */}
          <div className="space-y-5 lg:col-span-5">
            <div className="space-y-2.5">
              <p className="font-mono text-xs tracking-widest text-[#22D3EE] uppercase">
                {PROFILE.name}
              </p>
              <h2 className="font-display text-2xl font-bold tracking-tight text-[#F8FAFC]">
                Built for deterministic systems and interactive 60 fps tools.
              </h2>
              <p className="text-sm leading-relaxed text-slate-300">
                {PROFILE.university} · {PROFILE.location}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <motion.button
                type="button"
                onClick={onOpenCv}
                whileHover={prefersReducedMotion ? undefined : { y: -1 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                transition={{ duration: 0.4, ease: MOTION_TIMINGS.easeOut }}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#22D3EE] px-4 py-2 text-xs font-semibold text-[#0B0D12] transition-colors hover:bg-[#67E8F9]"
              >
                <FileText className="h-4 w-4" aria-hidden="true" />
                <span>Download CV</span>
              </motion.button>

              <motion.button
                type="button"
                onClick={() => scrollToSection('hero', prefersReducedMotion)}
                whileHover={prefersReducedMotion ? undefined : { y: -1 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                transition={{ duration: 0.4, ease: MOTION_TIMINGS.easeOut }}
                data-testid="footer-back-to-top"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-white/15 bg-[#11151E] px-4 py-2 text-xs font-semibold text-[#E8ECF4] transition-colors hover:border-[#22D3EE]/60 hover:text-[#22D3EE]"
              >
                <span>Back to Top</span>
                <ArrowUp className="h-4 w-4 text-[#22D3EE]" aria-hidden="true" />
              </motion.button>
            </div>
          </div>

          {/* Right Columns: Sections, Projects, Connect */}
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-3 lg:col-span-7">
            <div>
              <h3 className="font-mono text-xs tracking-widest text-slate-400 uppercase">
                Sections
              </h3>
              <ul className="mt-3 space-y-1">
                {PORTFOLIO_SECTIONS.map((sec) => {
                  const isActive = activeSection === sec.id;
                  return (
                    <li key={sec.id}>
                      <a
                        href={`#${sec.id}`}
                        onClick={(e) => handleAnchorClick(e, sec.id)}
                        className={`inline-flex min-h-[44px] items-center gap-2 text-sm transition-colors ${
                          isActive
                            ? 'font-semibold text-[#22D3EE]'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        <span aria-hidden="true" className="font-mono text-xs text-slate-500">
                          {sec.index}
                        </span>
                        <span>{sec.label}</span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-xs tracking-widest text-slate-400 uppercase">
                Projects
              </h3>
              <ul className="mt-3 space-y-1">
                {featuredProjects.map((project) => (
                  <li key={project.id}>
                    <button
                      type="button"
                      onClick={() => onSelectProject(project)}
                      className="inline-flex min-h-[44px] items-center gap-1.5 text-left text-sm text-slate-300 transition-colors hover:text-[#22D3EE]"
                    >
                      <span>{project.title}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-xs tracking-widest text-slate-400 uppercase">
                Connect
              </h3>
              <ul className="mt-3 space-y-1">
                <li>
                  <a
                    href={`mailto:${PROFILE.email}`}
                    className="inline-flex min-h-[44px] items-center text-sm text-slate-300 transition-colors hover:text-[#22D3EE]"
                  >
                    Email
                  </a>
                </li>
                <li>
                  <a
                    href={PROFILE.github}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-1.5 text-sm text-slate-300 transition-colors hover:text-[#22D3EE]"
                  >
                    <span>GitHub</span>
                    <ExternalLink className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                  </a>
                </li>
                <li>
                  <a
                    href={PROFILE.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-1.5 text-sm text-slate-300 transition-colors hover:text-[#22D3EE]"
                  >
                    <span>LinkedIn</span>
                    <ExternalLink className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2 border-t border-white/10 py-6 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>{PROFILE.footerCopyright}</p>
          <p className="font-mono text-slate-400">{PROFILE.availability}</p>
        </div>
      </div>
    </footer>
  );
}
