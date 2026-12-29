import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight, Mail } from 'lucide-react';
import HeroContours from '../ui/HeroContours';
import HeroLiquidBackground from '../ui/HeroLiquidBackground';
import PortraitCyberOutline from '../ui/PortraitCyberOutline';
import MagneticButton from '../ui/MagneticButton';
import { portfolioData } from '../../data/portfolioData';
import { gsap, ScrollTrigger, prefersReducedMotion } from '../../lib/gsapConfig';

const FULL_NAME = 'SURENTHER S.';
const PORTRAIT_SRC = '/images/profile-hero-clean.png';
let hasPlayedHeroIntro = false;

// Restrained ambient dust motes (white, electric purple, shocking pink)
const ambientDust = [
  { top: '22%', left: '19%', size: 2.4, color: 'rgba(143,0,255,0.52)', delay: '0s', dur: '12s' },
  { top: '34%', left: '81%', size: 2.2, color: 'rgba(255,0,245,0.44)', delay: '2.1s', dur: '14s' },
  { top: '62%', left: '85%', size: 2.0, color: 'rgba(255,255,255,0.38)', delay: '1.1s', dur: '13s' },
  { top: '48%', left: '14%', size: 2.0, color: 'rgba(255,255,255,0.3)', delay: '3.2s', dur: '15s' },
];

export default function Hero() {
  const heroRef = useRef(null);
  const bgParallaxRef = useRef(null);
  const portraitWrapRef = useRef(null);
  const portraitImgRef = useRef(null);
  const portraitSweepRef = useRef(null);
  const portraitParallaxRef = useRef(null);
  const decorTypeRef = useRef(null);
  const sideLeftRef = useRef(null);
  const sideRightRef = useRef(null);
  const contourParallaxRef = useRef(null);
  const cursorLightRef = useRef(null);
  const headingRef = useRef(null);
  const turbulenceRef = useRef(null);
  const displacementRef = useRef(null);
  const revealTriggeredRef = useRef(false);

  const [imgError, setImgError] = useState(false);

  // Staggered Hero reveal + LIQUID TYPOGRAPHY + 2.8s cinematic light-sweep & neon silhouette reveal
  const runHeroReveal = useCallback(() => {
    if (revealTriggeredRef.current) return;
    revealTriggeredRef.current = true;
    hasPlayedHeroIntro = true;

    document.body.style.overflow = '';

    const el = heroRef.current;
    if (!el || prefersReducedMotion()) return;

    const imgNode = portraitImgRef.current;
    const sweepNode = portraitSweepRef.current;
    const navEl = document.querySelector('header');
    const navBrand = navEl ? navEl.querySelector('nav > a') : null;
    const navLinks = navEl ? Array.from(navEl.querySelectorAll('nav ul li')) : [];
    const turb = turbulenceRef.current;
    const disp = displacementRef.current;
    const heading = headingRef.current;

    // 2.8s Cinematic Portrait Light-Sweep & Alpha-Boundary Neon Outline Reveal
    if (imgNode) {
      const portraitTl = gsap.timeline();

      gsap.set(imgNode, {
        opacity: 0.06,
        clipPath: 'inset(0% 0% 100% 0%)',
        filter: 'brightness(0.45)',
      });

      if (sweepNode) {
        gsap.set(sweepNode, { opacity: 0, yPercent: -120 });
        portraitTl
          .to(sweepNode, { opacity: 0.85, duration: 0.3, ease: 'power2.out' }, 0.05)
          .to(sweepNode, { yPercent: 140, duration: 2.0, ease: 'power2.inOut' }, 0.05)
          .to(sweepNode, { opacity: 0, duration: 0.45, ease: 'power2.out' }, 1.85);
      }

      portraitTl
        .to(
          imgNode,
          {
            opacity: 1,
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: 2.05,
            ease: 'power2.inOut',
          },
          0.08
        )
        .to(
          imgNode,
          {
            filter: 'brightness(1.04)',
            duration: 1.5,
            ease: 'power2.out',
          },
          0.25
        )
        .to(
          imgNode,
          {
            filter: 'brightness(1)',
            duration: 0.85,
            ease: 'power2.out',
          },
          1.95
        );
    }

    const liquidState = { scale: 28, fx: 0.015, fy: 0.052 };

    const applyLiquid = () => {
      if (disp) disp.setAttribute('scale', liquidState.scale.toFixed(2));
      if (turb) {
        turb.setAttribute(
          'baseFrequency',
          `${liquidState.fx.toFixed(4)} ${liquidState.fy.toFixed(4)}`
        );
      }
    };

    if (heading) {
      heading.style.filter = 'url(#hero-liquid-filter)';
      applyLiquid();
    }

    const tl = gsap.timeline({
      onComplete: () => {
        if (portraitImgRef.current) portraitImgRef.current.style.opacity = '1';
        if (heading) heading.style.filter = 'none';
        if (disp) disp.setAttribute('scale', '0');

        gsap.set(
          [
            '.hero-studio-glow',
            '.hero-contour-intro',
            '.hero-decor-side',
            '.hero-meta',
            '.hero-heading-main',
            '.hero-actions',
          ],
          { clearProps: 'opacity,transform' }
        );
        if (navEl) gsap.set(navEl, { clearProps: 'transform,opacity' });
        if (navBrand) gsap.set(navBrand, { clearProps: 'transform,opacity' });
        if (navLinks.length) gsap.set(navLinks, { clearProps: 'transform,opacity' });
        ScrollTrigger.refresh();
      },
    });

    tl.to('.hero-studio-glow', { opacity: 1, duration: 1.0, ease: 'power2.out' }, 0)
      .to('.hero-contour-intro', { opacity: 1, duration: 0.9, ease: 'power2.out' }, 0.05)
      .fromTo(
        '.hero-decor-side',
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.9, stagger: 0.08, ease: 'power3.out' },
        0.04
      )
      .fromTo(
        '.hero-meta',
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.64, ease: 'power2.out' },
        0.06
      )
      .fromTo(
        '.hero-heading-main',
        { opacity: 0 },
        { opacity: 1, duration: 0.45, ease: 'power2.out' },
        0.08
      )
      .to(
        liquidState,
        {
          scale: 18,
          fx: 0.022,
          fy: 0.068,
          duration: 0.46,
          ease: 'sine.inOut',
          onUpdate: applyLiquid,
        },
        0.12
      )
      .to(
        liquidState,
        {
          scale: 7,
          fx: 0.011,
          fy: 0.036,
          duration: 0.56,
          ease: 'power2.out',
          onUpdate: applyLiquid,
        },
        0.58
      )
      .to(
        liquidState,
        {
          scale: 0,
          fx: 0.004,
          fy: 0.012,
          duration: 0.58,
          ease: 'power3.out',
          onUpdate: applyLiquid,
        },
        1.14
      )
      .fromTo(
        '.hero-actions',
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.68, ease: 'power3.out' },
        0.44
      );

    tl.fromTo(
      '.hero-liquid-sheen',
      { opacity: 0.85, xPercent: -110 },
      { opacity: 0, xPercent: 110, duration: 1.45, ease: 'power2.inOut' },
      0.16
    );

    if (navEl) {
      tl.fromTo(
        navEl,
        { opacity: 0, y: -10 },
        { opacity: 1, y: 0, duration: 0.65, ease: 'power2.out' },
        0.1
      );
    }
    if (navBrand) {
      tl.fromTo(
        navBrand,
        { opacity: 0, y: 8 },
        { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' },
        0.18
      );
    }
    if (navLinks.length) {
      tl.fromTo(
        navLinks,
        { opacity: 0, y: 8 },
        { opacity: 1, y: 0, duration: 0.48, stagger: 0.05, ease: 'power2.out' },
        0.24
      );
    }
  }, []);

  // Stage elements hidden while intro plays + bind natural ScrollTrigger exit parallax
  useEffect(() => {
    const el = heroRef.current;
    if (!el || prefersReducedMotion()) return undefined;

    let prevOverflow = '';
    const navEl = document.querySelector('header');
    const navBrand = navEl ? navEl.querySelector('nav > a') : null;
    const navLinks = navEl ? Array.from(navEl.querySelectorAll('nav ul li')) : [];

    if (!hasPlayedHeroIntro) {
      prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';

      gsap.set(
        [
          '.hero-studio-glow',
          '.hero-contour-intro',
          '.hero-decor-side',
          '.hero-meta',
          '.hero-heading-main',
          '.hero-actions',
        ],
        { opacity: 0 }
      );
      if (portraitImgRef.current) {
        gsap.set(portraitImgRef.current, { opacity: 0.06, clipPath: 'inset(0% 0% 100% 0%)' });
      }
      if (navEl) gsap.set(navEl, { opacity: 0 });
      if (navBrand) gsap.set(navBrand, { opacity: 0 });
      if (navLinks.length) gsap.set(navLinks, { opacity: 0 });
      window.setTimeout(() => runHeroReveal(), 60);
    }

    const ctx = gsap.context(() => {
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

      gsap.to('.hero-decor-scroll', {
        y: -38,
        ease: 'none',
        scrollTrigger: {
          trigger: el,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.9,
        },
      });

      gsap.to('.hero-type-scroll', {
        y: -46,
        opacity: 0.22,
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
        opacity: 0.16,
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
      if (!hasPlayedHeroIntro) {
        document.body.style.overflow = prevOverflow || '';
        if (navEl) gsap.set(navEl, { clearProps: 'transform,opacity' });
        if (navBrand) gsap.set(navBrand, { clearProps: 'transform,opacity' });
        if (navLinks.length) gsap.set(navLinks, { clearProps: 'transform,opacity' });
      }
      ctx.revert();
    };
  }, [runHeroReveal]);

  // Gentle cursor-reactive studio glow & 3-layer parallax
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero || prefersReducedMotion()) return undefined;

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!finePointer.matches) return undefined;

    const target = { x: 0, y: 0, gx: 54, gy: 40 };
    const current = { x: 0, y: 0, gx: 54, gy: 40 };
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
      target.gx = 54;
      target.gy = 40;
    };

    hero.addEventListener('pointermove', onMove, { passive: true });
    hero.addEventListener('pointerleave', onLeave, { passive: true });

    const tick = (now) => {
      rafId = window.requestAnimationFrame(tick);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const ease = 1 - Math.exp(-4.5 * dt);

      current.x += (target.x - current.x) * ease;
      current.y += (target.y - current.y) * ease;
      current.gx += (target.gx - current.gx) * ease;
      current.gy += (target.gy - current.gy) * ease;

      if (bgParallaxRef.current) {
        bgParallaxRef.current.style.transform = `translate3d(${(-current.x * 16).toFixed(2)}px, ${(-current.y * 11).toFixed(2)}px, 0) scale(1.03)`;
      }
      if (portraitParallaxRef.current) {
        portraitParallaxRef.current.style.transform = `translate3d(${(current.x * 10).toFixed(2)}px, ${(current.y * 6).toFixed(2)}px, 0)`;
      }
      if (decorTypeRef.current) {
        decorTypeRef.current.style.transform = `translate3d(${(-current.x * 14).toFixed(2)}px, ${(-current.y * 8).toFixed(2)}px, 0)`;
      }
      if (sideLeftRef.current) {
        sideLeftRef.current.style.transform = `translate3d(${(current.x * 16).toFixed(2)}px, ${(current.y * 10).toFixed(2)}px, 0)`;
      }
      if (sideRightRef.current) {
        sideRightRef.current.style.transform = `translate3d(${(-current.x * 20).toFixed(2)}px, ${(-current.y * 12).toFixed(2)}px, 0)`;
      }
      if (contourParallaxRef.current) {
        contourParallaxRef.current.style.transform = `translate3d(${(-current.x * 20).toFixed(2)}px, ${(-current.y * 13).toFixed(2)}px, 0)`;
      }
      if (cursorLightRef.current) {
        cursorLightRef.current.style.background = `radial-gradient(640px circle at ${current.gx.toFixed(1)}% ${current.gy.toFixed(1)}%, rgba(143,0,255,0.22), rgba(255,0,245,0.09) 40%, transparent 74%)`;
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      hero.removeEventListener('pointermove', onMove);
      hero.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  // Hover-only fluid water ripple/wobble distortion on "SURENTHER S." (reuses #hero-liquid-filter)
  useEffect(() => {
    const heading = headingRef.current;
    const turb = turbulenceRef.current;
    const disp = displacementRef.current;
    if (!heading || !turb || !disp || prefersReducedMotion()) return undefined;

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!finePointer.matches) return undefined;

    let hovering = false;
    let strength = 0;
    let rafId = 0;
    let phase = 0;
    let lastTime = performance.now();

    const step = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const target = hovering ? 1 : 0;
      const ease = 1 - Math.exp((hovering ? -6 : -4.5) * dt);
      strength += (target - strength) * ease;

      if (strength < 0.004 && !hovering) {
        strength = 0;
        disp.setAttribute('scale', '0');
        heading.style.filter = 'none';
        rafId = 0;
        return;
      }

      phase += dt * 2.2;
      const scale = strength * 13.5;
      const fx = 0.013 + Math.sin(phase) * 0.004;
      const fy = 0.042 + Math.cos(phase * 0.85) * 0.012;
      disp.setAttribute('scale', scale.toFixed(2));
      turb.setAttribute('baseFrequency', `${fx.toFixed(4)} ${fy.toFixed(4)}`);
      rafId = window.requestAnimationFrame(step);
    };

    const onEnter = () => {
      hovering = true;
      heading.style.filter = 'url(#hero-liquid-filter)';
      lastTime = performance.now();
      if (!rafId) rafId = window.requestAnimationFrame(step);
    };

    const onLeave = () => {
      hovering = false;
      if (!rafId) rafId = window.requestAnimationFrame(step);
    };

    heading.addEventListener('pointerenter', onEnter);
    heading.addEventListener('pointerleave', onLeave);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      heading.removeEventListener('pointerenter', onEnter);
      heading.removeEventListener('pointerleave', onLeave);
      disp.setAttribute('scale', '0');
      heading.style.filter = 'none';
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
      className="relative flex min-h-[100svh] w-full flex-col justify-end overflow-hidden bg-[#050505] text-[#FFFFFF]"
    >
      {/* Inline SVG Displacement Filter for Organic Liquid Typography */}
      <svg aria-hidden="true" className="pointer-events-none fixed h-0 w-0 overflow-hidden">
        <defs>
          <filter id="hero-liquid-filter" x="-15%" y="-25%" width="130%" height="150%">
            <feTurbulence
              ref={turbulenceRef}
              type="fractalNoise"
              baseFrequency="0.015 0.052"
              numOctaves="2"
              seed="7"
              result="noise"
            />
            <feDisplacementMap
              ref={displacementRef}
              in="SourceGraphic"
              in2="noise"
              scale="0"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      {/* ═══ LAYER 1: BACKGROUND — Deep black, Electric Purple & Shocking Pink diffused glows ═══ */}
      <div
        ref={bgParallaxRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 will-change-transform"
        style={{
          background: `
            radial-gradient(ellipse 76% 72% at 54% 40%, rgba(143, 0, 255, 0.24) 0%, rgba(92, 0, 178, 0.14) 38%, rgba(18, 8, 28, 0.72) 72%, #050505 100%),
            linear-gradient(180deg, #07050A 0%, #050505 62%, #050505 100%)
          `,
        }}
      >
        <div
          className="hero-studio-glow pointer-events-none absolute left-1/2 top-[38%] h-[86vh] w-[102vw] max-w-[1320px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[152px] lg:left-[54%]"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(143, 0, 255, 0.34) 0%, rgba(255, 0, 245, 0.14) 42%, rgba(64, 0, 118, 0.08) 72%, transparent 100%)',
          }}
        />
        <div
          className="hero-studio-glow pointer-events-none absolute left-1/2 top-[32%] h-[54vh] w-[58vh] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[110px] lg:left-[54%]"
          style={{
            background:
              'radial-gradient(circle, rgba(255, 0, 245, 0.28) 0%, rgba(143, 0, 255, 0.24) 46%, transparent 80%)',
          }}
        />
      </div>

      {/* Cursor-responsive electric purple / pink ambient light */}
      <div
        ref={cursorLightRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(640px circle at 54% 40%, rgba(143,0,255,0.2), rgba(255,0,245,0.08) 40%, transparent 74%)',
        }}
      />

      {/* Organic black liquid/ink shapes + grainy purple/pink/white edge particles */}
      <HeroLiquidBackground />

      {/* Subtle purple/pink flowing contour lines */}
      <div
        ref={contourParallaxRef}
        className="hero-contour-layer pointer-events-none absolute inset-0 z-[3] will-change-transform"
      >
        <div className="hero-contour-intro h-full w-full">
          <HeroContours className="h-full w-full opacity-55" />
        </div>
      </div>

      {/* Restrained floating dust motes */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[3]">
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

      {/* ═══ LAYER 2: MIDDLE — Oversized decorative BUILD / SOLVE typography behind portrait ═══ */}
      <div
        aria-hidden="true"
        className="hero-decor-scroll pointer-events-none absolute inset-0 z-[4] flex items-center justify-between overflow-hidden px-4 sm:px-8 lg:px-14"
      >
        <div
          ref={decorTypeRef}
          className="flex w-full items-center justify-between will-change-transform"
        >
          <span
            className="hero-decor-side select-none font-bold uppercase leading-[0.82] tracking-[-0.04em] text-transparent"
            style={{
              fontFamily: 'var(--font-condensed)',
              fontSize: 'clamp(4.2rem, 15.2vw, 14.8rem)',
              WebkitTextStroke: '1px rgba(143, 0, 255, 0.28)',
              textShadow: '0 0 38px rgba(143, 0, 255, 0.14)',
            }}
          >
            BUILD
          </span>

          <span
            className="hero-decor-side select-none font-bold uppercase leading-[0.82] tracking-[-0.04em] text-white/[0.055]"
            style={{
              fontFamily: 'var(--font-condensed)',
              fontSize: 'clamp(4.2rem, 15.2vw, 14.8rem)',
            }}
          >
            SOLVE
          </span>
        </div>
      </div>

      {/* ═══ FLOATING SIDE TEXTS (opposite sides of portrait, scroll naturally with hero) ═══ */}
      <style>{`
        @keyframes hero-float-left {
          0%, 100% {
            transform: translate3d(0px, 0px, 0px);
            filter: drop-shadow(0 0 12px rgba(143, 0, 255, 0.24));
          }
          50% {
            transform: translate3d(5px, -10px, 0px);
            filter: drop-shadow(0 0 22px rgba(200, 70, 255, 0.48));
          }
        }
        @keyframes hero-float-right {
          0%, 100% {
            transform: translate3d(0px, 0px, 0px);
            filter: drop-shadow(0 0 12px rgba(143, 0, 255, 0.24));
          }
          50% {
            transform: translate3d(-5px, -12px, 0px);
            filter: drop-shadow(0 0 24px rgba(255, 0, 245, 0.42));
          }
        }
        .hero-float-left {
          animation: hero-float-left 6.8s ease-in-out infinite;
        }
        .hero-float-right {
          animation: hero-float-right 8.2s ease-in-out infinite;
          animation-delay: -2.4s;
        }
        @media (prefers-reduced-motion: reduce) {
          .hero-float-left,
          .hero-float-right {
            animation: none;
          }
        }
      `}</style>
      <div
        aria-hidden="true"
        className="hero-decor-scroll pointer-events-none absolute inset-x-0 top-[28%] z-[11] hidden sm:block lg:top-[30%]"
      >
        <div className="mx-auto flex w-full max-w-[1480px] items-start justify-between px-8 md:pl-24 lg:px-14 lg:pl-28">
          <div ref={sideLeftRef} className="will-change-transform">
            <p className="hero-float-left max-w-[23vw] select-none font-display text-[10px] font-light uppercase leading-[1.6] tracking-[0.24em] text-white/85 lg:text-[11px]">
              Computer Science
              <span className="block">and Business Systems</span>
            </p>
          </div>
          <div ref={sideRightRef} className="will-change-transform">
            <p className="hero-float-right max-w-[23vw] select-none text-right font-display text-[11px] font-light uppercase leading-[1.6] tracking-[0.28em] text-white/85 lg:text-xs">
              The Only Limit Is You.
            </p>
          </div>
        </div>
      </div>

      {/* ═══ LAYER 3: FOREGROUND — Large centered portrait with light-sweep reveal ═══ */}
      <div className="hero-portrait-scroll pointer-events-none absolute inset-x-0 bottom-0 z-[6] flex justify-center lg:left-[8%]">
        <div
          ref={portraitParallaxRef}
          className="hero-portrait-layer relative flex h-[76svh] items-end justify-center sm:h-[85svh] lg:h-[94svh]"
        >
          {!imgError ? (
            <div ref={portraitWrapRef} className="pointer-events-auto relative h-full">
              {/* Electric cyberpunk neon alpha-silhouette outline strictly BEHIND portrait */}
              <PortraitCyberOutline src={PORTRAIT_SRC} />

              <img
                ref={portraitImgRef}
                src={PORTRAIT_SRC}
                alt={portfolioData.profile.photoAlt}
                onError={() => setImgError(true)}
                className="hero-portrait-img relative z-[2] h-full w-auto max-w-none select-none object-contain object-bottom will-change-[filter,opacity,clip-path]"
                style={{ filter: 'brightness(1)' }}
              />

              {/* Soft purple light-sweep band clipped strictly to the PNG alpha boundary */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 overflow-hidden"
                style={{
                  WebkitMaskImage: `url("${PORTRAIT_SRC}")`,
                  WebkitMaskSize: 'contain',
                  WebkitMaskRepeat: 'no-repeat',
                  WebkitMaskPosition: 'center bottom',
                  maskImage: `url("${PORTRAIT_SRC}")`,
                  maskSize: 'contain',
                  maskRepeat: 'no-repeat',
                  maskPosition: 'center bottom',
                }}
              >
                <div
                  ref={portraitSweepRef}
                  className="h-[34%] w-full opacity-0 mix-blend-screen will-change-transform"
                  style={{
                    background:
                      'linear-gradient(180deg, transparent 0%, rgba(143,0,255,0.28) 28%, rgba(255,0,245,0.52) 50%, rgba(220,180,255,0.34) 64%, rgba(0,240,255,0.16) 78%, transparent 100%)',
                    filter: 'blur(10px)',
                  }}
                />
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {/* Smooth dark bottom legibility fade */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[8] h-[36vh] bg-gradient-to-t from-[#050505] via-[#050505]/70 to-transparent"
      />

      {/* Fine film grain */}
      <div
        aria-hidden="true"
        className="bg-grain pointer-events-none absolute inset-0 z-[9] opacity-30"
      />

      {/* ═══ FOREGROUND IDENTITY — Exact original position, size & bold condensed SURENTHER S. ═══ */}
      <div className="hero-type-scroll relative z-20 mx-auto w-full max-w-[1480px] px-5 pb-6 sm:px-8 md:pl-24 lg:px-12 lg:pl-28">
        <div className="hero-meta mb-3 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-white/80 sm:text-xs sm:tracking-[0.22em]">
          <span
            className="inline-block h-[1.5px] w-7 bg-gradient-to-r from-[#FF00F5] to-[#8F00FF]"
            aria-hidden="true"
          />
          <span className="whitespace-nowrap bg-gradient-to-r from-[#FF00F5] to-[#C88CFF] bg-clip-text text-transparent">
            B.Tech CSBS · 2024–2028
          </span>
          <span aria-hidden="true" className="text-white/30">
            ·
          </span>
          <span className="whitespace-nowrap">Sri Sairam Engineering College</span>
        </div>

        <div className="relative inline-block overflow-hidden">
          <h1
            ref={headingRef}
            aria-label="Surenther S."
            className="hero-heading-main whitespace-nowrap font-semibold uppercase leading-[0.88] tracking-[-0.02em] text-[#FFFFFF] will-change-transform"
            style={{
              fontFamily: 'var(--font-condensed)',
              fontSize: 'clamp(2.45rem, 11.1vw, 10.4rem)',
            }}
          >
            {FULL_NAME.split('').map((char, idx) => (
              <span
                key={idx}
                className={`hero-char inline-block ${
                  char === ' ' ? 'w-[0.24em]' : ''
                } ${
                  idx >= FULL_NAME.length - 2
                    ? 'bg-gradient-to-br from-[#FF00F5] to-[#8F00FF] bg-clip-text text-transparent'
                    : ''
                }`}
              >
                {char === ' ' ? '\u00A0' : char}
              </span>
            ))}
          </h1>

          {/* Moving pink-to-purple highlight sweep during liquid settling */}
          <span
            aria-hidden="true"
            className="hero-liquid-sheen pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-[#FF00F5]/35 to-[#8F00FF]/25 opacity-0 mix-blend-screen"
          />
        </div>

        <div className="hero-actions mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.1] pt-5 sm:mt-7">
          <div className="flex flex-wrap items-center gap-3">
            <MagneticButton>
              <button
                type="button"
                onClick={() => scrollTo('contact')}
                className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#8F00FF] to-[#FF00F5] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-white shadow-[0_0_26px_rgba(143,0,255,0.42)] transition-all duration-300 hover:shadow-[0_0_38px_rgba(143,0,255,0.62)] sm:px-6 sm:py-3"
              >
                <Mail className="h-3.5 w-3.5" />
                <span>Contact Me</span>
              </button>
            </MagneticButton>

            <MagneticButton>
              <button
                type="button"
                onClick={() => scrollTo('projects')}
                className="group inline-flex items-center gap-2 rounded-full border border-[#C8B2E6]/50 bg-transparent px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[#FFFFFF] backdrop-blur-md transition-all duration-300 hover:scale-[1.04] hover:border-[#D9A7FF]/80 hover:shadow-[0_0_24px_rgba(143,0,255,0.34)] sm:px-6 sm:py-3"
              >
                <span>View Projects</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-[#D9A7FF] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>
            </MagneticButton>
          </div>

          <button
            type="button"
            onClick={() => scrollTo('about')}
            aria-label="Scroll to About section"
            className="group hidden items-center gap-2.5 font-mono text-[10px] font-medium uppercase tracking-[0.22em] text-white/70 transition hover:text-[#FF00F5] sm:inline-flex"
          >
            <span>Scroll to explore</span>
            <ArrowDown className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-y-0.5" />
          </button>
        </div>
      </div>
    </section>
  );
}
