import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import CurvedWebGLCarousel from '../three/CurvedWebGLCarousel';
import ProjectModal from '../ui/ProjectModal';
import EmberAtmosphere from '../ui/EmberAtmosphere';
import { portfolioData } from '../../data/portfolioData';
import { CAROUSEL_CONFIG } from '../../data/carouselConfig';

/**
 * Splits text into individual animated letter spans so that when the carousel settles,
 * each character reveals sequentially. While moving, the heading fades & blurs out cleanly.
 */
function AnimatedTitle({ text, isMoving }) {
  const chars = useMemo(() => Array.from(text || ''), [text]);

  return (
    <h3
      aria-label={text}
      className={`inline-flex flex-wrap justify-center font-semibold uppercase leading-none tracking-[0.02em] text-white transition-all duration-300 ease-out ${
        isMoving ? 'translate-y-1 opacity-0 blur-[6px]' : 'translate-y-0 opacity-100 blur-0'
      }`}
      style={{
        fontFamily: 'var(--font-condensed)',
        fontSize: 'clamp(1.9rem, 3.4vw, 2.7rem)',
      }}
    >
      {chars.map((char, idx) => (
        <span
          key={`${text}-${idx}`}
          className="inline-block transition-all duration-300 ease-out"
          style={{
            transitionDelay: isMoving ? '0ms' : `${idx * 24}ms`,
            opacity: isMoving ? 0 : 1,
            transform: isMoving ? 'translateY(10px)' : 'translateY(0)',
            filter: isMoving ? 'blur(5px)' : 'blur(0px)',
          }}
        >
          {char === ' ' ? '\u00A0' : char}
        </span>
      ))}
    </h3>
  );
}

export default function Projects() {
  const allProjects = portfolioData.projects || [];

  const [activeIdx, setActiveIdx] = useState(0);
  const [isMoving, setIsMoving] = useState(false);
  const [previewActive, setPreviewActive] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [frameSize, setFrameSize] = useState({ width: 360, height: 225 });

  const activeProject = allProjects[activeIdx] || allProjects[0];

  // Listen for direct project selection from Skills -> Project Insights cards
  useEffect(() => {
    const onSelectProject = (e) => {
      const targetId = e.detail?.id;
      if (!targetId) return;
      const found = allProjects.find((p) => p.id === targetId);
      if (found) setSelectedProject(found);
    };
    window.addEventListener('portfolio:select-project', onSelectProject);
    return () => window.removeEventListener('portfolio:select-project', onSelectProject);
  }, [allProjects]);

  return (
    <section
      id="projects"
      className="relative flex min-h-[100svh] w-full flex-col justify-center overflow-x-clip bg-[#050505] py-20 sm:py-24"
      style={{
        background: `
          radial-gradient(ellipse 68% 54% at 50% 48%, rgba(143, 0, 255, 0.16), transparent 72%),
          linear-gradient(180deg, #050505 0%, #090610 50%, #050505 100%)
        `,
      }}
    >
      {/* Top subtle electric-purple seam */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#8F00FF]/35 to-transparent"
      />

      <EmberAtmosphere variant="projects" />

      {/* Section Title */}
      <div className="relative z-30 mx-auto mb-12 flex w-full max-w-6xl flex-col gap-5 px-5 sm:mb-16 sm:flex-row sm:items-end sm:justify-between sm:px-8 md:pl-24 lg:pl-16">
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.26em] text-[#FF00F5]">
            03 — PROJECTS
          </span>
          <h2
            className="mt-2 font-bold uppercase leading-[0.88] tracking-[-0.03em] text-white"
            style={{
              fontFamily: 'var(--font-condensed)',
              fontSize: 'clamp(2.45rem, 5vw, 4.4rem)',
            }}
          >
            BUILT. TESTED.{' '}
            <span className="bg-gradient-to-r from-[#8F00FF] to-[#FF00F5] bg-clip-text text-transparent">
              CREATED.
            </span>
          </h2>
        </div>
      </div>

      {/* ─── 32×32 WEBGL CURVED INFINITE CAROUSEL ─── */}
      <div className="relative z-10 w-full">
        <div className="relative w-full">
          <CurvedWebGLCarousel
            projects={allProjects}
            filterKey="all"
            viewMode="carousel"
            onActiveChange={setActiveIdx}
            onMovingChange={setIsMoving}
            onPreviewChange={setPreviewActive}
            onOpenProject={setSelectedProject}
            onCardSizeChange={setFrameSize}
          />

          {/* Fixed Center Card Autoplay Preview Slide-Up Overlay (non-blocking) */}
          {activeProject && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 z-15 -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-[10px]"
              style={{
                width: `${frameSize.width}px`,
                height: `${frameSize.height}px`,
              }}
            >
              <div
                className="flex h-full w-full flex-col justify-end bg-gradient-to-t from-[#050505]/85 via-[#050505]/20 to-transparent p-3.5 transition-transform ease-out"
                style={{
                  transitionDuration: `${CAROUSEL_CONFIG.previewSlideMs}ms`,
                  transform:
                    previewActive && !isMoving ? 'translateY(0%)' : 'translateY(102%)',
                }}
              >
                <div className="flex items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-[0.16em] text-white/90">
                  <span className="flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#FF00F5] animate-pulse" />
                    Preview
                  </span>
                  <span className="truncate text-[#D9A7FF]">{activeProject.category}</span>
                </div>
                {/* 4s progress bar matching autoplayHoldMs */}
                <div className="mt-2 h-[2px] w-full overflow-hidden rounded-full bg-white/20">
                  <div
                    key={previewActive ? `play-${activeProject.id}-${activeIdx}` : 'idle'}
                    className="h-full origin-left bg-gradient-to-r from-[#8F00FF] to-[#FF00F5]"
                    style={{
                      width: previewActive && !isMoving ? '100%' : '0%',
                      transitionProperty: 'width',
                      transitionTimingFunction: 'linear',
                      transitionDuration:
                        previewActive && !isMoving
                          ? `${CAROUSEL_CONFIG.autoplayHoldMs}ms`
                          : '0ms',
                    }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Fixed Center 1px Crosshair Frame with Small "+" Corner Marks */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2 scale-100 border border-white/[0.22] opacity-100 transition-all duration-300"
            style={{
              width: `${frameSize.width + 14}px`,
              height: `${frameSize.height + 14}px`,
            }}
          >
            <span className="absolute -left-[6px] -top-[9px] font-mono text-[13px] leading-none text-[#FF00F5]/80">
              +
            </span>
            <span className="absolute -right-[6px] -top-[9px] font-mono text-[13px] leading-none text-[#FF00F5]/80">
              +
            </span>
            <span className="absolute -bottom-[9px] -left-[6px] font-mono text-[13px] leading-none text-[#FF00F5]/80">
              +
            </span>
            <span className="absolute -bottom-[9px] -right-[6px] font-mono text-[13px] leading-none text-[#FF00F5]/80">
              +
            </span>
          </div>
        </div>

        {/* Centered Project Title & Subtitle (Letter-by-letter reveal after settling) */}
        {activeProject && (
          <div className="relative z-30 mx-auto mt-10 flex max-w-xl flex-col items-center px-5 text-center sm:mt-12">
            <AnimatedTitle text={activeProject.title} isMoving={isMoving} />
            <p
              className={`mt-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-[#D9A7FF] transition-all duration-300 ease-out ${
                isMoving ? 'translate-y-1 opacity-0 blur-[4px]' : 'translate-y-0 opacity-100 blur-0'
              }`}
            >
              {activeProject.subtitle}
            </p>
            <button
              type="button"
              onClick={() => setSelectedProject(activeProject)}
              className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[#A855F7]/45 bg-[#120A1E]/75 px-4 py-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-white transition hover:border-[#FF00F5]/75 hover:bg-[#8F00FF]/35"
            >
              <span>Open Project</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
            <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.2em] text-white/35">
              Drag · Wheel · Arrow Keys · Click center card
            </p>
          </div>
        )}
      </div>

      {/* Full Detailed Project Insights Modal */}
      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </section>
  );
}
