import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  FolderGit2,
  Trophy,
  FileCode2,
  Palette,
  Braces,
  Cpu,
  Coffee,
  Server,
  Layers,
  Table2,
  GitBranch,
  Github,
  AppWindow,
  Sparkles,
  HardDrive,
} from 'lucide-react';
import EmberAtmosphere from '../ui/EmberAtmosphere';
import SkillsParticlePortrait from '../ui/SkillsParticlePortrait';
import TechBrandLogo from '../ui/TechBrandLogo';

const SCRAMBLE_GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#';

function KineticText({ text, className = '', role = 'heading' }) {
  return (
    <span className={className} aria-label={text}>
      {text.split('').map((ch, i) => (
        <span
          key={`${ch}-${i}`}
          data-kinetic={role}
          data-char={ch}
          aria-hidden="true"
          className="inline-block will-change-transform"
        >
          {ch === ' ' ? '\u00A0' : ch}
        </span>
      ))}
    </span>
  );
}
import { portfolioData } from '../../data/portfolioData';
import { gsap, ScrollTrigger, prefersReducedMotion } from '../../lib/gsapConfig';

const previewTechs = [
  'HTML',
  'CSS',
  'JAVASCRIPT',
  'JAVA',
  'PHP',
  'MYSQL',
  'GIT',
  'GITHUB',
];

const editorialPanels = [
  {
    num: '01',
    label: '01 — FRONTEND',
    heading: 'BUILDING THE',
    headingAccent: 'WEB.',
    description: 'Web structure, styling and interactivity.',
    bgWord: 'FRONTEND',
    items: [{ name: 'HTML' }, { name: 'CSS' }, { name: 'JavaScript' }],
  },
  {
    num: '02',
    label: '02 — PROGRAMMING LANGUAGES',
    heading: 'LOGIC BEHIND',
    headingAccent: 'THE EXPERIENCE.',
    description: 'Core programming languages and server-side development.',
    bgWord: 'LANGUAGES',
    items: [{ name: 'C' }, { name: 'Java' }, { name: 'PHP' }, { name: 'CodeIgniter 4' }],
  },
  {
    num: '03',
    label: '03 — DATABASE',
    heading: 'POWERING THE',
    headingAccent: 'DATA.',
    description: 'Relational database management and data storage.',
    bgWord: 'DATABASE',
    items: [{ name: 'MySQL' }],
  },
  {
    num: '04',
    label: '04 — TOOLS & PLATFORMS',
    heading: 'TOOLS THAT',
    headingAccent: 'BUILD.',
    description: 'Version control and development environments.',
    bgWord: 'WORKFLOW',
    items: [
      { name: 'Git' },
      { name: 'GitHub' },
      { name: 'VS Code' },
      { name: 'IntelliJ IDEA' },
      { name: 'XAMPP' },
    ],
  },
];

export default function Skills() {
  const sectionRef = useRef(null);
  const pinWrapRef = useRef(null);
  const introLayerRef = useRef(null);
  const introHeadingRef = useRef(null);
  const introGhost1Ref = useRef(null);
  const introGhost2Ref = useRef(null);
  const introRibbonRef = useRef(null);
  const trackWrapRef = useRef(null);
  const trackRef = useRef(null);
  const progressBarRef = useRef(null);
  const bgWordsRef = useRef([]);
  const introPortraitRef = useRef(null);
  const panelElsRef = useRef([]);
  const mobilePanelRefs = useRef([]);
  const lastKineticIdxRef = useRef(-1);
  const [activeIndex, setActiveIndex] = useState(-1); // -1 = intro scene, 0..3 = panels
  const [hoveredPanel, setHoveredPanel] = useState(-1);
  const [useHorizontalPin, setUseHorizontalPin] = useState(false);

  const handleHeadingMove = (e, pIdx) => {
    if (prefersReducedMotion()) return;
    const fine = window.matchMedia('(pointer: fine) and (hover: hover)').matches;
    if (!fine) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const nx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width - 0.5) * 2));
    const ny = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height - 0.5) * 2));

    // Keep heading & label pixel-locked; only shift the faint background watermark
    const bgNode = bgWordsRef.current[pIdx];
    if (bgNode) {
      bgNode.style.setProperty('--bg-px', `${(-nx * 22).toFixed(1)}px`);
      bgNode.style.setProperty('--bg-py', `${(-ny * 10).toFixed(1)}px`);
    }
  };

  const handleHeadingLeave = (e, pIdx) => {
    setHoveredPanel((prev) => (prev === pIdx ? -1 : prev));
    const bgNode = bgWordsRef.current[pIdx];
    if (bgNode) {
      bgNode.style.setProperty('--bg-px', '0px');
      bgNode.style.setProperty('--bg-py', '0px');
    }
  };

  useEffect(() => {
    // Only use Skills' internal horizontal pin on tablet widths (768–1023px);
    const mq = window.matchMedia('(min-width: 768px)');
    const update = () => setUseHorizontalPin(mq.matches && !prefersReducedMotion());
    update();
    mq.addEventListener?.('change', update);
    return () => mq.removeEventListener?.('change', update);
  }, []);

  // Desktop & Tablet: One unified pinned scene (Opening Intro → Morph → Horizontal Track)
  useEffect(() => {
    if (!useHorizontalPin) return undefined;
    const pinWrap = pinWrapRef.current;
    const track = trackRef.current;
    if (!pinWrap || !track) return undefined;

    const totalPanels = editorialPanels.length;

    const ctx = gsap.context(() => {
      const getMaxX = () => Math.max(0, track.scrollWidth - window.innerWidth);
      const introFraction = 0.22; // 0..0.22 transforms intro into panel 01

      // Cache each panel's heading characters & deterministic scatter vectors ONCE
      const panelHeadingChars = editorialPanels.map((_, pIdx) => {
        const panelEl = panelElsRef.current[pIdx];
        if (!panelEl) return [];
        return Array.from(panelEl.querySelectorAll('[data-kinetic="heading"]')).map((node, ci) => {
          const seed = Math.sin(ci * 12.9898 + pIdx * 78.233);
          return {
            node,
            ox: Math.cos(seed * 6.28) * 32,
            oy: Math.sin(seed * 9.14) * 26,
            rot: (seed % 1) * 18 - 9,
            sc: 0.84 + Math.abs(seed % 0.24),
          };
        });
      });

      const applyContinuousScrollState = (p) => {
        const hp = Math.max(0, Math.min(1, (p - introFraction) / (1 - introFraction)));
        const currentPos = hp * (totalPanels - 1);

        // 1. Background category words: ALWAYS visible, smoothly brighter when active
        bgWordsRef.current.forEach((node, i) => {
          if (!node) return;
          const delta = currentPos - i;
          const dist = Math.abs(delta);
          const focus = Math.max(0, 1 - Math.min(1, dist));
          const offset = delta * -95;
          const op = 0.36 + focus * 0.64;
          node.style.transform = `translate3d(${offset.toFixed(1)}px, -50%, 0)`;
          node.style.opacity = op.toFixed(3);
        });

        // 2. Continuous scrub-linked kinetic character settlement (zero sudden jumps!)
        panelHeadingChars.forEach((chars, i) => {
          const dist = Math.abs(currentPos - i);
          const raw = Math.min(1, Math.max(0, dist / 0.82));
          const e = raw * raw * (3 - 2 * raw); // smoothstep 0 (centered sharp) -> 1 (scattered)

          chars.forEach((c) => {
            if (e < 0.002) {
              c.node.style.transform = 'translate3d(0px, 0px, 0px) rotate(0deg) scale(1)';
              c.node.style.opacity = '1';
            } else {
              const x = (c.ox * e).toFixed(1);
              const y = (c.oy * e).toFixed(1);
              const r = (c.rot * e).toFixed(1);
              const s = (1 + (c.sc - 1) * e).toFixed(3);
              const op = (1 - e * 0.55).toFixed(3);
              c.node.style.transform = `translate3d(${x}px, ${y}px, 0px) rotate(${r}deg) scale(${s})`;
              c.node.style.opacity = op;
            }
          });
        });
      };

      const tl = gsap.timeline({
        scrollTrigger: {
          id: 'skills-horizontal-pin',
          trigger: pinWrap,
          start: 'top top',
          end: () => `+=${Math.round(window.innerHeight * 0.95 + getMaxX() * 1.08)}`,
          pin: true,
          pinSpacing: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          refreshPriority: 1,
          onUpdate: (self) => {
            const p = self.progress;

            if (progressBarRef.current) {
              progressBarRef.current.style.transform = `scaleX(${Math.max(0.05, p).toFixed(4)})`;
            }

            if (p < introFraction * 0.72) {
              setActiveIndex((prev) => (prev !== -1 ? -1 : prev));
            } else {
              const hp = Math.max(0, Math.min(1, (p - introFraction) / (1 - introFraction)));
              const idx = Math.min(totalPanels - 1, Math.round(hp * (totalPanels - 1)));
              setActiveIndex((prev) => (prev !== idx ? idx : prev));
            }

            applyContinuousScrollState(p);
          },
        },
      });

      // Initialize state cleanly at progress 0
      applyContinuousScrollState(0);

      // Entry 3D depth emerge as viewer arrives from About (reversible, zero pin conflict)
      gsap.fromTo(
        introHeadingRef.current,
        { z: -160, scale: 0.92, opacity: 0.22 },
        {
          z: 0,
          scale: 1,
          opacity: 1,
          ease: 'power2.out',
          scrollTrigger: {
            id: 'skills-3d-entry-heading',
            trigger: pinWrap,
            start: 'top 90%',
            end: 'top 8%',
            scrub: 0.85,
          },
        }
      );
      gsap.fromTo(
        introRibbonRef.current,
        { z: -110, y: 18, opacity: 0.18 },
        {
          z: 0,
          y: 0,
          opacity: 1,
          ease: 'power2.out',
          scrollTrigger: {
            id: 'skills-3d-entry-ribbon',
            trigger: pinWrap,
            start: 'top 84%',
            end: 'top 4%',
            scrub: 0.85,
          },
        }
      );
      gsap.fromTo(
        introPortraitRef.current,
        { z: -120, scale: 0.86, opacity: 0.35 },
        {
          z: 0,
          scale: 1,
          opacity: 1,
          ease: 'power2.out',
          scrollTrigger: {
            id: 'skills-3d-entry-sphere',
            trigger: pinWrap,
            start: 'top 92%',
            end: 'top 6%',
            scrub: 0.85,
          },
        }
      );

      // Phase 1 (0 -> 0.22): Fly straight through the particle sphere in 3D space as Skills emerges
      tl.fromTo(
        introHeadingRef.current,
        { y: 0, z: 0, scale: 1, opacity: 1 },
        { y: -42, z: -140, scale: 0.86, opacity: 0, duration: 0.18, ease: 'power2.inOut' },
        0
      )
        .fromTo(
          introPortraitRef.current,
          { x: 0, z: 0, scale: 1, opacity: 1, filter: 'blur(0px)' },
          { x: 24, z: 260, scale: 2.35, opacity: 0, filter: 'blur(6px)', duration: 0.18, ease: 'power2.in' },
          0
        )
        .fromTo(
          introGhost1Ref.current,
          { xPercent: 0 },
          { xPercent: -12, duration: 0.26, ease: 'none' },
          0
        )
        .fromTo(
          introGhost2Ref.current,
          { xPercent: 0 },
          { xPercent: 10, duration: 0.26, ease: 'none' },
          0
        )
        .fromTo(
          introRibbonRef.current,
          { x: 0, opacity: 1 },
          { x: -120, opacity: 0, duration: 0.17, ease: 'power2.inOut' },
          0
        )
        .fromTo(
          introLayerRef.current,
          { opacity: 1, pointerEvents: 'auto' },
          { opacity: 0, pointerEvents: 'none', duration: 0.08, ease: 'power1.out' },
          0.16
        )
        .fromTo(
          trackWrapRef.current,
          { opacity: 0, z: -240, scale: 0.88, x: 48 },
          { opacity: 1, z: 0, scale: 1, x: 0, duration: 0.18, ease: 'power2.out' },
          0.1
        )
        // Phase 2 (0.22 -> 1.0): Scrub-controlled Horizontal Showcase (01 -> 04)
        .to(
          track,
          {
            x: () => -getMaxX(),
            duration: 0.78,
            ease: 'none',
          },
          0.22
        );
    }, pinWrap);

    const refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 160);

    return () => {
      window.clearTimeout(refreshTimer);
      ctx.revert();
    };
  }, [useHorizontalPin]);

  // Desktop horizontal showcase: smooth staggered card entrance only (heading chars are scrubbed above!)
  useEffect(() => {
    if (!useHorizontalPin || prefersReducedMotion()) return undefined;
    if (activeIndex < 0 || activeIndex === lastKineticIdxRef.current) return undefined;
    lastKineticIdxRef.current = activeIndex;

    const panelEl = panelElsRef.current[activeIndex];
    if (!panelEl) return undefined;

    const techCards = Array.from(panelEl.querySelectorAll('[data-skill-card]'));
    if (techCards.length) {
      gsap.fromTo(
        techCards,
        { y: 22, opacity: 0, scale: 0.92 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.48,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform',
        }
      );
    }
    return undefined;
  }, [activeIndex, useHorizontalPin]);

  // Mobile vertical layout: reversible ScrollTrigger scrub kinetic assembly
  useEffect(() => {
    if (useHorizontalPin || prefersReducedMotion()) return undefined;
    const panels = mobilePanelRefs.current.filter(Boolean);
    if (!panels.length) return undefined;

    const ctx = gsap.context(() => {
      panels.forEach((panel, pIdx) => {
        const headingChars = panel.querySelectorAll('[data-kinetic="heading"]');
        const techCards = panel.querySelectorAll('[data-skill-card]');

        if (headingChars.length) {
          gsap.fromTo(
            headingChars,
            {
              x: (i) => Math.cos(i * 2.1 + pIdx) * 26,
              y: (i) => Math.sin(i * 3.3 + pIdx) * 22,
              rotation: (i) => ((i % 2 === 0 ? -1 : 1) * (8 + (i % 5) * 2)),
              scale: 0.82,
              opacity: 0,
            },
            {
              x: 0,
              y: 0,
              rotation: 0,
              scale: 1,
              opacity: 1,
              stagger: { each: 0.03, from: 'random' },
              ease: 'power3.out',
              scrollTrigger: {
                trigger: panel,
                start: 'top 86%',
                end: 'top 42%',
                scrub: 1,
              },
            }
          );
        }

        if (techCards.length) {
          gsap.fromTo(
            techCards,
            { y: 18, opacity: 0, scale: 0.94 },
            {
              y: 0,
              opacity: 1,
              scale: 1,
              stagger: 0.08,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: panel,
                start: 'top 76%',
                end: 'top 38%',
                scrub: 1,
              },
            }
          );
        }
      });
    });

    return () => ctx.revert();
  }, [useHorizontalPin]);

  const currentCounter =
    activeIndex < 0
      ? 'INTRO'
      : `${String(activeIndex + 1).padStart(2, '0')} / ${String(editorialPanels.length).padStart(2, '0')}`;

  return (
    <section
      id="skills"
      ref={sectionRef}
      className="relative z-10 isolate w-full overflow-x-clip bg-[#050505]"
    >
      {/* Shared Ambient Ember Universe (Skills) */}
      <EmberAtmosphere variant="skills" />

      {/* Subtle warm top seam */}
      <div
        aria-hidden="true"
        className="relative z-10 mx-auto h-px max-w-6xl bg-gradient-to-r from-transparent via-[#8F00FF]/30 to-transparent"
      />

      {useHorizontalPin ? (
        /* ─── DESKTOP & TABLET: ONE CONNECTED PINNED EXPERIENCE ─── */
        <div
          ref={pinWrapRef}
          className="relative z-10 h-screen w-full overflow-hidden border-b border-white/[0.06]"
          style={{ perspective: '1400px', transformStyle: 'preserve-3d' }}
        >
          {/* Persistent top counter (no duplicate category label) */}
          <div className="pointer-events-none absolute inset-x-0 top-20 z-30 mx-auto flex max-w-7xl items-center justify-end px-8 md:pl-28 lg:px-20 lg:pl-28">
            <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-white/55">
              {currentCounter}
            </span>
          </div>

          {/* ── OPENING SCENE (morphs seamlessly into Panel 01 on scroll) ── */}
          <div
            ref={introLayerRef}
            className="absolute inset-0 z-20 flex flex-col justify-center overflow-hidden px-8 md:pl-28 lg:px-20 lg:pl-28"
          >
            {/* Enormous faint background typography with differential parallax */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex select-none flex-col justify-center gap-1 overflow-hidden"
            >
              <p
                ref={introGhost1Ref}
                className="whitespace-nowrap font-bold uppercase leading-[0.82] tracking-[-0.04em] text-white/[0.03]"
                style={{
                  fontFamily: 'var(--font-condensed)',
                  fontSize: 'clamp(5.8rem, 17vw, 16rem)',
                }}
              >
                TECHNOLOGY · DEVELOPMENT
              </p>
              <p
                ref={introGhost2Ref}
                className="-ml-14 whitespace-nowrap font-bold uppercase leading-[0.82] tracking-[-0.04em] text-[#8F00FF]/[0.034]"
                style={{
                  fontFamily: 'var(--font-condensed)',
                  fontSize: 'clamp(5.8rem, 17vw, 16rem)',
                }}
              >
                PROGRAMMING · SYSTEMS
              </p>
            </div>

            <div className="relative z-10 mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
              {/* LEFT — Capabilities heading, description & preview ribbon */}
              <div className="lg:col-span-7">
                <div ref={introHeadingRef}>
                  <div className="mb-5 flex items-center gap-3 font-mono text-xs uppercase tracking-[0.26em] text-[#FF00F5]">
                    <span>02 — CAPABILITIES</span>
                  </div>

                  <h2
                    className="font-bold uppercase leading-[0.88] tracking-[-0.03em] text-[#8F00FF]"
                    style={{
                      fontFamily: 'var(--font-condensed)',
                      fontSize: 'clamp(3.1rem, 6.8vw, 6.1rem)',
                    }}
                  >
                    WHAT I WORK WITH.
                  </h2>

                  <div
                    aria-hidden="true"
                    className="mt-6 h-px w-full max-w-xl bg-gradient-to-r from-[#8F00FF] via-[#E599FF]/35 to-transparent"
                  />

                  <p className="mt-5 max-w-xl text-base leading-relaxed text-[#A8A098] sm:text-lg">
                    A collection of programming languages, web technologies, databases and
                    developer tools used across my technical projects.
                  </p>
                </div>

                {/* Clean editorial technology preview ribbon linking directly to showcase */}
                <div ref={introRibbonRef} className="mt-9 border-t border-white/[0.08] pt-5">
                  <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.24em] text-[#FF00F5]/85">
                    Preview · Scroll to explore
                  </p>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                    {previewTechs.map((tech, i) => (
                      <span key={tech} className="inline-flex items-center gap-4">
                        <span
                          className="font-semibold uppercase tracking-[0.04em] text-white/85"
                          style={{
                            fontFamily: 'var(--font-condensed)',
                            fontSize: 'clamp(1.15rem, 1.9vw, 1.6rem)',
                          }}
                        >
                          {tech}
                        </span>
                        {i < previewTechs.length - 1 && (
                          <span
                            aria-hidden="true"
                            className="h-1.5 w-1.5 rounded-full bg-[#8F00FF]"
                          />
                        )}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* RIGHT — Interactive monochrome stipple portrait (fades out cleanly before Frontend enters) */}
              <div
                ref={introPortraitRef}
                className="mx-auto h-[420px] w-full max-w-[440px] will-change-[transform,opacity] sm:h-[500px] lg:col-span-5 lg:h-[620px] lg:max-w-none"
              >
                <SkillsParticlePortrait />
              </div>
            </div>
          </div>

          {/* ── HORIZONTAL TECHNOLOGY SHOWCASE TRACK ── */}
          <div
            ref={trackWrapRef}
            className="absolute inset-0 z-10 flex items-center will-change-[transform,opacity]"
            style={{ opacity: 0 }}
          >
            <div
              ref={trackRef}
              className="flex h-full w-max items-center will-change-transform"
            >
              {editorialPanels.map((panel, pIdx) => (
                <div
                  key={panel.num}
                  ref={(node) => {
                    panelElsRef.current[pIdx] = node;
                  }}
                  className="editorial-skill-panel relative flex h-full w-screen shrink-0 items-center overflow-hidden px-8 sm:px-14 md:pl-28 lg:px-20 lg:pl-28"
                >
                  {/* Always-visible oversized background category word (scroll-reactive opacity, no hover needed) */}
                  <div
                    ref={(node) => {
                      bgWordsRef.current[pIdx] = node;
                    }}
                    aria-hidden="true"
                    className="pointer-events-none absolute left-10 top-1/2 select-none whitespace-nowrap font-bold uppercase leading-none tracking-[-0.02em] text-[#A855F7]/[0.14] will-change-[transform,opacity]"
                    style={{
                      fontFamily: 'var(--font-condensed)',
                      fontSize: 'clamp(8rem, 21vw, 20rem)',
                      transform: 'translate3d(0, -50%, 0)',
                      opacity: pIdx === 0 ? 1 : 0.36,
                    }}
                  >
                    {panel.bgWord}
                  </div>

                  {/* Soft warm orange depth glow */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute right-[16%] top-1/2 h-[360px] w-[360px] -translate-y-1/2 rounded-full bg-[#8F00FF]/[0.065] blur-[140px]"
                  />

                  {/* Consistent Two-Column Composition Across All Four Categories */}
                  <div className="relative z-10 mx-auto grid w-full max-w-6xl grid-cols-12 items-center gap-12 lg:gap-16">
                    {/* LEFT: Category Number, Label, Bold Heading & Description */}
                    <div className="col-span-5 flex flex-col items-start text-left">
                      <span className="block font-mono text-xs uppercase tracking-[0.24em] text-[#FF00F5]">
                        {panel.label}
                      </span>

                      <h3
                        onMouseEnter={() => setHoveredPanel(pIdx)}
                        onMouseMove={(e) => handleHeadingMove(e, pIdx)}
                        onMouseLeave={(e) => handleHeadingLeave(e, pIdx)}
                        className="group/heading mt-4 block w-full cursor-default font-bold uppercase leading-[0.9] tracking-[-0.025em] text-[#8F00FF] transition-[filter] duration-300 ease-out hover:drop-shadow-[0_0_24px_rgba(143, 0, 255, 0.34)]"
                        style={{
                          fontFamily: 'var(--font-condensed)',
                          fontSize: 'clamp(2.55rem, 4.4vw, 4.3rem)',
                        }}
                      >
                        <span className="block md:whitespace-nowrap">
                          <KineticText text={panel.heading} role="heading" />
                        </span>
                        <span className="mt-1 block transition-colors duration-300 ease-out group-hover/heading:text-[#E599FF] md:whitespace-nowrap">
                          <KineticText text={panel.headingAccent} role="heading" />
                        </span>
                      </h3>

                      <div
                        aria-hidden="true"
                        className="mt-6 h-[2px] w-24 bg-gradient-to-r from-[#8F00FF] to-[#E599FF]/25"
                      />

                      <p className="mt-5 max-w-sm text-sm leading-relaxed text-[#A8A098] sm:text-base">
                        {panel.description}
                      </p>
                    </div>

                    {/* RIGHT: Modern Compact Technology Card Grid with Official Brand Logos */}
                    <div className="col-span-7">
                      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
                        {panel.items.map((tech) => (
                          <div
                            key={tech.name}
                            data-skill-card
                            className="skill-tech-card flex aspect-[5/4] flex-col items-center justify-center gap-3.5 rounded-2xl border border-white/[0.09] bg-[#120F18]/75 p-5 text-center backdrop-blur-xl"
                          >
                            <div className="skill-tech-logo flex h-12 w-12 items-center justify-center">
                              <TechBrandLogo name={tech.name} className="h-11 w-11" />
                            </div>
                            <span className="font-display text-sm font-medium tracking-tight text-white/95 sm:text-[15px]">
                              {tech.name}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Subtle vertical divider between panels */}
                  {pIdx < editorialPanels.length - 1 && (
                    <div
                      aria-hidden="true"
                      className="absolute right-0 top-[20%] h-[60%] w-px bg-gradient-to-b from-transparent via-white/[0.1] to-transparent"
                    />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Persistent bottom orange progress rail */}
          <div className="pointer-events-none absolute inset-x-0 bottom-8 z-30 mx-auto flex max-w-7xl items-center gap-5 px-8 md:pl-28 lg:px-20 lg:pl-28">
            <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-white/45">
              Scroll to explore
            </span>
            <div className="relative h-[2px] flex-1 overflow-hidden rounded-full bg-white/[0.1]">
              <div
                ref={progressBarRef}
                className="h-full w-full origin-left rounded-full bg-gradient-to-r from-[#8F00FF] via-[#FF00F5] to-[#E599FF]"
                style={{ transform: 'scaleX(0.05)' }}
              />
            </div>
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/45">
              04 Categories
            </span>
          </div>
        </div>
      ) : (
        /* ─── MOBILE & REDUCED-MOTION: Clean Touch-Friendly Vertical Editorial Layout ─── */
        <div className="relative z-10 border-b border-white/[0.06] px-5 py-20 sm:px-8">
          <div className="mb-14">
            <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#FF00F5]">
              02 — CAPABILITIES
            </span>
            <h2
              className="mt-4 font-bold uppercase leading-[0.88] tracking-[-0.03em] text-[#8F00FF]"
              style={{
                fontFamily: 'var(--font-condensed)',
                fontSize: 'clamp(2.8rem, 11vw, 4.4rem)',
              }}
            >
              WHAT I WORK WITH.
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#A8A098]">
              A collection of programming languages, web technologies, databases and
              developer tools used across my technical projects.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-white/[0.08] pt-4">
              {previewTechs.map((tech, i) => (
                <span key={tech} className="inline-flex items-center gap-3">
                  <span
                    className="text-lg font-semibold uppercase text-white/85"
                    style={{ fontFamily: 'var(--font-condensed)' }}
                  >
                    {tech}
                  </span>
                  {i < previewTechs.length - 1 && (
                    <span aria-hidden="true" className="h-1 w-1 rounded-full bg-[#8F00FF]" />
                  )}
                </span>
              ))}
            </div>

            <div className="mx-auto mt-10 h-[420px] w-full max-w-[400px]">
              <SkillsParticlePortrait />
            </div>
          </div>

          <div className="space-y-14">
            {editorialPanels.map((panel, pIdx) => (
              <article
                key={panel.num}
                ref={(node) => {
                  mobilePanelRefs.current[pIdx] = node;
                }}
                className="border-t border-white/[0.08] pt-10"
              >
                <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#FF00F5]">
                  {panel.label}
                </span>
                <h3
                  className="mt-3 font-bold uppercase leading-[0.9] tracking-[-0.025em] text-[#8F00FF]"
                  style={{
                    fontFamily: 'var(--font-condensed)',
                    fontSize: 'clamp(2.2rem, 8.5vw, 3.2rem)',
                  }}
                >
                  <span className="block">
                    <KineticText text={panel.heading} role="heading" />
                  </span>
                  <span>
                    <KineticText text={panel.headingAccent} role="heading" />
                  </span>
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#A8A098]">
                  {panel.description}
                </p>

                <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {panel.items.map((tech) => (
                    <div
                      key={tech.name}
                      data-skill-card
                      className="skill-tech-card flex aspect-[5/4] flex-col items-center justify-center gap-3 rounded-2xl border border-white/[0.09] bg-[#120F18]/75 p-4 text-center backdrop-blur-xl"
                    >
                      <div className="skill-tech-logo flex h-10 w-10 items-center justify-center">
                        <TechBrandLogo name={tech.name} className="h-9 w-9" />
                      </div>
                      <span className="font-display text-sm font-medium text-white/95">
                        {tech.name}
                      </span>
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

    </section>
  );
}
