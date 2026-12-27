import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Github,
} from 'lucide-react';
import ProjectModal from '../ui/ProjectModal';
import EmberAtmosphere from '../ui/EmberAtmosphere';
import { portfolioData } from '../../data/portfolioData';
import { prefersReducedMotion } from '../../lib/gsapConfig';

const AUTO_SPEED_PX = 108; // smooth continuous right → left flow (px/sec)

function getRibbonLayout(width) {
  if (width < 640) {
    return {
      itemW: 290,
      itemH: 205,
      gap: 10,
      stripW: 4,
      canvasH: 340,
      waveAmp: 46,
    };
  }
  if (width < 1024) {
    return {
      itemW: 410,
      itemH: 280,
      gap: 12,
      stripW: 3,
      canvasH: 450,
      waveAmp: 66,
    };
  }
  return {
    itemW: 510,
    itemH: 340,
    gap: 14,
    stripW: 2,
    canvasH: 540,
    waveAmp: 82,
  };
}

// Broad, sculptural single-cycle Reel Flux wave across the full-bleed filmstrip
// Top and bottom contours bow gracefully together with gentle organic pinch (no choppy ripples).
function sampleReelCurve(screenX, width, waveAmp, phase) {
  const nx = screenX / Math.max(1, width);
  const s = Math.sin(nx * Math.PI * 2.0 + phase);
  const c = Math.cos(nx * Math.PI * 2.0 + phase * 0.72);
  return {
    topOffset: s * waveAmp * 0.82 - c * waveAmp * 0.28,
    bottomOffset: s * waveAmp * 0.52 + c * waveAmp * 0.34,
  };
}

export default function Projects() {
  const projects = portfolioData.projects || [];
  const total = projects.length;

  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const imagesRef = useRef([]);
  const layoutRef = useRef(getRibbonLayout(1280));

  const offsetRef = useRef(0);
  const speedRef = useRef(0);
  const impulseRef = useRef(0);
  const flareScaleRef = useRef(1);
  const isHoveredRef = useRef(false);
  const isInViewRef = useRef(true);
  const isTabActiveRef = useRef(true);
  const modalOpenRef = useRef(false);

  const dragRef = useRef({
    active: false,
    startX: 0,
    lastX: 0,
    lastTime: 0,
    moved: false,
  });

  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedProject, setSelectedProject] = useState(null);
  const [isDraggingUI, setIsDraggingUI] = useState(false);

  const activeProject = projects[activeIndex] || projects[0];
  modalOpenRef.current = Boolean(selectedProject);

  // Preload verified project cover images dynamically
  useEffect(() => {
    const loaded = projects.map((proj) => {
      const src = proj.screenshots?.[0]?.src;
      if (!src) return null;
      const img = new Image();
      img.decoding = 'async';
      img.src = src;
      return img;
    });
    imagesRef.current = loaded;
  }, [projects]);

  // Smooth inertial nudge for Previous / Next controls
  const nudgeBy = useCallback((dir) => {
    const { itemW, gap } = layoutRef.current;
    impulseRef.current += dir * (itemW + gap) * 1.1;
  }, []);

  // Listen for smooth navigation selections from Project Insights cards
  useEffect(() => {
    const onSelectProject = (e) => {
      const targetId = e.detail?.id;
      if (!targetId || total === 0) return;
      const idx = projects.findIndex((p) => p.id === targetId);
      if (idx < 0) return;

      const { itemW, gap } = layoutRef.current;
      const unitW = itemW + gap;
      const loopW = unitW * total;
      const centerX = (canvasRef.current?.clientWidth || window.innerWidth) * 0.5;
      const desiredOffset = (idx * unitW + itemW * 0.5 - centerX + loopW) % loopW;
      let delta = desiredOffset - offsetRef.current;
      if (delta > loopW / 2) delta -= loopW;
      if (delta < -loopW / 2) delta += loopW;
      impulseRef.current = delta;
    };

    window.addEventListener('portfolio:select-project', onSelectProject);
    return () => window.removeEventListener('portfolio:select-project', onSelectProject);
  }, [projects, total]);

  // Main Reel Flux Canvas 2D Optical Refraction Ribbon
  useEffect(() => {
    const sectionEl = sectionRef.current;
    const canvas = canvasRef.current;
    if (!sectionEl || !canvas || total === 0) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const reducedMotion = prefersReducedMotion();
    let width = window.innerWidth;
    let height = layoutRef.current.canvasH;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      layoutRef.current = getRibbonLayout(window.innerWidth);
      width = canvas.parentElement?.clientWidth || window.innerWidth;
      height = layoutRef.current.canvasH;
      dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.5 : 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onVisibility = () => {
      isTabActiveRef.current = !document.hidden;
    };

    resize();
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVisibility);

    const io = new IntersectionObserver(
      ([entry]) => {
        isInViewRef.current = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    io.observe(sectionEl);

    let rafId = 0;
    let lastNow = performance.now();
    let wavePhase = 0.65;

    const drawRibbon = (now) => {
      rafId = requestAnimationFrame(drawRibbon);
      const dt = Math.min((now - lastNow) * 0.001, 0.05);
      lastNow = now;

      if (!isInViewRef.current || !isTabActiveRef.current) return;

      const { itemW, itemH, gap, stripW, waveAmp } = layoutRef.current;
      const unitW = itemW + gap;
      const loopW = unitW * total;

      // Update continuous ribbon motion with smooth inertia & hover pause
      if (!dragRef.current.active) {
        const shouldAuto = !reducedMotion && !isHoveredRef.current && !modalOpenRef.current;
        const targetSpeed = shouldAuto ? AUTO_SPEED_PX : 0;

        if (Math.abs(impulseRef.current) > 1.2) {
          const step = impulseRef.current * Math.min(1, dt * 4.8);
          offsetRef.current += step;
          impulseRef.current -= step;
          speedRef.current += (step / Math.max(dt, 0.008) - speedRef.current) * Math.min(1, dt * 8);
        } else {
          impulseRef.current = 0;
          speedRef.current += (targetSpeed - speedRef.current) * Math.min(1, dt * 4.0);
          offsetRef.current += speedRef.current * dt;
        }
      }

      offsetRef.current = ((offsetRef.current % loopW) + loopW) % loopW;

      // Wave glides subtly with ribbon motion and relaxes flatter when paused/hovered
      const speedNorm = Math.min(1.6, Math.abs(speedRef.current) / AUTO_SPEED_PX);
      wavePhase += (speedRef.current / Math.max(width, 1)) * Math.PI * 1.15 * dt;
      const targetWaveScale = reducedMotion ? 0 : 0.24 + speedNorm * 0.76;
      flareScaleRef.current += (targetWaveScale - flareScaleRef.current) * Math.min(1, dt * 3.6);
      const activeAmp = waveAmp * flareScaleRef.current;

      const baseTop = (height - itemH) * 0.5;
      const centerX = width * 0.5;

      // Sync active project caption to whichever screenshot crosses center
      const centerRibbonPos = (offsetRef.current + centerX) % loopW;
      const centeredIdx = Math.floor(centerRibbonPos / unitW) % total;
      setActiveIndex((prev) => (prev !== centeredIdx ? centeredIdx : prev));

      ctx.clearRect(0, 0, width, height);

      // Draw every visible tiled image slice bowed inside the sculptural full-bleed ribbon
      const startSlot = Math.floor((offsetRef.current - itemW) / unitW);
      const endSlot = Math.ceil((offsetRef.current + width + itemW) / unitW);

      for (let slot = startSlot; slot <= endSlot; slot += 1) {
        const projIdx = ((slot % total) + total) % total;
        const img = imagesRef.current[projIdx];
        const drawX = slot * unitW - offsetRef.current;

        if (drawX + itemW < -10 || drawX > width + 10) continue;

        if (!img || !img.complete || !img.naturalWidth) {
          ctx.fillStyle = '#121010';
          ctx.fillRect(drawX, baseTop, itemW, itemH);
          continue;
        }

        // Compute object-fit: cover crop box
        const imgRatio = img.naturalWidth / img.naturalHeight;
        const boxRatio = itemW / itemH;
        let sxCrop = 0;
        let syCrop = 0;
        let swCrop = img.naturalWidth;
        let shCrop = img.naturalHeight;
        if (imgRatio > boxRatio) {
          swCrop = img.naturalHeight * boxRatio;
          sxCrop = (img.naturalWidth - swCrop) * 0.5;
        } else {
          shCrop = img.naturalWidth / boxRatio;
          syCrop = (img.naturalHeight - shCrop) * 0.5;
        }

        const cols = Math.ceil(itemW / stripW);
        for (let c = 0; c < cols; c += 1) {
          const localX = c * stripW;
          const curW = Math.min(stripW, itemW - localX);
          const screenX = drawX + localX;

          if (screenX + curW < 0 || screenX > width) continue;

          const sample = sampleReelCurve(screenX, width, activeAmp, wavePhase);
          const topY = baseTop + sample.topOffset;
          const bottomY = baseTop + itemH + sample.bottomOffset;
          const destH = Math.max(24, bottomY - topY);

          const srcX = sxCrop + (localX / itemW) * swCrop;
          const srcW = (curW / itemW) * swCrop;

          ctx.drawImage(
            img,
            srcX,
            syCrop,
            srcW,
            shCrop,
            screenX,
            topY,
            curW + 0.55,
            destH
          );
        }
      }

      // Ultra-subtle dark vignette fading only outermost 3% cleanly into #050506
      const edgeW = Math.min(90, width * 0.08);
      const leftFade = ctx.createLinearGradient(0, 0, edgeW, 0);
      leftFade.addColorStop(0, '#050506');
      leftFade.addColorStop(1, 'rgba(5, 5, 6, 0)');
      ctx.fillStyle = leftFade;
      ctx.fillRect(0, 0, edgeW, height);

      const rightFade = ctx.createLinearGradient(width - edgeW, 0, width, 0);
      rightFade.addColorStop(0, 'rgba(5, 5, 6, 0)');
      rightFade.addColorStop(1, '#050506');
      ctx.fillStyle = rightFade;
      ctx.fillRect(width - edgeW, 0, edgeW, height);
    };

    rafId = requestAnimationFrame(drawRibbon);

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [total]);

  // Pointer drag / touch swipe handlers
  const handlePointerDown = (e) => {
    if (total <= 1) return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      lastX: e.clientX,
      lastTime: performance.now(),
      moved: false,
    };
    impulseRef.current = 0;
    setIsDraggingUI(true);
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current.active) return;
    const now = performance.now();
    const dx = e.clientX - dragRef.current.lastX;
    const totalDx = e.clientX - dragRef.current.startX;
    const dt = Math.max(8, now - dragRef.current.lastTime) * 0.001;

    if (Math.abs(totalDx) > 7) dragRef.current.moved = true;

    offsetRef.current -= dx;
    speedRef.current = -dx / dt;

    dragRef.current.lastX = e.clientX;
    dragRef.current.lastTime = now;
  };

  const handlePointerUp = (e) => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    setIsDraggingUI(false);

    if (!dragRef.current.moved && canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const { itemW, gap } = layoutRef.current;
      const unitW = itemW + gap;
      const loopW = unitW * total;
      const ribbonX = (((offsetRef.current + clickX) % loopW) + loopW) % loopW;
      const clickedIdx = Math.floor(ribbonX / unitW) % total;
      const localX = ribbonX % unitW;
      if (localX <= itemW && projects[clickedIdx]) {
        setSelectedProject(projects[clickedIdx]);
      }
    }
  };

  if (total === 0) return null;

  return (
    <section
      id="projects"
      ref={sectionRef}
      className="relative w-full overflow-x-clip bg-[#050506] py-20 sm:py-28"
    >
      {/* Shared Ambient Ember Universe (Projects) */}
      <EmberAtmosphere variant="projects" />

      {/* Subtle warm top separator */}
      <div
        aria-hidden="true"
        className="relative z-10 mx-auto mb-14 h-px max-w-6xl bg-gradient-to-r from-transparent via-[#FF6B2B]/30 to-transparent sm:mb-16"
      />

      {/* Minimalist Top Header + Active Project Title (matching Reel Flux layout) */}
      <div className="relative z-10 mx-auto max-w-6xl px-5 text-center sm:px-8">
        <p className="font-mono text-xs uppercase tracking-[0.26em] text-[#FF7A38]">
          03 — PROJECTS
        </p>
        <h2
          className="mt-2.5 font-bold uppercase leading-[0.88] tracking-[-0.03em] text-white"
          style={{
            fontFamily: 'var(--font-condensed)',
            fontSize: 'clamp(2.5rem, 5.2vw, 4.2rem)',
          }}
        >
          BUILT. TESTED. <span className="text-[#FF6B2B]">CREATED.</span>
        </h2>

        {activeProject && (
          <p
            key={activeProject.id || activeIndex}
            className="mt-5 font-display text-lg font-medium tracking-tight text-white/90 sm:text-xl"
          >
            {activeProject.title}
          </p>
        )}
      </div>

      {/* ─── REEL FLUX OPTICAL EDGE-WARP INFINITE RIBBON ─── */}
      <div
        onMouseEnter={() => {
          isHoveredRef.current = true;
        }}
        onMouseLeave={() => {
          isHoveredRef.current = false;
        }}
        className="relative z-10 mt-2 w-full overflow-hidden sm:mt-3"
      >
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          aria-label="Continuous flowing project gallery — hover to pause, drag to move, click any image for details"
          className={`block w-full select-none ${
            isDraggingUI ? 'cursor-grabbing' : 'cursor-grab'
          }`}
          style={{ touchAction: 'pan-y' }}
        />
      </div>

      {/* ─── CLEAN CENTERED COUNTER, DESCRIPTION & CONTROLS ─── */}
      {activeProject && (
        <div className="relative z-20 mx-auto mt-3 max-w-2xl px-5 text-center sm:mt-4">
          <div className="flex items-center justify-center gap-3 font-mono text-xs uppercase tracking-[0.22em]">
            <span className="text-white/90">
              {String(activeIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
            </span>
            <span className="h-1 w-1 rounded-full bg-[#FF6B2B]" aria-hidden="true" />
            <span className="text-[#FF8A4A]">{activeProject.category}</span>
          </div>

          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#A8A098] sm:text-base">
            {activeProject.tagline || activeProject.description}
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => nudgeBy(-1)}
              aria-label="Previous project"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/[0.14] bg-[#100E0D] text-white transition-colors duration-200 hover:border-[#FF6B2B]/55 hover:text-[#FFA45B]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setSelectedProject(activeProject)}
              className="inline-flex items-center gap-2 rounded-full bg-[#FF6B2B] px-5 py-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0A0807] transition-all duration-300 hover:bg-[#FF8547] hover:shadow-[0_0_24px_rgba(255,107,43,0.45)]"
            >
              <span>View Project</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>

            {activeProject.links?.github && (
              <a
                href={activeProject.links.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/[0.14] bg-[#100E0D]/85 px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#E8E2DC] transition-all duration-300 hover:border-[#FF6B2B]/55 hover:bg-[#FF6B2B]/[0.1] hover:text-white"
              >
                <Github className="h-3.5 w-3.5" />
                <span>GitHub</span>
              </a>
            )}

            <button
              type="button"
              onClick={() => nudgeBy(1)}
              aria-label="Next project"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/[0.14] bg-[#100E0D] text-white transition-colors duration-200 hover:border-[#FF6B2B]/55 hover:text-[#FFA45B]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.22em] text-white/35">
            Hover to pause · Drag or swipe to move · Click any project for details
          </p>
        </div>
      )}

      {/* Full-Screen Project Detail Modal */}
      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </section>
  );
}
