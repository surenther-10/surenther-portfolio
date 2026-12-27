import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight, Download } from 'lucide-react';
import HeroContours from '../ui/HeroContours';
import MagneticButton from '../ui/MagneticButton';
import { portfolioData } from '../../data/portfolioData';
import { gsap, ScrollTrigger, prefersReducedMotion } from '../../lib/gsapConfig';

const FULL_NAME = 'SURENTHER S';
const ANCHOR_INDEX = 4; // 'N' lands first as the central collision anchor
let hasPlayedHeroIntro = false;

// Outward multi-directional physics entries colliding into the central "N"
const COLLISION_ORDER = [
  { idx: 3, fromX: -210, fromY: -34, rot: -18, pushIdx: 4, pushDir: 5 },
  { idx: 5, fromX: 225, fromY: -26, rot: 17, pushIdx: 4, pushDir: -5 },
  { idx: 2, fromX: -175, fromY: -210, rot: 20, pushIdx: 3, pushDir: 4 },
  { idx: 6, fromX: 185, fromY: -195, rot: -18, pushIdx: 5, pushDir: -4 },
  { idx: 1, fromX: -310, fromY: 42, rot: -22, pushIdx: 2, pushDir: 4 },
  { idx: 7, fromX: 295, fromY: 38, rot: 21, pushIdx: 6, pushDir: -4 },
  { idx: 0, fromX: -375, fromY: -145, rot: -24, pushIdx: 1, pushDir: 4 },
  { idx: 8, fromX: 355, fromY: -135, rot: 22, pushIdx: 7, pushDir: -4 },
  { idx: 10, fromX: 430, fromY: 20, rot: 26, pushIdx: 8, pushDir: -5 },
];

// Sparse subtle atmospheric dust motes (kept intentionally minimal)
const ambientDust = [
  { top: '24%', left: '24%', size: 2, color: 'rgba(255,130,90,0.42)', delay: '0s', dur: '12s' },
  { top: '36%', left: '78%', size: 2, color: 'rgba(255,95,56,0.38)', delay: '2.2s', dur: '14s' },
  { top: '60%', left: '82%', size: 1.8, color: 'rgba(255,220,200,0.3)', delay: '1.1s', dur: '13s' },
];

export default function Hero() {
  const heroRef = useRef(null);
  const headingRef = useRef(null);
  const charRefs = useRef([]);
  const portraitParallaxRef = useRef(null);
  const contourParallaxRef = useRef(null);
  const cursorLightRef = useRef(null);
  const [imgError, setImgError] = useState(false);
  const [introActive, setIntroActive] = useState(() => !hasPlayedHeroIntro && !prefersReducedMotion());

  const resumeUrl = portfolioData.contact.resume?.trim() || '/Surenther_Resume.pdf';

  // SINGLE SEAMLESS MASTER TIMELINE:
  // N anchors center → collisions → wave ripple → REAL <h1> glides into final Hero spot
  // while Hero background, portrait glitch reconstruction, meta, CTAs & nav emerge together.
  useEffect(() => {
    const el = heroRef.current;
    if (!el || prefersReducedMotion()) return undefined;

    const isMobile = window.matchMedia('(max-width: 767px)').matches;
    const distScale = isMobile ? 0.55 : 1;
    const playIntro = !hasPlayedHeroIntro;

    let prevOverflow = '';
    if (playIntro) {
      prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
    }

    const navEl = document.querySelector('header');
    const navBrand = navEl ? navEl.querySelector('nav > a') : null;
    const navLinks = navEl ? Array.from(navEl.querySelectorAll('nav ul li')) : [];
    let completed = false;

    const ctx = gsap.context(() => {
      if (playIntro) {
        const h1 = headingRef.current;
        const chars = charRefs.current;
        const anchorEl = chars[ANCHOR_INDEX];

        // Measure offset from real Hero <h1> to exact viewport center
        let offsetX = 0;
        let offsetY = -Math.round(window.innerHeight * 0.28);
        if (h1) {
          const rect = h1.getBoundingClientRect();
          offsetX = window.innerWidth * 0.5 - (rect.left + rect.width * 0.5);
          offsetY = window.innerHeight * 0.5 - (rect.top + rect.height * 0.5);
        }

        // Start from pure calm darkness — zero separate overlay screen, zero cut!
        gsap.set(['.hero-studio-glow', '.hero-contour-intro', '.hero-meta', '.hero-actions'], {
          opacity: 0,
        });
        // Keep navbar in its final position, ready for smooth staggered upward reveal
        if (navEl) gsap.set(navEl, { opacity: 0, y: 12 });
        if (navBrand) gsap.set(navBrand, { opacity: 0, y: 10 });
        if (navLinks.length) gsap.set(navLinks, { opacity: 0, y: 10 });
        // Portrait sits in its final Hero position as a deep, near-black silhouette
        gsap.set('.hero-portrait-layer', { opacity: 0 });
        gsap.set('.hero-portrait-img', {
          filter: 'brightness(0.05) contrast(1.38) drop-shadow(0 0 0px rgba(255, 88, 34, 0))',
          scale: 1.025,
        });

        // Position the REAL <h1> in viewport center while letters collide
        if (h1) {
          gsap.set(h1, {
            x: offsetX,
            y: offsetY,
            scale: isMobile ? 1.0 : 0.94,
            transformOrigin: '50% 50%',
          });
        }

        // Stage anchor "N"
        if (anchorEl) {
          gsap.set(anchorEl, {
            y: -150 * distScale,
            opacity: 0,
            rotation: -14,
            scale: 1.24,
          });
        }

        // Stage remaining letters in multi-directional launch spots
        COLLISION_ORDER.forEach(({ idx, fromX, fromY, rot }) => {
          const c = chars[idx];
          if (!c) return;
          gsap.set(c, {
            x: fromX * distScale,
            y: fromY * distScale,
            opacity: 0,
            rotation: rot,
            scale: 1.08,
          });
        });

        const tl = gsap.timeline({
          onComplete: () => {
            completed = true;
            hasPlayedHeroIntro = true;
            setIntroActive(false);
            document.body.style.overflow = prevOverflow;

            // Hand control cleanly back to original Hero CSS, hover glitch & ScrollTriggers
            if (h1) gsap.set(h1, { clearProps: 'transform' });
            chars.forEach((c) => c && gsap.set(c, { clearProps: 'transform,opacity' }));
            gsap.set(['.hero-studio-glow', '.hero-contour-intro', '.hero-meta', '.hero-actions'], {
              clearProps: 'opacity,transform',
            });
            gsap.set('.hero-portrait-layer', { clearProps: 'opacity,transform' });
            if (navEl) gsap.set(navEl, { clearProps: 'transform,opacity' });
            if (navBrand) gsap.set(navBrand, { clearProps: 'transform,opacity' });
            if (navLinks.length) gsap.set(navLinks, { clearProps: 'transform,opacity' });
            gsap.set('.hero-portrait-img', {
              filter: 'drop-shadow(0 0 22px rgba(255, 77, 46, 0.16))',
              clearProps: 'transform',
            });
            ScrollTrigger.refresh();
          },
        });

        // 1. Anchor "N" hits center
        if (anchorEl) {
          tl.to(
            anchorEl,
            { y: 0, opacity: 1, rotation: 2, scale: 0.94, duration: 0.28, ease: 'power4.in' },
            0.06
          ).to(
            anchorEl,
            { rotation: 0, scale: 1, duration: 0.22, ease: 'back.out(1.9)' },
            0.34
          );
        }

        // 2. Remaining letters collide from left, right & above with elastic recoil
        COLLISION_ORDER.forEach(({ idx, pushIdx, pushDir }, order) => {
          const c = chars[idx];
          const neighbor = chars[pushIdx];
          if (!c) return;
          const t = 0.36 + order * 0.082;

          tl.to(
            c,
            { x: 0, y: 0, opacity: 1, rotation: 0, scale: 1, duration: 0.36, ease: 'back.out(1.65)' },
            t
          );
          if (neighbor) {
            tl.to(neighbor, { x: pushDir * distScale, duration: 0.07, ease: 'power2.out' }, t + 0.18).to(
              neighbor,
              { x: 0, duration: 0.2, ease: 'elastic.out(1, 0.55)' },
              t + 0.25
            );
          }
        });

        // 3. Wave ripple across assembled REAL <h1>
        const orderedLetters = chars.filter((_, i) => FULL_NAME[i] !== ' ' && chars[i]);
        orderedLetters.forEach((c, i) => {
          const wt = 1.48 + i * 0.04;
          tl.to(c, { y: -15, scale: 1.055, duration: 0.17, ease: 'sine.out' }, wt).to(
            c,
            { y: 0, scale: 1, duration: 0.23, ease: 'sine.inOut' },
            wt + 0.17
          );
        });

        // 4. SEAMLESS MOVE: Real <h1> glides directly into its final Hero coordinates (slightly slower)
        if (h1) {
          tl.to(
            h1,
            {
              x: 0,
              y: 0,
              scale: 1,
              duration: 1.05,
              ease: 'power3.inOut',
            },
            1.96
          );
        }

        // 5. Gradually introduce warm orange rim lighting, then smoothly reveal natural portrait
        tl.to(
          '.hero-studio-glow',
          { opacity: 1, duration: 2.2, ease: 'power2.out' },
          2.02
        )
          .to(
            '.hero-contour-intro',
            { opacity: 1, duration: 1.8, ease: 'power2.out' },
            2.25
          )
          .to(
            '.hero-portrait-layer',
            { opacity: 1, duration: 0.75, ease: 'power2.out' },
            2.0
          )
          // Subtle warm orange rim light illuminates the silhouette edges first
          .to(
            '.hero-portrait-img',
            {
              filter: 'brightness(0.14) contrast(1.28) drop-shadow(0 0 38px rgba(255, 92, 36, 0.56))',
              duration: 0.95,
              ease: 'power2.out',
            },
            2.05
          )
          // Slow ~2.8s cinematic emergence from dark rim-lit silhouette → crisp original photograph
          .to(
            '.hero-portrait-img',
            {
              filter: 'brightness(1) contrast(1) drop-shadow(0 0 22px rgba(255, 77, 46, 0.16))',
              scale: 1,
              duration: 2.75,
              ease: 'power2.inOut',
            },
            2.55
          );

        // 6. Smooth overlapping handoff: academic info, CTAs & staggered navbar reveal
        tl.to(
          '.hero-meta',
          { opacity: 1, duration: 0.85, ease: 'power2.out' },
          3.55
        )
          .fromTo(
            '.hero-actions',
            { y: 14, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.85, ease: 'power3.out', clearProps: 'transform' },
            3.72
          );
        if (navEl) {
          tl.to(
            navEl,
            { opacity: 1, y: 0, duration: 0.82, ease: 'power2.out' },
            3.48
          );
        }
        if (navBrand) {
          tl.to(
            navBrand,
            { opacity: 1, y: 0, duration: 0.64, ease: 'power2.out' },
            3.62
          );
        }
        if (navLinks.length) {
          tl.to(
            navLinks,
            { opacity: 1, y: 0, duration: 0.56, stagger: 0.06, ease: 'power2.out' },
            3.74
          );
        }
      }

      // Smooth ScrollTrigger exit transitions (always active, zero conflict with intro fade)
      gsap.to('.hero-portrait-scroll', {
        y: 62,
        scale: 0.94,
        ease: 'none',
        scrollTrigger: {
          trigger: el,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.85,
        },
      });

      gsap.to('.hero-type-scroll', {
        y: -46,
        opacity: 0.2,
        ease: 'none',
        scrollTrigger: {
          trigger: el,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.75,
        },
      });

      gsap.to('.hero-contour-layer', {
        y: -50,
        scale: 1.04,
        opacity: 0.18,
        ease: 'none',
        scrollTrigger: {
          trigger: el,
          start: 'top top',
          end: 'bottom top',
          scrub: 1,
        },
      });
    }, el);

    return () => {
      if (playIntro) {
        document.body.style.overflow = prevOverflow;
        if (!completed) {
          if (navEl) gsap.set(navEl, { clearProps: 'transform,opacity' });
          if (navBrand) gsap.set(navBrand, { clearProps: 'transform,opacity' });
          if (navLinks.length) gsap.set(navLinks, { clearProps: 'transform,opacity' });
        }
      }
      ctx.revert();
    };
  }, []);

  // Gentle cursor-responsive studio light & portrait parallax
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero || prefersReducedMotion()) return undefined;

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!finePointer.matches) return undefined;

    const target = { x: 0, y: 0, gx: 56, gy: 40 };
    const current = { x: 0, y: 0, gx: 56, gy: 40 };
    let rafId = 0;
    let lastTime = performance.now();

    const onMove = (e) => {
      const rect = hero.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / Math.max(rect.width, 1);
      const ny = (e.clientY - rect.top) / Math.max(rect.height, 1);

      target.x = (nx - 0.5) * 2;
      target.y = (ny - 0.5) * 2;
      target.gx = nx * 100;
      target.gy = ny * 100;
    };

    const onLeave = () => {
      target.x = 0;
      target.y = 0;
      target.gx = 56;
      target.gy = 40;
    };

    hero.addEventListener('pointermove', onMove, { passive: true });
    hero.addEventListener('pointerleave', onLeave, { passive: true });

    const tick = (now) => {
      rafId = window.requestAnimationFrame(tick);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const ease = 1 - Math.exp(-5.0 * dt);

      current.x += (target.x - current.x) * ease;
      current.y += (target.y - current.y) * ease;
      current.gx += (target.gx - current.gx) * ease;
      current.gy += (target.gy - current.gy) * ease;

      if (portraitParallaxRef.current) {
        portraitParallaxRef.current.style.transform = `translate3d(${(current.x * 12).toFixed(2)}px, ${(current.y * 7).toFixed(2)}px, 0)`;
      }

      if (contourParallaxRef.current) {
        contourParallaxRef.current.style.transform = `translate3d(${(-current.x * 20).toFixed(2)}px, ${(-current.y * 13).toFixed(2)}px, 0)`;
      }

      if (cursorLightRef.current) {
        cursorLightRef.current.style.background = `radial-gradient(640px circle at ${current.gx.toFixed(1)}% ${current.gy.toFixed(1)}%, rgba(255,77,46,0.22), rgba(204,52,22,0.08) 42%, transparent 74%)`;
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      hero.removeEventListener('pointermove', onMove);
      hero.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  const scrollTo = (id) => {
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      id="home"
      ref={heroRef}
      className="relative flex min-h-[100svh] w-full flex-col justify-end overflow-hidden text-[#F5F3EF]"
      style={{
        background: `
          radial-gradient(ellipse 78% 74% at 56% 42%, rgba(255, 72, 36, 0.22) 0%, rgba(168, 38, 16, 0.11) 42%, rgba(14, 10, 10, 0.92) 78%, #050506 100%),
          linear-gradient(180deg, #090606 0%, #060607 60%, #050506 100%)
        `,
      }}
    >
      {/* 1. VOLUMETRIC STUDIO BACKLIGHT — Wide, soft atmospheric haze behind portrait */}
      <div
        aria-hidden="true"
        className="hero-studio-glow pointer-events-none absolute left-1/2 top-[40%] h-[88vh] w-[104vw] max-w-[1320px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[150px] lg:left-[56%]"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(255, 92, 46, 0.34) 0%, rgba(214, 52, 20, 0.18) 40%, rgba(110, 22, 12, 0.06) 72%, transparent 100%)',
        }}
      />

      {/* 2. SOFT CORE HALO directly behind head, hair & upper shoulders */}
      <div
        aria-hidden="true"
        className="hero-studio-glow pointer-events-none absolute left-1/2 top-[34%] h-[56vh] w-[62vh] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[110px] lg:left-[56%]"
        style={{
          background:
            'radial-gradient(circle, rgba(255, 118, 68, 0.4) 0%, rgba(255, 68, 30, 0.2) 48%, transparent 82%)',
        }}
      />

      {/* 3. Cursor-responsive warm ambient key light */}
      <div
        ref={cursorLightRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(640px circle at 56% 40%, rgba(255,77,46,0.2), rgba(204,52,22,0.07) 42%, transparent 74%)',
        }}
      />

      {/* 4. Flowing animated topographic contours */}
      <div
        ref={contourParallaxRef}
        className="hero-contour-layer pointer-events-none absolute inset-0 will-change-transform"
      >
        <div className="hero-contour-intro h-full w-full">
          <HeroContours className="h-full w-full opacity-75" />
        </div>
      </div>

      {/* 5. Sparse calm atmospheric dust */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {ambientDust.map((p, i) => (
          <span
            key={i}
            className="animate-mote-drift absolute rounded-full"
            style={{
              top: p.top,
              left: p.left,
              width: `${p.size}px`,
              height: `${p.size}px`,
              backgroundColor: p.color,
              boxShadow: `0 0 ${p.size * 5}px ${p.color}`,
              animationDelay: p.delay,
              animationDuration: p.dur,
            }}
          />
        ))}
      </div>

      {/* 6. TRUE ALPHA-TRANSPARENT PNG PORTRAIT — zero box, zero border, zero glitch */}
      <div className="hero-portrait-scroll pointer-events-none absolute inset-x-0 bottom-0 z-[5] flex justify-center lg:left-[12%]">
        <div
          ref={portraitParallaxRef}
          className="hero-portrait-layer pointer-events-auto relative flex h-[80svh] items-end justify-center sm:h-[88svh] lg:h-[95svh]"
        >
          {!imgError ? (
            <img
              src={portfolioData.profile.photo}
              alt={portfolioData.profile.photoAlt}
              onError={() => setImgError(true)}
              className="hero-portrait-img h-full w-auto max-w-none select-none object-contain object-bottom opacity-100"
              style={{
                filter: 'drop-shadow(0 0 22px rgba(255, 77, 46, 0.16))',
              }}
            />
          ) : null}
        </div>
      </div>

      {/* 7. Smooth bottom dark fade ONLY behind lower text legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[8] h-[34vh] bg-gradient-to-t from-[#050506] via-[#050506]/60 to-transparent"
      />

      {/* Fine film grain over the full studio frame */}
      <div
        aria-hidden="true"
        className="bg-grain pointer-events-none absolute inset-0 z-[9] opacity-35"
      />

      {/* 9. FOREGROUND EDITORIAL IDENTITY — Only essential info + ONE-LINE SURENTHER S */}
      <div className="hero-type-scroll relative z-20 mx-auto w-full max-w-[1480px] px-5 pb-6 sm:px-8 md:pl-24 lg:px-12 lg:pl-28">
        <div className="hero-meta mb-3 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-[#D6D3CD]/90 sm:text-xs">
          <span className="inline-block h-[1.5px] w-7 bg-[#FF4D2E]" aria-hidden="true" />
          <span className="text-[#FF7A52]">B.Tech CSBS · 2024–2028</span>
          <span aria-hidden="true" className="text-white/30">
            ·
          </span>
          <span>Sri Sairam Engineering College</span>
        </div>

        <h1
          ref={headingRef}
          aria-label="Surenther S"
          className={`whitespace-nowrap font-semibold uppercase leading-[0.88] tracking-[-0.02em] text-[#F5F3EF] will-change-transform ${
            introActive ? 'overflow-visible' : 'overflow-hidden'
          }`}
          style={{
            fontFamily: 'var(--font-condensed)',
            fontSize: 'clamp(2.55rem, 11.4vw, 10.6rem)',
          }}
        >
          {FULL_NAME.split('').map((char, idx) => (
            <span
              key={idx}
              ref={(el) => {
                charRefs.current[idx] = el;
              }}
              className={`hero-char inline-block will-change-transform ${
                char === ' ' ? 'w-[0.24em]' : ''
              } ${idx === FULL_NAME.length - 1 ? 'text-[#FF4D2E]' : ''}`}
            >
              {char === ' ' ? '\u00A0' : char}
            </span>
          ))}
        </h1>

        <div className="hero-actions mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.1] pt-5 sm:mt-7">
          <div className="flex flex-wrap items-center gap-3">
            <MagneticButton>
              <button
                type="button"
                onClick={() => scrollTo('projects')}
                className="group inline-flex items-center gap-2 rounded-full bg-[#FF4D2E] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-white shadow-[0_0_28px_rgba(255,77,46,0.34)] transition-all duration-300 hover:bg-[#FF6347] hover:shadow-[0_0_40px_rgba(255,77,46,0.5)] sm:px-6 sm:py-3"
              >
                <span>View Projects</span>
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>
            </MagneticButton>

            <MagneticButton>
              <a
                href={resumeUrl}
                download="Surenther_Resume.pdf"
                className="group inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.04] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[#F5F3EF] backdrop-blur-md transition-all duration-300 hover:border-[#FF4D2E]/55 hover:bg-[#FF4D2E]/10 sm:px-6 sm:py-3"
              >
                <Download className="h-3.5 w-3.5 text-[#FF7A52]" />
                <span>Download Resume</span>
              </a>
            </MagneticButton>
          </div>

          <button
            type="button"
            onClick={() => scrollTo('about')}
            aria-label="Scroll to About section"
            className="group hidden items-center gap-2.5 font-mono text-[10px] font-medium uppercase tracking-[0.22em] text-[#B0B0B8] transition hover:text-[#FF7A52] sm:inline-flex"
          >
            <span>Scroll to explore</span>
            <ArrowDown className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-y-0.5" />
          </button>
        </div>
      </div>
    </section>
  );
}
