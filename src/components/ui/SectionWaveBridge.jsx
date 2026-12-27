import { useEffect, useRef } from 'react';
import { gsap, ScrollTrigger, prefersReducedMotion } from '../../lib/gsapConfig';

const W = 1440;
const H = 220;

// Morphs smoothly between a gentle inward hourglass curve, a flowing wave crest,
// and a clean flat horizon line as scroll progress advances 0 -> 1.
function buildWavePath(p) {
  // Curve amplitude peaks smoothly near p = 0.45 and relaxes to 0 at p = 1
  const waveEnv = Math.sin(Math.min(1, p * 1.15) * Math.PI);
  const c1Y = 128 - waveEnv * 76 + (1 - p) * 28;
  const midY = 112 + waveEnv * 64 - (1 - p) * 18;
  const c2Y = 128 - waveEnv * 84 + p * 12;

  return [
    `M 0 ${H}`,
    `L 0 ${Math.round(134 - waveEnv * 22)}`,
    `C ${W * 0.24} ${Math.round(c1Y)}, ${W * 0.38} ${Math.round(midY)}, ${W * 0.54} ${Math.round(118 - waveEnv * 36)}`,
    `C ${W * 0.72} ${Math.round(c2Y)}, ${W * 0.86} ${Math.round(136 + waveEnv * 26)}, ${W} ${Math.round(124 - waveEnv * 18)}`,
    `L ${W} ${H}`,
    'Z',
  ].join(' ');
}

function buildWaveEdge(p) {
  const waveEnv = Math.sin(Math.min(1, p * 1.15) * Math.PI);
  const c1Y = 128 - waveEnv * 76 + (1 - p) * 28;
  const midY = 112 + waveEnv * 64 - (1 - p) * 18;
  const c2Y = 128 - waveEnv * 84 + p * 12;

  return [
    `M 0 ${Math.round(134 - waveEnv * 22)}`,
    `C ${W * 0.24} ${Math.round(c1Y)}, ${W * 0.38} ${Math.round(midY)}, ${W * 0.54} ${Math.round(118 - waveEnv * 36)}`,
    `C ${W * 0.72} ${Math.round(c2Y)}, ${W * 0.86} ${Math.round(136 + waveEnv * 26)}, ${W} ${Math.round(124 - waveEnv * 18)}`,
  ].join(' ');
}

export default function SectionWaveBridge() {
  const wrapRef = useRef(null);
  const fillPathRef = useRef(null);
  const glowPathRef = useRef(null);
  const rimPathRef = useRef(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return undefined;

    if (prefersReducedMotion()) {
      if (glowPathRef.current) glowPathRef.current.style.opacity = '0';
      if (rimPathRef.current) rimPathRef.current.style.opacity = '0';
      return undefined;
    }

    const ctx = gsap.context(() => {
      const proxy = { p: 0 };

      const applyWave = (p) => {
        if (fillPathRef.current) fillPathRef.current.setAttribute('d', buildWavePath(p));
        const edge = buildWaveEdge(p);
        if (glowPathRef.current) {
          glowPathRef.current.setAttribute('d', edge);
          glowPathRef.current.style.opacity = (Math.sin(p * Math.PI) * 0.85).toFixed(3);
        }
        if (rimPathRef.current) {
          rimPathRef.current.setAttribute('d', edge);
          rimPathRef.current.style.opacity = (Math.sin(p * Math.PI) * 0.78).toFixed(3);
        }
      };

      applyWave(0);

      // Scrub-linked organic wave bridge between About and Skills (works forward & reverse)
      ScrollTrigger.create({
        id: 'about-skills-wave-bridge',
        trigger: el,
        start: 'top 94%',
        end: 'bottom 18%',
        scrub: 0.65,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          applyWave(self.progress);
        },
      });

      // Gentle reversible exit drift on the About section content as wave arrives
      const aboutContent = document.querySelector('#about .about-content-col');
      const aboutMascot = document.querySelector('#about .about-mascot-col');
      if (aboutContent) {
        gsap.to(aboutContent, {
          y: -36,
          opacity: 0.28,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top 96%',
            end: 'bottom 32%',
            scrub: 0.65,
          },
        });
      }
      if (aboutMascot) {
        gsap.to(aboutMascot, {
          y: -26,
          opacity: 0.25,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top 96%',
            end: 'bottom 32%',
            scrub: 0.65,
          },
        });
      }

      // Smooth reversible reveal on Skills opening scene as wave passes
      const skillsEl = document.getElementById('skills');
      if (skillsEl) {
        gsap.fromTo(
          skillsEl,
          { opacity: 0.55 },
          {
            opacity: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: el,
              start: 'top 80%',
              end: 'bottom 34%',
              scrub: 0.55,
            },
          }
        );
      }
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className="pointer-events-none relative z-20 -mt-20 h-[140px] w-full overflow-hidden sm:-mt-28 sm:h-[190px] lg:-mt-32 lg:h-[220px]"
    >
      <svg
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="none"
        className="block h-full w-full"
      >
        <defs>
          <filter id="bridge-orange-glow" x="-10%" y="-40%" width="120%" height="180%">
            <feGaussianBlur stdDeviation="12" />
          </filter>
          <linearGradient id="bridge-rim-grad" x1="0" y1="0" x2={W} y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FF5E24" stopOpacity="0" />
            <stop offset="28%" stopColor="#FF6B2B" stopOpacity="0.9" />
            <stop offset="52%" stopColor="#FFA45B" stopOpacity="1" />
            <stop offset="76%" stopColor="#FF6B2B" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#FF5E24" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Smooth dark fill seamlessly blending About bottom into Skills top */}
        <path
          ref={fillPathRef}
          d={buildWavePath(0)}
          fill="#050506"
        />

        {/* Soft glowing orange wave edge */}
        <path
          ref={glowPathRef}
          d={buildWaveEdge(0)}
          fill="none"
          stroke="url(#bridge-rim-grad)"
          strokeWidth="18"
          strokeLinecap="round"
          filter="url(#bridge-orange-glow)"
          style={{ opacity: 0 }}
        />

        {/* Crisp amber-orange fluid crest filament */}
        <path
          ref={rimPathRef}
          d={buildWaveEdge(0)}
          fill="none"
          stroke="url(#bridge-rim-grad)"
          strokeWidth="2"
          strokeLinecap="round"
          style={{ opacity: 0 }}
        />
      </svg>
    </div>
  );
}
