import { useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { PORTFOLIO_SECTIONS } from './config';
import type { ProjectItem } from './data/projects';
import { resolveActiveSection } from './utils/portfolioLogic';
import { ParticleCanvas } from './components/ParticleCanvas';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { SkillsSection } from './components/SkillsSection';
import { ProjectsSection } from './components/ProjectsSection';
import { TimelineSection } from './components/TimelineSection';
import { AchievementsGallerySection } from './components/AchievementsGallerySection';
import { ShowcaseSliderSection } from './components/ShowcaseSliderSection';
import { MouseCarouselSection } from './components/MouseCarouselSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { ProjectModal } from './components/ProjectModal';
import { CvModal } from './components/CvModal';

const TRACKED_SECTION_IDS = ['hero', ...PORTFOLIO_SECTIONS.map((s) => s.id)] as const;

/**
 * Root single-page portfolio orchestrating the full-screen R3F particle field,
 * active-section scroll indicator, semantic section hierarchy, and Motion modals.
 */
export default function App() {
  const [activeSection, setActiveSection] = useState<string>('hero');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [cvOpen, setCvOpen] = useState<boolean>(false);

  const syncActiveSection = useCallback(() => {
    const anchorY = Math.max(96, window.innerHeight * 0.28);
    const rects: { id: string; top: number }[] = [];

    for (const id of TRACKED_SECTION_IDS) {
      const el = document.getElementById(id);
      if (el) {
        rects.push({ id, top: el.getBoundingClientRect().top });
      }
    }

    const atBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24;
    setActiveSection(resolveActiveSection(rects, anchorY, atBottom));
  }, []);

  useEffect(() => {
    let rafId = 0;
    const onScrollOrResize = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        syncActiveSection();
      });
    };

    syncActiveSection();
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, [syncActiveSection]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen overflow-x-clip bg-[#0B0D12] text-[#E8ECF4]">
        {/* Accessible skip link for keyboard users */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:inline-flex focus:min-h-[44px] focus:items-center focus:rounded-lg focus:bg-[#22D3EE] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-[#0B0D12]"
        >
          Skip to content
        </a>

        {/* Fixed full-screen decorative R3F particle field morphing per section */}
        <ParticleCanvas activeSection={activeSection} />

        <div className="relative z-10 flex min-h-screen flex-col">
          <Navbar activeSection={activeSection} onOpenCv={() => setCvOpen(true)} />

          <main id="main-content" className="flex-1">
            <HeroSection onOpenCv={() => setCvOpen(true)} />
            <AboutSection onOpenCv={() => setCvOpen(true)} />
            <SkillsSection />
            <ProjectsSection
              selectedProjectId={selectedProject?.id ?? null}
              onSelectProject={setSelectedProject}
            />
            <TimelineSection onSelectProject={setSelectedProject} />
            <AchievementsGallerySection onSelectProject={setSelectedProject} />
            <ShowcaseSliderSection />
            <MouseCarouselSection />
            <ContactSection />
          </main>

          <Footer
            activeSection={activeSection}
            onOpenCv={() => setCvOpen(true)}
            onSelectProject={setSelectedProject}
          />
        </div>

        <ProjectModal
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
          onSelectProject={setSelectedProject}
        />
        <CvModal open={cvOpen} onClose={() => setCvOpen(false)} />
      </div>
    </MotionConfig>
  );
}
