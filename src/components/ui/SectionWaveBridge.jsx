import { useEffect, useRef } from 'react';
import { gsap, ScrollTrigger, prefersReducedMotion } from '../../lib/gsapConfig';

const W = 1440;
const H = 200;

function buildWavePath(p, flip = false) {
  const waveEnv = Math.sin(Math.min(1, p * 1.15) * Math.PI);
  const dir = flip ? -1 : 1;
  const c1Y = 114 - waveEnv * 64 * dir + (1 - p) * 20;
  const midY = 102 + waveEnv * 54 * dir - (1 - p) * 14;
  const c2Y = 114 - waveEnv * 68 * dir + p * 10;

  return [
    `M 0 ${H}`,
    `L 0 ${Math.round(120 - waveEnv * 18 * dir)}`,
    `C ${W * 0.24} ${Math.round(c1Y)}, ${W * 0.38} ${Math.round(midY)}, ${W * 0.54} ${Math.round(108 - waveEnv * 30 * dir)}`,
    `C ${W * 0.72} ${Math.round(c2Y)}, ${W * 0.86} ${Math.round(122 + waveEnv * 22 * dir)}, ${W} ${Math.round(112 - waveEnv * 14 * dir)}`,
    `L ${W} ${H}`,
    'Z',
  ].join(' ');
}

function buildWaveEdge(p, flip = false) {
  const waveEnv = Math.sin(Math.min(1, p * 1.15) * Math.PI);
  const dir = flip ? -1 : 1;
  const c1Y = 114 - waveEnv * 64 * dir + (1 - p) * 20;
  const midY = 102 + waveEnv * 54 * dir - (1 - p) * 14;
  const c2Y = 114 - waveEnv * 68 * dir + p * 10;

  return [
    `M 0 ${Math.round(120 - waveEnv * 18 * dir)}`,
    `C ${W * 0.24} ${Math.round(c1Y)}, ${W * 0.38} ${Math.round(midY)}, ${W * 0.54} ${Math.round(108 - waveEnv * 30 * dir)}`,
    `C ${W * 0.72} ${Math.round(c2Y)}, ${W * 0.86} ${Math.round(122 + waveEnv * 22 * dir)}, ${W} ${Math.round(112 - waveEnv * 14 * dir)}`,
  ].join(' ');
}

export default function SectionWaveBridge({
  bridgeId = 'default',
  flip = false,
  subtle = false,
}) {
  const wrapRef = useRef(null);
  const fillPathRef = useRef(null);
  const glowPathRef = useRef(null);
  const rimPathRef = useRef(null);

  const glowFilterId = `bridge-glow-${bridgeId}`;
  const rimGradId = `bridge-grad-${bridgeId}`;

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return undefined;

    if (prefersReducedMotion()) {
      if (glowPathRef.current) glowPathRef.current.style.opacity = '0';
      if (rimPathRef.current) rimPathRef.current.style.opacity = '0';
      return undefined;
    }

    const ctx = gsap.context(() => {
      const applyWave = (p) => {
        if (fillPathRef.current) fillPathRef.current.setAttribute('d', buildWavePath(p, flip));
        const edge = buildWaveEdge(p, flip);
        const peak = subtle ? 0.65 : 0.85;
        if (glowPathRef.current) {
          glowPathRef.current.setAttribute('d', edge);
          glowPathRef.current.style.opacity = (Math.sin(p * Math.PI) * peak).toFixed(3);
        }
        if (rimPathRef.current) {
          rimPathRef.current.setAttribute('d', edge);
          rimPathRef.current.style.opacity = (Math.sin(p * Math.PI) * (peak - 0.08)).toFixed(3);
        }
      };

      applyWave(0);

      ScrollTrigger.create({
        id: `wave-bridge-${bridgeId}`,
        trigger: el,
        start: 'top 95%',
        end: 'bottom 18%',
        scrub: 0.6,
        invalidateOnRefresh: true,
        onUpdate: (self) => applyWave(self.progress),
      });
    }, el);

    return () => ctx.revert();
  }, [bridgeId, flip, subtle]);

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className="pointer-events-none relative z-0 -my-12 h-[120px] w-full overflow-hidden sm:-my-16 sm:h-[160px] lg:-my-20 lg:h-[190px]"
    >
      <svg
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="none"
        className="block h-full w-full"
      >
        <defs>
          <filter id={glowFilterId} x="-10%" y="-40%" width="120%" height="180%">
            <feGaussianBlur stdDeviation="11" />
          </filter>
          <linearGradient id={rimGradId} x1="0" y1="0" x2={W} y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#3B0070" stopOpacity="0" />
            <stop offset="28%" stopColor="#8F00FF" stopOpacity="0.88" />
            <stop offset="52%" stopColor="#E599FF" stopOpacity="1" />
            <stop offset="76%" stopColor="#8F00FF" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#3B0070" stopOpacity="0" />
          </linearGradient>
        </defs>

        <path
          ref={fillPathRef}
          d={buildWavePath(0, flip)}
          fill="rgba(7, 6, 6, 0)"
        />
        <path
          ref={glowPathRef}
          d={buildWaveEdge(0, flip)}
          fill="none"
          stroke={`url(#${rimGradId})`}
          strokeWidth="16"
          strokeLinecap="round"
          filter={`url(#${glowFilterId})`}
          style={{ opacity: 0 }}
        />
        <path
          ref={rimPathRef}
          d={buildWaveEdge(0, flip)}
          fill="none"
          stroke={`url(#${rimGradId})`}
          strokeWidth="1.9"
          strokeLinecap="round"
          style={{ opacity: 0 }}
        />
      </svg>
    </div>
  );
}
