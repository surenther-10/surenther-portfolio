import { useEffect, useRef, useState } from 'react';
import { portfolioData } from '../../data/portfolioData';
import { gsap, prefersReducedMotion } from '../../lib/gsapConfig';

const FULL_NAME = 'SURENTHER S';
const ANCHOR_INDEX = 4; // 'N' lands first as the central collision anchor
let hasPlayedIntroOverlay = false;

// Outward multi-directional physics entries colliding into the central "N"
const COLLISION_ORDER = [
  { idx: 3, fromX: -210, fromY: -34, rot: -18, pushIdx: 4, pushDir: 5 },    // E ← left
  { idx: 5, fromX: 225, fromY: -26, rot: 17, pushIdx: 4, pushDir: -5 },     // T → right
  { idx: 2, fromX: -175, fromY: -210, rot: 20, pushIdx: 3, pushDir: 4 },    // R ↖ above-left
  { idx: 6, fromX: 185, fromY: -195, rot: -18, pushIdx: 5, pushDir: -4 },   // H ↗ above-right
  { idx: 1, fromX: -310, fromY: 42, rot: -22, pushIdx: 2, pushDir: 4 },     // U ← lower-left
  { idx: 7, fromX: 295, fromY: 38, rot: 21, pushIdx: 6, pushDir: -4 },      // E → lower-right
  { idx: 0, fromX: -375, fromY: -145, rot: -24, pushIdx: 1, pushDir: 4 },   // S ↖ far-left
  { idx: 8, fromX: 355, fromY: -135, rot: 22, pushIdx: 7, pushDir: -4 },    // R ↗ far-right
  { idx: 10, fromX: 430, fromY: 20, rot: 26, pushIdx: 8, pushDir: -5 },     // S (orange) → right
];

export default function IntroSequence({ onDone }) {
  const [visible, setVisible] = useState(() => !hasPlayedIntroOverlay && !prefersReducedMotion());
  const rootRef = useRef(null);
  const nameWrapRef = useRef(null);
  const charRefs = useRef([]);
  const impactRingRef = useRef(null);
  const portraitWrapRef = useRef(null);
  const portraitMainRef = useRef(null);
  const rgbARef = useRef(null);
  const rgbBRef = useRef(null);
  const scanlineRef = useRef(null);
  const backdropRef = useRef(null);

  useEffect(() => {
    if (!visible) {
      onDone?.();
      return undefined;
    }

    hasPlayedIntroOverlay = true;
    const isMobile = window.matchMedia('(max-width: 767px)').matches;
    const distScale = isMobile ? 0.55 : 1;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const finish = () => {
      document.body.style.overflow = prevOverflow;
      setVisible(false);
      onDone?.();
    };

    const ctx = gsap.context(() => {
      const chars = charRefs.current;
      const anchorEl = chars[ANCHOR_INDEX];
      const photoSrc = portfolioData.profile.photo;

      // Hide portrait initially in darkness
      gsap.set(portraitWrapRef.current, { opacity: 0 });
      gsap.set(portraitMainRef.current, {
        filter: 'brightness(0.14) contrast(1.42) blur(6px)',
        scale: 1.03,
      });
      if (rgbARef.current) gsap.set(rgbARef.current, { opacity: 0, x: -30 });
      if (rgbBRef.current) gsap.set(rgbBRef.current, { opacity: 0, x: 28 });
      if (scanlineRef.current) gsap.set(scanlineRef.current, { opacity: 0 });

      // Position anchor "N" off-center slightly above with dramatic arrival tilt
      if (anchorEl) {
        gsap.set(anchorEl, {
          y: -150 * distScale,
          opacity: 0,
          rotation: -14,
          scale: 1.24,
        });
      }

      // Stage remaining letters in their multi-directional launch coordinates
      COLLISION_ORDER.forEach(({ idx, fromX, fromY, rot }) => {
        const el = chars[idx];
        if (!el) return;
        gsap.set(el, {
          x: fromX * distScale,
          y: fromY * distScale,
          opacity: 0,
          rotation: rot,
          scale: 1.08,
        });
      });

      const tl = gsap.timeline({ onComplete: finish });

      // ── SCENE 1 (0.06s → 0.44s): Letter "N" lands first as the central anchor ──
      if (anchorEl) {
        tl.to(
          anchorEl,
          {
            y: 0,
            opacity: 1,
            rotation: 2,
            scale: 0.94,
            duration: 0.28,
            ease: 'power4.in',
          },
          0.06
        )
          .to(
            anchorEl,
            {
              rotation: 0,
              scale: 1,
              duration: 0.22,
              ease: 'back.out(1.9)',
            },
            0.34
          )
          .fromTo(
            impactRingRef.current,
            { scale: 0.35, opacity: 0.9 },
            { scale: 3.1, opacity: 0, duration: 0.52, ease: 'power3.out' },
            0.33
          );
      }

      // ── SCENE 2 (0.38s → 1.54s): Multi-directional collisions, bounce & spring-back ──
      COLLISION_ORDER.forEach(({ idx, pushIdx, pushDir }, order) => {
        const el = chars[idx];
        const neighbor = chars[pushIdx];
        if (!el) return;

        const t = 0.38 + order * 0.085;

        // Fly in from left / right / above & collide with slight overshoot
        tl.to(
          el,
          {
            x: 0,
            y: 0,
            opacity: 1,
            rotation: 0,
            scale: 1,
            duration: 0.38,
            ease: 'back.out(1.65)',
          },
          t
        );

        // Subtle physical recoil on the struck neighbouring letter
        if (neighbor) {
          tl.to(
            neighbor,
            {
              x: pushDir * distScale,
              duration: 0.075,
              ease: 'power2.out',
            },
            t + 0.19
          ).to(
            neighbor,
            {
              x: 0,
              duration: 0.2,
              ease: 'elastic.out(1, 0.55)',
            },
            t + 0.265
          );
        }
      });

      // ── SCENE 3 (1.56s → 2.08s): Smooth horizontal wave ripple AFTER full assembly ──
      const orderedLetters = chars.filter((_, i) => FULL_NAME[i] !== ' ' && chars[i]);
      orderedLetters.forEach((el, i) => {
        const wt = 1.56 + i * 0.042;
        tl.to(
          el,
          {
            y: -16,
            scale: 1.06,
            duration: 0.18,
            ease: 'sine.out',
          },
          wt
        ).to(
          el,
          {
            y: 0,
            scale: 1,
            duration: 0.24,
            ease: 'sine.inOut',
          },
          wt + 0.18
        );
      });

      // ── SCENE 4 (2.06s → 2.62s): Assembled name glides down into Hero position ──
      tl.to(
        nameWrapRef.current,
        {
          y: () => Math.round(window.innerHeight * 0.3),
          scale: isMobile ? 0.92 : 0.86,
          duration: 0.58,
          ease: 'power3.inOut',
        },
        2.06
      );

      // ── SCENE 5 (2.08s → 3.22s): Dark silhouette → digital glitch → clear portrait ──
      tl.to(
        portraitWrapRef.current,
        { opacity: 1, duration: 0.24, ease: 'power2.out' },
        2.08
      );

      if (!isMobile && photoSrc) {
        tl.fromTo(
          rgbARef.current,
          { x: -30, opacity: 0.82 },
          { x: 0, opacity: 0, duration: 0.96, ease: 'steps(10)' },
          2.14
        )
          .fromTo(
            rgbBRef.current,
            { x: 28, opacity: 0.74 },
            { x: 0, opacity: 0, duration: 1.0, ease: 'steps(10)' },
            2.16
          )
          .fromTo(
            scanlineRef.current,
            { opacity: 0.44 },
            { opacity: 0, duration: 0.92, ease: 'power2.out' },
            2.16
          );
      }

      tl.to(
        portraitMainRef.current,
        {
          filter: 'brightness(1) contrast(1) blur(0px)',
          scale: 1,
          duration: 0.98,
          ease: 'power3.out',
        },
        2.22
      );

      // ── SCENE 6 (3.18s → 3.68s): Dissolve seamlessly into exact existing Hero ──
      tl.to(
        [nameWrapRef.current, portraitWrapRef.current],
        {
          opacity: 0,
          duration: 0.36,
          ease: 'power2.inOut',
        },
        3.18
      ).to(
        backdropRef.current,
        {
          opacity: 0,
          duration: 0.5,
          ease: 'power2.inOut',
        },
        3.18
      );
    }, rootRef);

    return () => {
      document.body.style.overflow = prevOverflow;
      ctx.revert();
    };
  }, [visible, onDone]);

  if (!visible) return null;

  const photo = portfolioData.profile.photo;

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[120] overflow-hidden select-none"
    >
      {/* Pure dark cinematic backdrop */}
      <div
        ref={backdropRef}
        className="absolute inset-0 bg-[#040405]"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 68% 64% at 54% 44%, rgba(255, 72, 36, 0.14), rgba(8, 6, 6, 0.94) 68%, #040405 100%)',
        }}
      />

      {/* Exact existing Hero portrait — digital glitch reconstruction */}
      <div
        ref={portraitWrapRef}
        className="absolute inset-x-0 bottom-0 flex h-[80svh] items-end justify-center sm:h-[88svh] lg:left-[12%] lg:h-[95svh]"
      >
        <div className="relative h-full">
          <img
            ref={portraitMainRef}
            src={photo}
            alt=""
            className="h-full w-auto max-w-none object-contain object-bottom"
          />
          <img
            ref={rgbARef}
            src={photo}
            alt=""
            className="absolute inset-0 h-full w-full object-contain object-bottom"
            style={{
              clipPath: 'inset(14% 0% 54% 0%)',
              filter: 'drop-shadow(-6px 0 0 rgba(255, 77, 46, 0.85)) contrast(1.12)',
            }}
          />
          <img
            ref={rgbBRef}
            src={photo}
            alt=""
            className="absolute inset-0 h-full w-full object-contain object-bottom"
            style={{
              clipPath: 'inset(46% 0% 20% 0%)',
              filter: 'drop-shadow(6px 0 0 rgba(56, 220, 235, 0.78)) contrast(1.12)',
            }}
          />
          <div
            ref={scanlineRef}
            className="absolute inset-0"
            style={{
              backgroundImage:
                'repeating-linear-gradient(to bottom, rgba(255,255,255,0.16) 0px, rgba(255,255,255,0.16) 1px, transparent 1px, transparent 4px)',
              maskImage: `url(${photo})`,
              WebkitMaskImage: `url(${photo})`,
              maskSize: 'contain',
              WebkitMaskSize: 'contain',
              maskPosition: 'bottom center',
              WebkitMaskPosition: 'bottom center',
              maskRepeat: 'no-repeat',
              WebkitMaskRepeat: 'no-repeat',
            }}
          />
        </div>
      </div>

      {/* Centered physics-colliding name assembly anchored on "N" */}
      <div className="absolute inset-0 flex items-center justify-center px-5">
        <div ref={nameWrapRef} className="relative flex flex-col items-center">
          {/* Subtle orange impact ripple under the anchor "N" */}
          <div
            ref={impactRingRef}
            className="pointer-events-none absolute left-[41%] top-1/2 h-16 w-16 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#FF6B2B]/65 opacity-0 blur-[1px]"
          />

          <p
            className="whitespace-nowrap font-semibold uppercase leading-[0.88] tracking-[-0.02em] text-[#F5F3EF]"
            style={{
              fontFamily: 'var(--font-condensed)',
              fontSize: 'clamp(2.55rem, 11.4vw, 10.2rem)',
            }}
          >
            {FULL_NAME.split('').map((char, idx) => (
              <span
                key={idx}
                ref={(el) => {
                  charRefs.current[idx] = el;
                }}
                className={`inline-block will-change-transform ${
                  char === ' ' ? 'w-[0.24em]' : ''
                } ${idx === FULL_NAME.length - 1 ? 'text-[#FF4D2E]' : ''}`}
              >
                {char === ' ' ? '\u00A0' : char}
              </span>
            ))}
          </p>
        </div>
      </div>
    </div>
  );
}
