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
    items: [
      { name: 'HTML', icon: FileCode2 },
      { name: 'CSS', icon: Palette },
      { name: 'JavaScript', icon: Braces },
    ],
  },
  {
    num: '02',
    label: '02 — BACKEND & PROGRAMMING',
    heading: 'LOGIC BEHIND THE',
    headingAccent: 'EXPERIENCE.',
    description: 'Programming languages and server-side development.',
    bgWord: 'BACKEND',
    items: [
      { name: 'C', icon: Cpu },
      { name: 'Java', icon: Coffee },
      { name: 'PHP', icon: Server },
      { name: 'CodeIgniter 4', icon: Layers },
    ],
  },
  {
    num: '03',
    label: '03 — DATABASE',
    heading: 'POWERING THE',
    headingAccent: 'DATA.',
    description: 'Relational database management and data storage.',
    bgWord: 'DATABASE',
    items: [{ name: 'MySQL', icon: Table2 }],
  },
  {
    num: '04',
    label: '04 — DEVELOPER TOOLS',
    heading: 'TOOLS THAT',
    headingAccent: 'BUILD.',
    description: 'Version control and development environments.',
    bgWord: 'WORKFLOW',
    items: [
      { name: 'Git', icon: GitBranch },
      { name: 'GitHub', icon: Github },
      { name: 'VS Code', icon: AppWindow },
      { name: 'IntelliJ IDEA', icon: Sparkles },
      { name: 'XAMPP', icon: HardDrive },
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

    e.currentTarget.style.transform = `translate3d(${(nx * 7).toFixed(1)}px, ${(ny * 4.5).toFixed(1)}px, 0)`;

    const bgNode = bgWordsRef.current[pIdx];
    if (bgNode) {
      bgNode.style.setProperty('--bg-px', `${(-nx * 22).toFixed(1)}px`);
      bgNode.style.setProperty('--bg-py', `${(-ny * 10).toFixed(1)}px`);
    }
  };

  const handleHeadingLeave = (e, pIdx) => {
    e.currentTarget.style.transform = 'translate3d(0, 0, 0)';
    setHoveredPanel((prev) => (prev === pIdx ? -1 : prev));
    const bgNode = bgWordsRef.current[pIdx];
    if (bgNode) {
      bgNode.style.setProperty('--bg-px', '0px');
      bgNode.style.setProperty('--bg-py', '0px');
    }
  };

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const update = () => setUseHorizontalPin(mq.matches && !prefersReducedMotion());
    update();
    mq.addEventListener?.('change', update);
    return () => mq.removeEventListener?.('change', update);
  }, []);

  // Reversible organic wave bridge + choreographed Project Insights reveal (works down & up)
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || prefersReducedMotion()) return undefined;

    const W = 1440;
    const buildSkillsWave = (p) => {
      const env = Math.sin(Math.min(1, p * 1.1) * Math.PI);
      const y1 = Math.round(92 - env * 58 + (1 - p) * 20);
      const yMid = Math.round(80 + env * 52 - (1 - p) * 14);
      const y2 = Math.round(94 - env * 62 + p * 10);
      return `M 0 ${Math.round(96 - env * 14)} C ${W * 0.25} ${y1}, ${W * 0.42} ${yMid}, ${W * 0.56} ${Math.round(84 - env * 28)} C ${W * 0.74} ${y2}, ${W * 0.88} ${Math.round(98 + env * 18)}, ${W} ${Math.round(90 - env * 12)}`;
    };

    const ctx = gsap.context(() => {
      const waveGlow = el.querySelector('.skills-insights-wave-glow');
      const waveRim = el.querySelector('.skills-insights-wave-rim');
      const bridge = el.querySelector('.skills-insights-wave-bridge');

      if (bridge && waveGlow && waveRim) {
        const updateBridge = (p) => {
          const d = buildSkillsWave(p);
          waveGlow.setAttribute('d', d);
          waveRim.setAttribute('d', d);
          const alpha = Math.sin(p * Math.PI);
          waveGlow.style.opacity = (alpha * 0.82).toFixed(3);
          waveRim.style.opacity = (alpha * 0.76).toFixed(3);
        };
        updateBridge(0);

        ScrollTrigger.create({
          id: 'skills-to-insights-wave',
          trigger: bridge,
          start: 'top 95%',
          end: 'bottom 20%',
          scrub: 0.6,
          invalidateOnRefresh: true,
          onUpdate: (self) => updateBridge(self.progress),
        });
      }

      // Label -> Heading -> Description sequence
      const headerTl = gsap.timeline({
        scrollTrigger: {
          trigger: '.explored-subsection',
          start: 'top 84%',
          toggleActions: 'play none none reverse',
        },
      });

      headerTl
        .fromTo(
          '.insights-label-reveal',
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out', clearProps: 'transform' }
        )
        .fromTo(
          '.insights-heading-reveal',
          { opacity: 0, y: 22 },
          { opacity: 1, y: 0, duration: 0.65, ease: 'power3.out', clearProps: 'transform' },
          '-=0.28'
        )
        .fromTo(
          '.insights-desc-reveal',
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.58, ease: 'power2.out', clearProps: 'transform' },
          '-=0.34'
        )
        .fromTo(
          '.insights-ambient-glow',
          { opacity: 0, scale: 0.9 },
          { opacity: 1, scale: 1, duration: 0.9, ease: 'power2.out', clearProps: 'transform' },
          '-=0.45'
        );

      // Subtle staggered card reveal (reversible)
      gsap.fromTo(
        '.insights-card-reveal',
        { y: 26, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.68,
          stagger: 0.11,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: '.insights-cards-grid',
            start: 'top 85%',
            toggleActions: 'play none none reverse',
          },
        }
      );
    }, el);

    return () => ctx.revert();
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

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: pinWrap,
          start: 'top top',
          end: () => `+=${Math.round(window.innerHeight * 0.95 + getMaxX() * 1.08)}`,
          pin: true,
          scrub: 0.55,
          anticipatePin: 1,
          invalidateOnRefresh: true,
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

              // Differential parallax on each panel's faint background word
              bgWordsRef.current.forEach((node, i) => {
                if (!node) return;
                const offset = (hp * (totalPanels - 1) - i) * -95;
                node.style.transform = `translate3d(${offset.toFixed(1)}px, -50%, 0)`;
              });
            }
          },
        },
      });

      // Phase 1 (0 -> 0.22): Cinematic Intro morphs smoothly into Horizontal Showcase
      tl.fromTo(
        introHeadingRef.current,
        { y: 0, scale: 1, opacity: 1 },
        { y: -56, scale: 0.9, opacity: 0, duration: 0.2, ease: 'power2.inOut' },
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
          { x: -160, opacity: 0, duration: 0.19, ease: 'power2.inOut' },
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
          { opacity: 0, x: 96 },
          { opacity: 1, x: 0, duration: 0.16, ease: 'power2.out' },
          0.11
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

  const currentCounter =
    activeIndex < 0
      ? 'INTRO'
      : `${String(activeIndex + 1).padStart(2, '0')} / ${String(editorialPanels.length).padStart(2, '0')}`;

  return (
    <section
      id="skills"
      ref={sectionRef}
      className="relative w-full overflow-x-clip bg-[#050506]"
    >
      {/* Shared Ambient Ember Universe (Skills) */}
      <EmberAtmosphere variant="skills" />

      {/* Subtle warm top seam */}
      <div
        aria-hidden="true"
        className="relative z-10 mx-auto h-px max-w-6xl bg-gradient-to-r from-transparent via-[#FF6B2B]/30 to-transparent"
      />

      {useHorizontalPin ? (
        /* ─── DESKTOP & TABLET: ONE CONNECTED PINNED EXPERIENCE ─── */
        <div
          ref={pinWrapRef}
          className="relative z-10 h-screen w-full overflow-hidden border-b border-white/[0.06]"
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
                className="-ml-14 whitespace-nowrap font-bold uppercase leading-[0.82] tracking-[-0.04em] text-[#FF6B2B]/[0.034]"
                style={{
                  fontFamily: 'var(--font-condensed)',
                  fontSize: 'clamp(5.8rem, 17vw, 16rem)',
                }}
              >
                PROGRAMMING · SYSTEMS
              </p>
            </div>

            <div className="relative z-10 mx-auto w-full max-w-6xl">
              <div ref={introHeadingRef}>
                <div className="mb-5 flex items-center gap-3 font-mono text-xs uppercase tracking-[0.26em] text-[#FF7A38]">
                  <span>02 — CAPABILITIES</span>
                </div>

                <h2
                  className="font-bold uppercase leading-[0.88] tracking-[-0.03em] text-[#FF6B2B]"
                  style={{
                    fontFamily: 'var(--font-condensed)',
                    fontSize: 'clamp(3.6rem, 9.6vw, 8.6rem)',
                  }}
                >
                  WHAT I WORK WITH.
                </h2>

                <div
                  aria-hidden="true"
                  className="mt-7 h-px w-full max-w-xl bg-gradient-to-r from-[#FF6B2B] via-[#FFA45B]/35 to-transparent"
                />

                <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#A8A098] sm:text-lg">
                  A collection of programming languages, web technologies, databases and
                  developer tools used across my technical projects.
                </p>
              </div>

              {/* Clean editorial technology preview ribbon linking directly to showcase */}
              <div ref={introRibbonRef} className="mt-12 border-t border-white/[0.08] pt-6">
                <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.24em] text-[#FF7A38]/85">
                  Preview · Scroll to explore
                </p>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                  {previewTechs.map((tech, i) => (
                    <span key={tech} className="inline-flex items-center gap-4">
                      <span
                        className="font-semibold uppercase tracking-[0.04em] text-white/85"
                        style={{
                          fontFamily: 'var(--font-condensed)',
                          fontSize: 'clamp(1.25rem, 2.2vw, 1.85rem)',
                        }}
                      >
                        {tech}
                      </span>
                      {i < previewTechs.length - 1 && (
                        <span
                          aria-hidden="true"
                          className="h-1.5 w-1.5 rounded-full bg-[#FF6B2B]"
                        />
                      )}
                    </span>
                  ))}
                </div>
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
                  className="editorial-skill-panel relative flex h-full w-screen shrink-0 items-center overflow-hidden px-8 sm:px-14 md:pl-28 lg:px-20 lg:pl-28"
                >
                  {/* Faint giant background word moving at scroll + cursor parallax */}
                  <div
                    ref={(node) => {
                      bgWordsRef.current[pIdx] = node;
                    }}
                    aria-hidden="true"
                    className={`pointer-events-none absolute left-10 top-1/2 select-none whitespace-nowrap font-bold uppercase leading-none will-change-transform transition-[color,letter-spacing,margin] duration-500 ease-out ${
                      hoveredPanel === pIdx
                        ? 'tracking-[-0.01em] text-white/[0.068]'
                        : 'tracking-[-0.04em] text-white/[0.028]'
                    }`}
                    style={{
                      fontFamily: 'var(--font-condensed)',
                      fontSize: 'clamp(8rem, 21vw, 20rem)',
                      transform: 'translate3d(0, -50%, 0)',
                      marginLeft: 'var(--bg-px, 0px)',
                      marginTop: 'var(--bg-py, 0px)',
                    }}
                  >
                    {panel.bgWord}
                  </div>

                  {/* Soft warm orange depth glow */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute right-[16%] top-1/2 h-[360px] w-[360px] -translate-y-1/2 rounded-full bg-[#FF5E24]/[0.065] blur-[140px]"
                  />

                  {/* Consistent Two-Column Composition Across All Four Categories */}
                  <div className="relative z-10 mx-auto grid w-full max-w-6xl grid-cols-12 items-center gap-12 lg:gap-16">
                    {/* LEFT: Category Number, Label, Bold Heading & Description */}
                    <div className="col-span-5">
                      <span className="font-mono text-xs uppercase tracking-[0.24em] text-[#FF7A38]">
                        {panel.label}
                      </span>

                      <h3
                        onMouseEnter={() => setHoveredPanel(pIdx)}
                        onMouseMove={(e) => handleHeadingMove(e, pIdx)}
                        onMouseLeave={(e) => handleHeadingLeave(e, pIdx)}
                        className="group/heading mt-4 inline-block cursor-default font-bold uppercase leading-[0.88] tracking-[-0.025em] text-[#FF6B2B] transition-[transform,filter,letter-spacing] duration-300 ease-out hover:tracking-[-0.01em] hover:drop-shadow-[0_0_24px_rgba(255,107,43,0.34)]"
                        style={{
                          fontFamily: 'var(--font-condensed)',
                          fontSize: 'clamp(2.9rem, 5.4vw, 5.1rem)',
                        }}
                      >
                        <span className="block transition-transform duration-300 ease-out group-hover/heading:-translate-y-0.5">
                          {panel.heading}
                        </span>
                        <span className="mt-1 block transition-transform delay-75 duration-300 ease-out group-hover/heading:-translate-y-0.5 group-hover/heading:text-[#FFA45B]">
                          {panel.headingAccent}
                        </span>
                      </h3>

                      <div
                        aria-hidden="true"
                        className="mt-6 h-[2px] w-24 bg-gradient-to-r from-[#FF6B2B] to-[#FFA45B]/25"
                      />

                      <p className="mt-5 max-w-sm text-sm leading-relaxed text-[#A8A098] sm:text-base">
                        {panel.description}
                      </p>
                    </div>

                    {/* RIGHT: Clean Aligned Vertical Stack (ALL names WHITE!) */}
                    <div className="col-span-7 flex flex-col justify-center">
                      {panel.items.map((tech) => {
                        const Icon = tech.icon;
                        return (
                          <div
                            key={tech.name}
                            className="group flex items-center gap-5 border-b border-white/[0.08] py-4 first:border-t sm:py-5"
                          >
                            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#FF6B2B]/30 bg-[#FF6B2B]/[0.07] text-[#FF7A38] transition-all duration-300 group-hover:border-[#FF6B2B]/65 group-hover:bg-[#FF6B2B]/[0.15] group-hover:text-[#FFA45B] sm:h-12 sm:w-12">
                              <Icon className="h-5 w-5" />
                            </span>
                            <span
                              className="font-semibold leading-none tracking-[-0.015em] text-[#F5F3EF] transition-transform duration-300 group-hover:translate-x-1.5 group-hover:text-white"
                              style={{
                                fontFamily: 'var(--font-condensed)',
                                fontSize:
                                  panel.items.length === 1
                                    ? 'clamp(3.6rem, 6.8vw, 6.2rem)'
                                    : panel.items.length >= 5
                                      ? 'clamp(2.1rem, 3.6vw, 3.1rem)'
                                      : 'clamp(2.4rem, 4.4vw, 3.8rem)',
                              }}
                            >
                              {tech.name}
                            </span>
                          </div>
                        );
                      })}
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
                className="h-full w-full origin-left rounded-full bg-gradient-to-r from-[#FF5E24] via-[#FF7A38] to-[#FFA45B]"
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
            <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#FF7A38]">
              02 — CAPABILITIES
            </span>
            <h2
              className="mt-4 font-bold uppercase leading-[0.88] tracking-[-0.03em] text-[#FF6B2B]"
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
                    <span aria-hidden="true" className="h-1 w-1 rounded-full bg-[#FF6B2B]" />
                  )}
                </span>
              ))}
            </div>
          </div>

          <div className="space-y-14">
            {editorialPanels.map((panel) => (
              <article
                key={panel.num}
                className="border-t border-white/[0.08] pt-10"
              >
                <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#FF7A38]">
                  {panel.label}
                </span>
                <h3
                  className="mt-3 font-bold uppercase leading-[0.9] tracking-[-0.025em] text-[#FF6B2B]"
                  style={{
                    fontFamily: 'var(--font-condensed)',
                    fontSize: 'clamp(2.2rem, 8.5vw, 3.2rem)',
                  }}
                >
                  <span className="block">{panel.heading}</span>
                  <span>{panel.headingAccent}</span>
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#A8A098]">
                  {panel.description}
                </p>

                <div className="mt-6 flex flex-col">
                  {panel.items.map((tech) => {
                    const Icon = tech.icon;
                    return (
                      <div
                        key={tech.name}
                        className="flex items-center gap-4 border-b border-white/[0.07] py-3.5 first:border-t"
                      >
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#FF6B2B]/30 bg-[#FF6B2B]/[0.07] text-[#FF7A38]">
                          <Icon className="h-4 w-4" />
                        </span>
                        <span
                          className="text-3xl font-semibold leading-none text-[#F5F3EF]"
                          style={{ fontFamily: 'var(--font-condensed)' }}
                        >
                          {tech.name}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* Subtle organic orange wave bridge connecting Skills → Project Insights */}
      <div
        aria-hidden="true"
        className="skills-insights-wave-bridge pointer-events-none relative z-10 -mb-10 h-[120px] w-full overflow-hidden sm:-mb-14 sm:h-[160px]"
      >
        <svg viewBox="0 0 1440 160" preserveAspectRatio="none" className="block h-full w-full">
          <defs>
            <filter id="insights-wave-blur" x="-10%" y="-40%" width="120%" height="180%">
              <feGaussianBlur stdDeviation="10" />
            </filter>
            <linearGradient id="insights-wave-grad" x1="0" y1="0" x2="1440" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#8F2212" stopOpacity="0" />
              <stop offset="28%" stopColor="#FF5E24" stopOpacity="0.85" />
              <stop offset="52%" stopColor="#FFA45B" stopOpacity="1" />
              <stop offset="76%" stopColor="#FF5E24" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#8F2212" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            className="skills-insights-wave-glow"
            d="M 0 96 C 360 92, 600 80, 806 84 C 1065 94, 1267 98, 1440 90"
            fill="none"
            stroke="url(#insights-wave-grad)"
            strokeWidth="16"
            strokeLinecap="round"
            filter="url(#insights-wave-blur)"
            style={{ opacity: 0 }}
          />
          <path
            className="skills-insights-wave-rim"
            d="M 0 96 C 360 92, 600 80, 806 84 C 1065 94, 1267 98, 1440 90"
            fill="none"
            stroke="url(#insights-wave-grad)"
            strokeWidth="1.8"
            strokeLinecap="round"
            style={{ opacity: 0 }}
          />
        </svg>
      </div>

      {/* ─── PROJECT INSIGHTS (Concise visual overview linking to main Projects section) ─── */}
      <div className="explored-subsection relative z-10 mx-auto max-w-6xl px-5 py-24 sm:px-8 sm:py-28">
        {/* Gentle ambient orange glow rising behind cards */}
        <div
          aria-hidden="true"
          className="insights-ambient-glow pointer-events-none absolute left-1/2 top-[56%] h-[320px] w-[72%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-radial from-[#FF5E24]/[0.14] via-[#A62814]/[0.06] to-transparent blur-[110px]"
        />

        <div className="relative z-10 mb-12">
          <div className="insights-label-reveal flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.24em] text-[#FF7A38]">
            <FolderGit2 className="h-3.5 w-3.5" />
            <span>PROJECT INSIGHTS</span>
          </div>
          <h3
            className="insights-heading-reveal mt-3 font-bold uppercase leading-[0.9] tracking-[-0.025em] text-white"
            style={{
              fontFamily: 'var(--font-condensed)',
              fontSize: 'clamp(2.4rem, 5vw, 4.1rem)',
            }}
          >
            BUILT WITH <span className="text-[#FF6B2B]">TECHNOLOGY.</span>
          </h3>
          <p className="insights-desc-reveal mt-3 max-w-2xl text-sm leading-relaxed text-[#A8A098] sm:text-base">
            A glimpse into the projects I&apos;ve worked on, the technologies behind them,
            and the ideas that brought them to life.
          </p>
        </div>

        <div className="insights-cards-grid relative z-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {[
            {
              id: 'rentflow',
              name: 'RentFlow',
              category: 'Internship Project',
              image: '/images/rentflow/rentflow1.png',
              summary: 'Rental Property Management System built during my Softrate Technologies internship.',
              technologies: [
                'PHP',
                'CodeIgniter 4',
                'MySQL',
                'Bootstrap 5',
                'JavaScript',
                'jQuery',
                'AJAX',
              ],
            },
            {
              id: 'hearus',
              name: 'HearUs',
              category: 'Hackathon Project · 6-Member Team',
              image: '/images/hearus/hearUs1.jpeg',
              summary: 'Smart ISL Translation Glove developed collaboratively with equal team contributions.',
              technologies: [
                'Flutter',
                'Dart',
                'Flex Sensors',
                'Speech-to-Text',
                'Text-to-Speech',
              ],
              achievement:
                'Runner-Up — National-Level Hackathon, Sri Venkateswara College of Engineering (SVCE)',
            },
            {
              id: 'citisphere',
              name: 'CitiSphere',
              category: '3-Member Long-Term Team Project',
              image: '/images/citisphere/citispher1.jpeg',
              summary: 'Workforce and HR Management Platform exploring analytics and organizational operations.',
              technologies: [
                'JavaScript',
                'TypeScript',
                'React',
                'Next.js',
                'NestJS',
                'PostgreSQL',
                'Prisma ORM',
                'REST APIs',
                'RBAC',
              ],
            },
          ].map((item) => {
            const handleExplore = () => {
              const target = document.getElementById('projects');
              if (target) {
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }
              window.dispatchEvent(
                new CustomEvent('portfolio:select-project', {
                  detail: { id: item.id },
                })
              );
            };

            return (
              <article
                key={item.id}
                role="button"
                tabIndex={0}
                onClick={handleExplore}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleExplore();
                  }
                }}
                aria-label={`Explore ${item.name} in the Projects showcase`}
                className="insights-card-reveal group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#100E0D]/80 backdrop-blur-xl transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-[#FF6B2B]/45 hover:bg-[#161210]/92 hover:shadow-[0_24px_56px_-24px_rgba(0,0,0,0.92),0_0_28px_rgba(255,94,36,0.14)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B2B]"
              >
                {/* Consistent-aspect Project Thumbnail */}
                <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-[#141110]">
                  <img
                    src={item.image}
                    alt={`${item.name} preview thumbnail`}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.055]"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#100E0D] to-transparent"
                  />
                </div>

                {/* Card Body */}
                <div className="flex flex-1 flex-col p-6 pt-4">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#FF8A4A]">
                    {item.category}
                  </p>

                  <h4 className="mt-1.5 font-display text-xl font-semibold tracking-tight text-white">
                    {item.name}
                  </h4>

                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#A8A098]">
                    {item.summary}
                  </p>

                  {/* Clean Technology Stack Badges */}
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {item.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="inline-flex items-center rounded-lg border border-white/[0.08] bg-[#090807]/85 px-2.5 py-1 font-mono text-[10.5px] font-medium text-[#E4DDD6] transition-colors duration-200 group-hover:border-[#FF6B2B]/30 group-hover:bg-[#19120E] group-hover:text-[#FFF5EA]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  {/* Verified Hackathon Achievement (HearUs only) */}
                  {item.achievement && (
                    <div className="mt-4 flex items-start gap-2 rounded-xl border border-[#FF6B2B]/28 bg-[#FF6B2B]/[0.07] px-3 py-2.5 text-[11px] leading-relaxed text-[#FFF3E6]">
                      <Trophy className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FFA45B]" />
                      <span>{item.achievement}</span>
                    </div>
                  )}

                  {/* Explore Project Action */}
                  <div className="mt-auto flex items-center gap-2 pt-5 font-mono text-[11px] uppercase tracking-[0.16em] text-[#FF8A4A] transition-colors duration-200 group-hover:text-[#FFA45B]">
                    <span>Explore Project</span>
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-1" />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
