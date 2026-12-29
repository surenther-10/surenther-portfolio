import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../../lib/gsapConfig';

/**
 * Layer 1 Electric Neon Background:
 * Slow organic black liquid/ink-like shapes drifting over the deep-black,
 * electric-purple (#8F00FF) & shocking-pink (#FF00F5) atmosphere,
 * rimmed with subtle grainy white/purple/pink particles travelling along each edge.
 * Automatically pauses when scrolled out of view.
 */
export default function HeroLiquidBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || prefersReducedMotion()) return undefined;

    const ctx = canvas.getContext('2d');
    let vw = 0;
    let vh = 0;
    let rafId = 0;
    let isVisible = true;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      vw = parent.clientWidth || window.innerWidth;
      vh = parent.clientHeight || window.innerHeight;
      canvas.width = Math.round(vw * dpr);
      canvas.height = Math.round(vh * dpr);
      canvas.style.width = `${vw}px`;
      canvas.style.height = `${vh}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 }
    );
    observer.observe(canvas);

    const blobs = [
      { cx: 0.14, cy: 0.24, r: 0.24, speed: 0.25, seed: 0.5, grainCount: 52 },
      { cx: 0.87, cy: 0.28, r: 0.22, speed: 0.2, seed: 2.3, grainCount: 46 },
      { cx: 0.84, cy: 0.82, r: 0.26, speed: 0.18, seed: 4.1, grainCount: 54 },
    ];

    const getBlobRadius = (angle, baseR, t, seed) =>
      baseR *
      (1 +
        0.16 * Math.sin(angle * 3 + t * 0.9 + seed) +
        0.11 * Math.cos(angle * 2 - t * 0.65 + seed * 1.4) +
        0.065 * Math.sin(angle * 5 + t * 1.2 + seed * 0.7));

    const draw = (now) => {
      rafId = window.requestAnimationFrame(draw);
      if (!isVisible || vw === 0 || vh === 0) return;

      const t = now * 0.001;
      ctx.clearRect(0, 0, vw, vh);
      const minDim = Math.min(vw, vh);
      const samples = 48;

      blobs.forEach((b, bIdx) => {
        const cx = vw * (b.cx + Math.sin(t * b.speed * 0.7 + b.seed) * 0.032);
        const cy = vh * (b.cy + Math.cos(t * b.speed * 0.6 + b.seed) * 0.036);
        const baseR = Math.max(vw * 0.19, minDim * b.r);

        const pts = new Array(samples);
        for (let i = 0; i < samples; i++) {
          const angle = (i / samples) * Math.PI * 2;
          const r = getBlobRadius(angle, baseR, t * b.speed * 2.0, b.seed);
          pts[i] = { x: cx + Math.cos(angle) * r, y: cy + Math.sin(angle) * r };
        }

        ctx.save();
        ctx.beginPath();
        const firstMidX = (pts[samples - 1].x + pts[0].x) * 0.5;
        const firstMidY = (pts[samples - 1].y + pts[0].y) * 0.5;
        ctx.moveTo(firstMidX, firstMidY);
        for (let i = 0; i < samples; i++) {
          const next = pts[(i + 1) % samples];
          const midX = (pts[i].x + next.x) * 0.5;
          const midY = (pts[i].y + next.y) * 0.5;
          ctx.quadraticCurveTo(pts[i].x, pts[i].y, midX, midY);
        }
        ctx.closePath();

        const fillGrad = ctx.createRadialGradient(cx, cy, baseR * 0.15, cx, cy, baseR * 1.2);
        fillGrad.addColorStop(0, 'rgba(5, 5, 5, 0.9)');
        fillGrad.addColorStop(0.76, 'rgba(8, 6, 12, 0.64)');
        fillGrad.addColorStop(1, 'rgba(5, 5, 5, 0)');
        ctx.fillStyle = fillGrad;
        ctx.fill();

        // Restrained purple / pink rim stroke along the ink edge
        ctx.strokeStyle =
          bIdx % 2 === 0 ? 'rgba(143, 0, 255, 0.14)' : 'rgba(255, 0, 245, 0.11)';
        ctx.lineWidth = 1.15;
        ctx.stroke();
        ctx.restore();

        // Grainy white, purple & pink particles travelling smoothly along each contour
        for (let k = 0; k < b.grainCount; k++) {
          const frac = ((k / b.grainCount) + t * 0.02 * (k % 2 === 0 ? 1 : -0.65)) % 1;
          const angle = (frac < 0 ? frac + 1 : frac) * Math.PI * 2;
          const r =
            getBlobRadius(angle, baseR, t * b.speed * 2.0, b.seed) +
            Math.sin(t * 1.2 + k * 2.7) * 9;
          const gx = cx + Math.cos(angle) * r;
          const gy = cy + Math.sin(angle) * r;
          const size = k % 5 === 0 ? 2.0 : 1.25;
          const alpha = 0.16 + 0.28 * Math.abs(Math.sin(t * 0.95 + k * 1.3));
          if (k % 4 === 0) {
            ctx.fillStyle = `rgba(255, 0, 245, ${(alpha * 0.9).toFixed(2)})`;
          } else if (k % 3 === 0) {
            ctx.fillStyle = `rgba(143, 0, 255, ${alpha.toFixed(2)})`;
          } else {
            ctx.fillStyle = `rgba(255, 255, 255, ${(alpha * 0.8).toFixed(2)})`;
          }
          ctx.fillRect(gx, gy, size, size);
        }
      });
    };

    rafId = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      observer.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[2] opacity-95"
    />
  );
}
