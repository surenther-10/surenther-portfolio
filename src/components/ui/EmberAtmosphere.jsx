import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../../lib/gsapConfig';

const PRESETS = {
  about: {
    desktopCount: 28,
    mobileCount: 12,
    speed: 0.22,
    glow: 'radial-gradient(ellipse 58% 52% at 24% 48%, rgba(255, 92, 34, 0.14), transparent 70%)',
    secondaryGlow:
      'radial-gradient(ellipse 46% 42% at 78% 68%, rgba(255, 138, 62, 0.06), transparent 72%)',
    showOrbits: false,
    orbitOpacity: 0,
  },
  skills: {
    desktopCount: 26,
    mobileCount: 12,
    speed: 0.19,
    glow: 'radial-gradient(ellipse 54% 48% at 84% 26%, rgba(255, 94, 36, 0.1), transparent 70%)',
    secondaryGlow:
      'radial-gradient(ellipse 48% 44% at 14% 74%, rgba(255, 152, 68, 0.06), transparent 72%)',
    showOrbits: true,
    orbitOpacity: 0.18,
  },
  projects: {
    desktopCount: 34,
    mobileCount: 14,
    speed: 0.24,
    glow: 'radial-gradient(ellipse 62% 56% at 68% 48%, rgba(255, 86, 32, 0.14), transparent 70%)',
    secondaryGlow:
      'radial-gradient(ellipse 50% 46% at 18% 36%, rgba(255, 136, 56, 0.075), transparent 72%)',
    showOrbits: true,
    orbitOpacity: 0.22,
  },
  experience: {
    desktopCount: 18,
    mobileCount: 8,
    speed: 0.16,
    glow: 'radial-gradient(ellipse 50% 44% at 20% 50%, rgba(255, 94, 36, 0.085), transparent 72%)',
    secondaryGlow:
      'radial-gradient(ellipse 44% 38% at 80% 44%, rgba(255, 148, 64, 0.045), transparent 74%)',
    showOrbits: false,
    orbitOpacity: 0,
  },
  certifications: {
    desktopCount: 24,
    mobileCount: 10,
    speed: 0.18,
    glow: 'radial-gradient(ellipse 56% 48% at 50% 54%, rgba(255, 98, 38, 0.11), transparent 70%)',
    secondaryGlow:
      'radial-gradient(ellipse 40% 34% at 18% 24%, rgba(255, 156, 72, 0.055), transparent 74%)',
    showOrbits: true,
    orbitOpacity: 0.15,
  },
  contact: {
    desktopCount: 26,
    mobileCount: 10,
    speed: 0.17,
    glow: 'radial-gradient(ellipse 64% 56% at 50% 62%, rgba(255, 92, 34, 0.15), transparent 70%)',
    secondaryGlow:
      'radial-gradient(ellipse 44% 38% at 26% 24%, rgba(255, 152, 68, 0.065), transparent 74%)',
    showOrbits: true,
    orbitOpacity: 0.16,
  },
};

function createEmbers(count, width, height, speedScale) {
  const palette = [
    [255, 94, 36],   // primary ember orange
    [255, 128, 52],  // warm orange
    [255, 164, 88],  // soft amber highlight
    [232, 74, 28],   // deep burnt orange
  ];

  return Array.from({ length: count }, (_, i) => {
    const depth = 0.3 + Math.random() * 0.9;
    const color = palette[i % palette.length];
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      r: (0.9 + Math.random() * 1.9) * (0.65 + depth * 0.45),
      vx: (Math.random() - 0.5) * 0.18 * speedScale * depth,
      vy: -(0.12 + Math.random() * 0.28) * speedScale * depth,
      baseAlpha: 0.14 + Math.random() * 0.36,
      twinkleSpeed: 0.6 + Math.random() * 1.3,
      twinklePhase: Math.random() * Math.PI * 2,
      depth,
      color,
      hasHalo: Math.random() > 0.68,
    };
  });
}

export default function EmberAtmosphere({ variant = 'about' }) {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const orbitRef = useRef(null);
  const preset = PRESETS[variant] || PRESETS.about;

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const reducedMotion = prefersReducedMotion();
    const isMobile = window.matchMedia('(max-width: 767px)').matches;
    const finePointer = window.matchMedia('(pointer: fine) and (hover: hover)').matches;
    const count = isMobile ? preset.mobileCount : preset.desktopCount;

    let width = root.clientWidth || window.innerWidth;
    let height = root.clientHeight || 600;
    let dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.5);
    let embers = [];
    let isVisible = true;
    let rafId = 0;
    let startTime = performance.now();

    // Cursor parallax targets (smoothly damped)
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

    const resize = () => {
      if (!root) return;
      width = root.clientWidth || window.innerWidth;
      height = root.clientHeight || 600;
      dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.5);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      embers = createEmbers(count, width, height, preset.speed);
    };

    const drawFrame = (now) => {
      const elapsed = (now - startTime) * 0.001;
      ctx.clearRect(0, 0, width, height);

      pointer.x += (pointer.tx - pointer.x) * 0.04;
      pointer.y += (pointer.ty - pointer.y) * 0.04;

      for (let i = 0; i < embers.length; i += 1) {
        const p = embers[i];
        if (!reducedMotion) {
          p.x += p.vx + Math.sin(elapsed * 0.35 + p.twinklePhase) * 0.06 * p.depth;
          p.y += p.vy;

          if (p.y < -20) {
            p.y = height + 16;
            p.x = Math.random() * width;
          }
          if (p.x < -20) p.x = width + 16;
          if (p.x > width + 20) p.x = -16;
        }

        const pulse = 0.62 + 0.38 * Math.sin(elapsed * p.twinkleSpeed + p.twinklePhase);
        const alpha = p.baseAlpha * pulse;
        const drawX = p.x + pointer.x * 16 * p.depth;
        const drawY = p.y + pointer.y * 12 * p.depth;
        const [r, g, b] = p.color;

        if (p.hasHalo) {
          const haloRadius = p.r * 5.2;
          const grad = ctx.createRadialGradient(drawX, drawY, 0, drawX, drawY, haloRadius);
          grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${(alpha * 0.55).toFixed(3)})`);
          grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(drawX, drawY, haloRadius, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${Math.min(0.85, alpha).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(drawX, drawY, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const tick = (now) => {
      rafId = requestAnimationFrame(tick);
      if (!isVisible) return;
      drawFrame(now);
    };

    const onPointerMove = (e) => {
      pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    const onScroll = () => {
      if (!orbitRef.current || reducedMotion) return;
      const rect = root.getBoundingClientRect();
      const offset = (rect.top / Math.max(window.innerHeight, 1)) * -24;
      orbitRef.current.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
    };

    resize();
    drawFrame(performance.now());

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.01 }
    );
    io.observe(root);

    window.addEventListener('resize', resize);
    if (finePointer && !reducedMotion) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
    }
    if (preset.showOrbits && !reducedMotion) {
      window.addEventListener('scroll', onScroll, { passive: true });
    }

    if (!reducedMotion) {
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
    };
  }, [preset.desktopCount, preset.mobileCount, preset.speed, preset.showOrbits]);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      {/* Diffused warm orange ambient lighting with slow breathing pulse */}
      <div
        className="animate-pulse-soft absolute inset-0"
        style={{ background: preset.glow }}
      />
      <div
        className="absolute inset-0 opacity-85"
        style={{ background: preset.secondaryGlow }}
      />

      {/* Very faint curved orbital lines with gentle scroll parallax */}
      {preset.showOrbits && (
        <div
          ref={orbitRef}
          className="absolute inset-[-6%] will-change-transform"
          style={{ opacity: preset.orbitOpacity }}
        >
          <svg
            viewBox="0 0 1440 900"
            preserveAspectRatio="xMidYMid slice"
            className="h-full w-full"
            fill="none"
          >
            <path
              d="M-120 260 C 280 90, 740 520, 1560 180"
              stroke="url(#emberOrbitGrad1)"
              strokeWidth="1"
            />
            <path
              d="M-100 680 C 360 440, 960 820, 1540 510"
              stroke="url(#emberOrbitGrad2)"
              strokeWidth="0.9"
            />
            <ellipse
              cx="720"
              cy="460"
              rx="640"
              ry="310"
              stroke="rgba(255, 118, 48, 0.28)"
              strokeWidth="0.7"
              strokeDasharray="3 10"
              transform="rotate(-8 720 460)"
            />
            <defs>
              <linearGradient id="emberOrbitGrad1" x1="0" y1="0" x2="1440" y2="0" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FF6B2B" stopOpacity="0" />
                <stop offset="35%" stopColor="#FF7A38" stopOpacity="0.65" />
                <stop offset="68%" stopColor="#FFA45B" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#FF6B2B" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="emberOrbitGrad2" x1="0" y1="0" x2="1440" y2="0" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FF5E24" stopOpacity="0" />
                <stop offset="48%" stopColor="#FFA45B" stopOpacity="0.5" />
                <stop offset="100%" stopColor="#FF5E24" stopOpacity="0" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      )}

      {/* Lightweight Canvas floating embers */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
