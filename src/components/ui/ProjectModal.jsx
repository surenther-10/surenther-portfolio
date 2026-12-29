import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  ExternalLink,
  Github,
  Users,
  Trophy,
  Briefcase,
  Layers,
  Info,
  ChevronLeft,
  ChevronRight,
  Maximize2,
} from 'lucide-react';
import ProjectVisual from './ProjectVisual';

export default function ProjectModal({ project, onClose }) {
  const [activeShotIndex, setActiveShotIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxClosing, setLightboxClosing] = useState(false);
  const closeTimerRef = useRef(null);

  const screenshots = project?.screenshots || [];
  const totalShots = screenshots.length;
  const activeShot = screenshots[activeShotIndex];

  const closeLightbox = useCallback(() => {
    if (!lightboxOpen || lightboxClosing) return;
    setLightboxClosing(true);
    closeTimerRef.current = window.setTimeout(() => {
      setLightboxOpen(false);
      setLightboxClosing(false);
    }, 220);
  }, [lightboxOpen, lightboxClosing]);

  useEffect(() => {
    setActiveShotIndex(0);
    setLightboxOpen(false);
    setLightboxClosing(false);
  }, [project?.id]);

  useEffect(
    () => () => {
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    },
    []
  );

  const goPrev = useCallback(() => {
    if (totalShots <= 1) return;
    setActiveShotIndex((prev) => (prev - 1 + totalShots) % totalShots);
  }, [totalShots]);

  const goNext = useCallback(() => {
    if (totalShots <= 1) return;
    setActiveShotIndex((prev) => (prev + 1) % totalShots);
  }, [totalShots]);

  // Body scroll lock + keyboard navigation (Escape closes lightbox first, then modal)
  useEffect(() => {
    if (!project) return undefined;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (lightboxOpen) {
          closeLightbox();
        } else {
          onClose();
        }
      } else if (e.key === 'ArrowLeft' && totalShots > 1) {
        e.preventDefault();
        goPrev();
      } else if (e.key === 'ArrowRight' && totalShots > 1) {
        e.preventDefault();
        goNext();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [project, lightboxOpen, totalShots, goPrev, goNext, closeLightbox, onClose]);

  if (!project) return null;

  const hasLive = Boolean(project.links?.live);
  const hasGithub = Boolean(project.links?.github);

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-modal-title"
      >
        {/* Animated Backdrop */}
        <div
          className="animate-modal-backdrop absolute inset-0 bg-black/82 backdrop-blur-md"
          onClick={onClose}
        />

        {/* Animated Modal Panel */}
        <div className="animate-modal-panel relative z-10 max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-white/[0.11] bg-[#0B1018] shadow-[0_40px_120px_rgba(0,0,0,0.92),0_0_40px_rgba(192,132,252,0.08)]">
          {/* Top close button */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="absolute right-4 top-4 z-30 flex h-9 w-9 items-center justify-center rounded-full border border-white/[0.15] bg-[#060A10]/85 text-white/85 backdrop-blur-md transition-colors hover:border-white/35 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>

          {/* Featured Image / Gallery Stage */}
          <div className="border-b border-white/[0.08] bg-[#070B12] p-4 sm:p-5">
            {activeShot?.src ? (
              <div className="group/stage relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-white/[0.09] bg-[#05080D] transition-colors duration-300 hover:border-[#C084FC]/40 hover:shadow-[0_0_28px_rgba(94,200,190,0.12)]">
                {/* Main clickable image opening lightbox */}
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  aria-label={`Expand ${activeShot.caption || project.title} in fullscreen view`}
                  className="flex h-full w-full cursor-zoom-in items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#74D3C9]"
                >
                  <img
                    key={activeShot.src}
                    src={activeShot.src}
                    alt={activeShot.caption || `${project.title} screenshot`}
                    className="animate-image-fade max-h-full max-w-full object-contain"
                  />
                </button>

                {/* Prev / Next Gallery Arrows */}
                {totalShots > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        goPrev();
                      }}
                      aria-label="Previous image"
                      className="absolute left-3 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/[0.14] bg-[#060A10]/82 text-white/85 backdrop-blur-md transition hover:border-[#74D3C9]/55 hover:bg-[#0D1622] hover:text-white"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        goNext();
                      }}
                      aria-label="Next image"
                      className="absolute right-3 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/[0.14] bg-[#060A10]/82 text-white/85 backdrop-blur-md transition hover:border-[#74D3C9]/55 hover:bg-[#0D1622] hover:text-white"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </>
                )}

                {/* Bottom Overlay Bar: counter + expand cue */}
                <div className="pointer-events-none absolute bottom-3 left-3 right-3 z-10 flex items-center justify-between gap-2">
                  <span className="rounded-full border border-white/[0.12] bg-[#060A10]/82 px-3 py-1 font-mono text-[11px] tracking-wider text-white/90 backdrop-blur-md">
                    {activeShotIndex + 1} / {totalShots}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.12] bg-[#060A10]/82 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#D1D5DB] backdrop-blur-md transition group-hover/stage:border-[#74D3C9]/40 group-hover/stage:text-[#74D3C9]">
                    <Maximize2 className="h-3 w-3" />
                    <span>Expand</span>
                  </span>
                </div>
              </div>
            ) : (
              <div className="relative aspect-[16/8] w-full overflow-hidden rounded-2xl border border-white/[0.08]">
                <ProjectVisual visualKey={project.visualKey} />
              </div>
            )}

            {/* Horizontal Thumbnail Gallery */}
            {totalShots > 1 && (
              <div
                role="tablist"
                aria-label={`${project.title} image thumbnails`}
                className="no-scrollbar mt-3.5 flex items-center gap-2.5 overflow-x-auto pb-1"
              >
                {screenshots.map((shot, idx) => {
                  const isActive = idx === activeShotIndex;
                  return (
                    <button
                      key={shot.src}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={`View image ${idx + 1} of ${totalShots}`}
                      onClick={() => setActiveShotIndex(idx)}
                      className={`group/thumb relative h-14 w-24 shrink-0 overflow-hidden rounded-xl border bg-[#05080D] transition-all duration-200 sm:h-16 sm:w-28 ${
                        isActive
                          ? 'border-[#74D3C9]/80 opacity-100 ring-2 ring-[#74D3C9]/20'
                          : 'border-white/[0.1] opacity-55 hover:border-[#D9B4F8]/50 hover:opacity-95'
                      }`}
                    >
                      <img
                        src={shot.src}
                        alt={shot.caption || `${project.title} thumbnail ${idx + 1}`}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover/thumb:scale-105"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Modal Body */}
          <div className="p-6 sm:p-8">
            <span className="inline-flex rounded-full border border-white/[0.1] bg-white/[0.04] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#74D3C9]">
              {project.category}
            </span>

            <h3
              id="project-modal-title"
              className="mt-4 font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl"
            >
              {project.title} – {project.subtitle}
            </h3>

            {/* Description */}
            <p className="mt-4 text-sm leading-relaxed text-[#A1A7B3] sm:text-base">
              {project.summary}
            </p>

            {/* Achievement Callout (HearUs) */}
            {project.achievement && (
              <div className="mt-5 flex items-start gap-3 rounded-2xl border border-[#D9B4F8]/25 bg-[#C084FC]/[0.07] px-4 py-3.5 text-sm text-[#EDE9FE]">
                <Trophy className="mt-0.5 h-4 w-4 shrink-0 text-[#D9B4F8]" />
                <span>{project.achievement}</span>
              </div>
            )}

            {/* Team / Contribution Info */}
            {(project.teamInfo || project.contribution) && (
              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {project.contribution && (
                  <div className="flex items-start gap-3 rounded-xl border border-white/[0.08] bg-white/[0.02] px-4 py-3 text-sm text-[#CBD5E1]">
                    <Briefcase className="mt-0.5 h-4 w-4 shrink-0 text-[#74D3C9]" />
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/45">
                        Contribution
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[#CBD5E1] sm:text-sm">
                        {project.contribution}
                      </p>
                    </div>
                  </div>
                )}
                {project.teamInfo && (
                  <div className="flex items-start gap-3 rounded-xl border border-white/[0.08] bg-white/[0.02] px-4 py-3 text-sm text-[#CBD5E1]">
                    <Users className="mt-0.5 h-4 w-4 shrink-0 text-[#D9B4F8]" />
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/45">
                        Team
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[#CBD5E1] sm:text-sm">
                        {project.teamInfo}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Key Features / Key Areas */}
            {project.highlights?.length > 0 && (
              <div className="mt-6">
                <h4 className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/45">
                  {project.featuresLabel || 'Key Features'}
                </h4>
                <ul className="mt-3 grid grid-cols-1 gap-2.5 text-sm text-[#CBD5E1] sm:grid-cols-2">
                  {project.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 rounded-xl border border-white/[0.06] bg-[#080D14]/60 px-3.5 py-2.5"
                    >
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#74D3C9]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Status Clarification Note (CitiSphere) */}
            {project.statusNote && (
              <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-white/[0.08] bg-white/[0.02] px-4 py-3 text-xs leading-relaxed text-[#94A0AD]">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#F0B6D9]" />
                <span>{project.statusNote}</span>
              </div>
            )}

            {/* Technology Badges */}
            {project.technologies?.length > 0 && (
              <div className="mt-6">
                <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-white/45">
                  <Layers className="h-3.5 w-3.5 text-[#74D3C9]" />
                  <span>Technology Stack</span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {project.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-lg border border-white/[0.09] bg-[#080D14]/75 px-3 py-1 font-mono text-xs text-[#E2E8F0]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Actions Row */}
            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-6">
              <div className="flex flex-wrap gap-3">
                {hasGithub && (
                  <a
                    href={project.links.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-medium text-[#05080D] shadow-[0_0_24px_rgba(116,211,201,0.14)] transition hover:bg-[#EAF8F6]"
                  >
                    <Github className="h-4 w-4" />
                    View on GitHub
                  </a>
                )}
                {hasLive && (
                  <a
                    href={project.links.live}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 py-2.5 text-sm font-medium text-white transition hover:border-[#5EC8BE]/45 hover:bg-white/[0.08]"
                  >
                    <ExternalLink className="h-4 w-4" />
                    Live Demo
                  </a>
                )}
              </div>

              <button
                type="button"
                onClick={onClose}
                className="rounded-full border border-white/12 px-5 py-2 text-sm font-medium text-[#CBD5E1] transition hover:border-white/25 hover:text-white"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen Lightbox View — portaled to document.body above every stacking context */}
      {lightboxOpen &&
        activeShot?.src &&
        createPortal(
          <div
            className={`fixed inset-0 z-[10000] flex flex-col items-center justify-center p-4 transition-opacity duration-200 ease-out sm:p-6 ${
              lightboxClosing ? 'opacity-0' : 'opacity-100'
            }`}
            role="dialog"
            aria-modal="true"
            aria-label={`${project.title} image lightbox`}
          >
            <div
              className="animate-modal-backdrop absolute inset-0 bg-[#030508]/95 backdrop-blur-xl"
              onClick={closeLightbox}
            />

            <button
              type="button"
              onClick={closeLightbox}
              aria-label="Close fullscreen image"
              className="fixed right-4 top-4 z-30 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-[#0B1018]/90 text-white/90 shadow-lg transition hover:border-[#8F00FF]/70 hover:text-white sm:right-6 sm:top-6"
            >
              <X className="h-5 w-5" />
            </button>

            {totalShots > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    goPrev();
                  }}
                  aria-label="Previous image"
                  className="fixed left-3 top-1/2 z-30 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-[#0B1018]/90 text-white/90 shadow-lg transition hover:border-[#8F00FF]/70 hover:text-white sm:left-6"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    goNext();
                  }}
                  aria-label="Next image"
                  className="fixed right-3 top-1/2 z-30 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-[#0B1018]/90 text-white/90 shadow-lg transition hover:border-[#8F00FF]/70 hover:text-white sm:right-6"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}

            <div
              className={`relative z-20 flex flex-col items-center gap-3 transition-all duration-200 ease-out ${
                lightboxClosing ? 'scale-90 opacity-0' : 'animate-modal-panel scale-100 opacity-100'
              }`}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Explicit viewport bounds so even smaller screenshots expand to ~85–90vw × up to 85vh cleanly */}
              <div className="flex h-[82vh] w-[90vw] items-center justify-center sm:h-[85vh] sm:w-[88vw]">
                <img
                  key={activeShot.src}
                  src={activeShot.src}
                  alt={activeShot.caption || `${project.title} full view`}
                  className="animate-image-fade h-full w-full rounded-2xl object-contain drop-shadow-[0_32px_100px_rgba(0,0,0,0.92)]"
                />
              </div>

              <div className="flex items-center gap-3 rounded-full border border-white/[0.14] bg-[#0B1018]/90 px-4 py-1.5 font-mono text-xs text-[#E2E8F0] backdrop-blur-md">
                <span>{activeShot.caption || project.title}</span>
                <span aria-hidden="true" className="text-white/30">
                  ·
                </span>
                <span className="text-[#D9A7FF]">
                  {activeShotIndex + 1} / {totalShots}
                </span>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
