import { useEffect, useRef } from 'react';
import { GraduationCap, Briefcase, FolderGit2 } from 'lucide-react';
import { gsap, ScrollTrigger, prefersReducedMotion } from '../../lib/gsapConfig';

const HANDS_IMG = '/images/about-hands.jpeg';

const aboutCards = [
  {
    id: 'education',
    label: 'Education',
    title: 'B.Tech Computer Science and Business Systems',
    meta: 'Sri Sairam Engineering College · 2024–2028',
    cgpa: '8.32 / 10',
    icon: GraduationCap,
    accent: '#FF00F5',
  },
  {
    id: 'experience',
    label: 'Professional Experience',
    title: 'Full Stack Developer Intern',
    meta: 'Softrate Technologies · June 10, 2026 – July 10, 2026',
    icon: Briefcase,
    accent: '#8F00FF',
  },
  {
    id: 'projects',
    label: 'Project Journey',
    title: 'RentFlow · HearUs · CitiSphere',
    meta: 'Hands-on experience across individual and collaborative projects',
    icon: FolderGit2,
    accent: '#D9A7FF',
  },
];

export default function About() {
  const sectionRef = useRef(null);
  const revealBoxRef = useRef(null);
  const imgRef = useRef(null);
  const titleOverlayRef = useRef(null);
  const scrimRef = useRef(null);
  const contentRef = useRef(null);

  useEffect(() => {
    const el = sectionRef.current;
    const revealBox = revealBoxRef.current;
    const img = imgRef.current;
    const titleOverlay = titleOverlayRef.current;
    const scrim = scrimRef.current;
    const content = contentRef.current;
    if (!el || !revealBox || !img || !titleOverlay || !content) return undefined;

    if (prefersReducedMotion()) {
      gsap.set(revealBox, {
        width: '100vw',
        height: '100svh',
        borderRadius: '0px',
        borderColor: 'rgba(143, 0, 255, 0)',
      });
      gsap.set(img, { filter: 'blur(0px)', scale: 1.18 });
      gsap.set(titleOverlay, { opacity: 0 });
      if (scrim) gsap.set(scrim, { opacity: 1 });
      gsap.set(content, { opacity: 1, pointerEvents: 'auto' });
      gsap.set('.about-reveal-item', { opacity: 1, y: 0 });
      return undefined;
    }

    const isMobile = window.matchMedia('(max-width: 767px)').matches;
    const initW = isMobile ? '76vw' : '36vw';
    const initH = isMobile ? '44svh' : '48svh';

    const ctx = gsap.context(() => {
      // REAL overflow-hidden clipping box with its border directly on the SAME element.
      // The single <img> inside stays fixed at 100vw × 100svh & constant scale: 1.18.
      // Zero duplicate layers, zero clip-path compositor bug, zero left/right leakage.
      gsap.set(revealBox, {
        width: initW,
        height: initH,
        borderRadius: '18px',
        borderColor: 'rgba(143, 0, 255, 0.42)',
        boxShadow: '0 24px 72px rgba(0, 0, 0, 0.88), 0 0 40px rgba(143, 0, 255, 0.2)',
      });
      gsap.set(img, { filter: 'blur(16px) brightness(1)', opacity: 1, scale: 1.18, transformOrigin: '50% 50%' });
      gsap.set(titleOverlay, { opacity: 1, y: 0, scale: 1 });
      if (scrim) gsap.set(scrim, { opacity: 0 });
      gsap.set(content, { opacity: 0, pointerEvents: 'none' });
      gsap.set('.about-reveal-item', { opacity: 0, y: 24 });

      const tl = gsap.timeline({
        scrollTrigger: {
          id: 'about-pin',
          trigger: el,
          start: 'top top',
          end: () => (isMobile ? '+=150%' : '+=185%'),
          pin: true,
          pinSpacing: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          refreshPriority: 2,
        },
      });

      // 1. Expand the centered overflow-hidden window symmetrically outward & sharpen image
      tl.to(
        revealBox,
        {
          width: '100vw',
          height: '100svh',
          borderRadius: '0px',
          borderColor: 'rgba(143, 0, 255, 0)',
          boxShadow: '0 0 0 rgba(0, 0, 0, 0)',
          duration: 0.5,
          ease: 'power2.inOut',
        },
        0
      ).to(
        img,
        {
          filter: 'blur(0px) brightness(1)',
          duration: 0.48,
          ease: 'power2.out',
        },
        0.02
      );

      // 2. Fade "WHO I REALLY AM" out COMPLETELY before the About Me content enters
      tl.to(
        titleOverlay,
        {
          opacity: 0,
          y: -46,
          scale: 1.05,
          duration: 0.2,
          ease: 'power2.in',
        },
        0.36
      ).to(
        img,
        {
          opacity: 0.42,
          filter: 'blur(0px) brightness(0.72)',
          duration: 0.3,
          ease: 'power2.out',
        },
        0.48
      );

      if (scrim) {
        tl.to(
          scrim,
          {
            opacity: 1,
            duration: 0.3,
            ease: 'power2.out',
          },
          0.48
        );
      }

      // 3. Reveal About Me content ONLY after "WHO I REALLY AM" has completely faded away
      tl.to(
        content,
        {
          opacity: 1,
          pointerEvents: 'auto',
          duration: 0.1,
        },
        0.58
      ).to(
        '.about-reveal-item',
        {
          opacity: 1,
          y: 0,
          duration: 0.32,
          stagger: 0.055,
          ease: 'power3.out',
        },
        0.58
      );

      // 4. Smooth 3D depth exit as viewer travels toward Skills (reversible on scroll up)
      tl.to(
        content,
        {
          opacity: 0.28,
          scale: 0.92,
          filter: 'blur(4px)',
          transformOrigin: '50% 50%',
          duration: 0.24,
          ease: 'power2.in',
        },
        0.92
      ).to(
        revealBox,
        {
          opacity: 0.35,
          scale: 0.95,
          duration: 0.24,
          ease: 'power2.in',
        },
        0.92
      );
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative z-20 isolate flex h-[100svh] w-full items-center justify-center overflow-hidden bg-[#050505]"
    >
      {/* Subtle atmospheric electric-purple glow behind the centered window */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[68vh] w-[68vw] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[150px]"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(143, 0, 255, 0.22) 0%, rgba(255, 0, 245, 0.1) 50%, transparent 78%)',
        }}
      />

      {/* SINGLE genuine overflow-hidden clipping container — border lives directly here */}
      <div
        ref={revealBoxRef}
        className="relative z-10 flex items-center justify-center overflow-hidden border bg-[#000000] will-change-[width,height,border-radius]"
      >
        {/* ONLY artwork layer: fixed 100vw × 100svh centered by flex, constant scale: 1.18 */}
        <img
          ref={imgRef}
          src={HANDS_IMG}
          alt="Sculpted purple reaching hands on black background"
          className="h-[100svh] w-[100vw] max-w-none shrink-0 select-none object-cover object-center will-change-[filter]"
        />

        {/* Subtle readability scrim fading in only after expansion completes */}
        <div
          ref={scrimRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 88% 82% at 50% 50%, rgba(5, 5, 5, 0.44) 0%, rgba(5, 5, 5, 0.68) 70%, rgba(5, 5, 5, 0.84) 100%)',
          }}
        />
      </div>

      {/* Oversized editorial "WHO I REALLY AM" overlay (outside revealBox overflow:hidden) */}
      <div
        ref={titleOverlayRef}
        className="pointer-events-none absolute inset-0 z-[15] flex items-center justify-center px-3 text-center will-change-[transform,opacity]"
      >
        <span
          className="about-metallic-heading select-none font-bold uppercase leading-[0.88] tracking-[-0.02em] md:whitespace-nowrap"
          style={{
            fontFamily: 'var(--font-condensed)',
            fontSize: 'clamp(2.85rem, 8.6vw, 7.6rem)',
          }}
        >
          WHO I REALLY AM
        </span>
      </div>

      {/* Preserved About content revealed over the complete sharp image */}
      <div
        ref={contentRef}
        className="absolute inset-0 z-20 flex items-center justify-center overflow-y-auto px-5 py-20 sm:px-8 md:px-14"
      >
        <div className="mx-auto w-full max-w-5xl text-center">
          <div className="about-reveal-item mb-4 inline-flex items-center justify-center gap-3 font-mono text-[11px] uppercase tracking-[0.26em] text-[#FF00F5] sm:text-xs">
            <span className="h-px w-7 bg-gradient-to-r from-transparent to-[#8F00FF]" aria-hidden="true" />
            <span>01 — About</span>
            <span className="h-px w-7 bg-gradient-to-l from-transparent to-[#FF00F5]" aria-hidden="true" />
          </div>

          <h2
            className="about-reveal-item font-semibold uppercase leading-[0.92] tracking-[-0.025em] text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.85)]"
            style={{
              fontFamily: 'var(--font-condensed)',
              fontSize: 'clamp(2.35rem, 6vw, 5.1rem)',
            }}
          >
            <span className="block">Engineering Intelligence</span>
            <span className="mt-1 block bg-gradient-to-r from-[#FFFFFF] via-[#E5B8FF] to-[#FF00F5] bg-clip-text text-transparent">
              Built Through Curiosity.
            </span>
          </h2>

          <p className="about-reveal-item mx-auto mt-5 max-w-3xl text-sm leading-relaxed text-[#EFE8F8] drop-shadow-[0_2px_12px_rgba(0,0,0,0.92)] sm:text-base md:text-lg">
            I&apos;m SURENTHER S., a Computer Science and Business Systems student at{' '}
            <span className="md:whitespace-nowrap">Sri Sairam Engineering College</span>, interested in software development,
            problem-solving and building practical technology solutions.
          </p>

          <div className="about-reveal-item mt-7 grid grid-cols-1 gap-3.5 text-left sm:mt-9 md:grid-cols-3">
            {aboutCards.map(({ id, label, title, meta, cgpa, icon: Icon, accent }) => (
              <div
                key={id}
                tabIndex={0}
                className="about-glass-card rounded-2xl border border-white/[0.14] bg-[#0B0810]/74 p-4 backdrop-blur-xl sm:p-5"
              >
                <div className="flex items-start gap-3.5">
                  <div
                    className="about-card-icon flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.1] bg-white/[0.05]"
                    style={{ color: accent }}
                  >
                    <Icon className="h-4.5 w-4.5" />
                  </div>
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/55">
                      {label}
                    </p>
                    <h3 className="about-card-title mt-1 font-display text-[15px] font-medium leading-snug text-white/95">
                      {title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#C4BFC9]">{meta}</p>
                    {cgpa && (
                      <p className="mt-1.5 font-mono text-xs font-medium tracking-[0.06em] text-white/85">
                        CGPA:{' '}
                        <span className="font-semibold text-[#C88CFF]">{cgpa}</span>
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <p className="about-reveal-item mx-auto mt-6 max-w-2xl border-t border-white/[0.16] pt-5 text-xs leading-relaxed text-[#E2D9F0] drop-shadow-[0_2px_10px_rgba(0,0,0,0.92)] sm:text-sm">
            I focus on learning by building practical solutions and steadily growing
            as a software developer through real-world projects and collaborative
            engineering.
          </p>
        </div>
      </div>
    </section>
  );
}
