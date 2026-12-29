import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../../lib/gsapConfig';

const PORTRAIT_SRC = '/images/particle-portrait.jpeg';

// Portfolio Electric Neon monochrome stipple palette (ABGR little-endian for fast Uint32Array stamping)
const COLOR_SILVER_WHITE = [242, 234, 255]; // #F2EAFF
const COLOR_LAVENDER = [196, 161, 255];     // #C4A1FF
const COLOR_VIOLET = [168, 85, 247];        // #A855F7
const COLOR_DEEP_PURPLE = [53, 32, 71];     // #352047

function lerpColor(c0, c1, t) {
  return [
    Math.round(c0[0] + (c1[0] - c0[0]) * t),
    Math.round(c0[1] + (c1[1] - c0[1]) * t),
    Math.round(c0[2] + (c1[2] - c0[2]) * t),
  ];
}

function getStippleColor(tone) {
  // tone: 0 (deep shadow) -> 1 (brightest highlight)
  if (tone < 0.3) return lerpColor(COLOR_DEEP_PURPLE, COLOR_VIOLET, tone / 0.3);
  if (tone < 0.65) return lerpColor(COLOR_VIOLET, COLOR_LAVENDER, (tone - 0.3) / 0.35);
  return lerpColor(COLOR_LAVENDER, COLOR_SILVER_WHITE, (tone - 0.65) / 0.35);
}

/**
 * Isolates the dark subject from the pale textured background using a
 * border-seeded BFS flood-fill (top, left, right borders).
 * Preserves bright skin/sunglass highlights inside the person!
 */
function buildForegroundMask(lums, w, h) {
  const total = w * h;
  const visited = new Uint8Array(total);
  const bg = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const push = (x, y) => {
    if (x < 0 || x >= w || y < 0 || y >= h) return;
    const idx = y * w + x;
    if (visited[idx]) return;
    visited[idx] = 1;
    if (lums[idx] >= 186) {
      bg[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < w; x++) push(x, 0);
  for (let y = 0; y < h; y++) {
    push(0, y);
    push(w - 1, y);
  }

  while (head < tail) {
    const idx = queue[head++];
    const x = idx % w;
    const y = (idx - x) / w;
    push(x + 1, y);
    push(x - 1, y);
    push(x, y + 1);
    push(x, y - 1);
  }

  return bg;
}

/**
 * High-resolution photographic stipple/pointillism portrait using fast typed-array
 * ImageData pixel rendering (up to 32,000 tiny 1px–1.5px dots at smooth 60fps).
 * Uses border flood-fill foreground segmentation + luminance-driven stipple density
 * + gradient contour boost in the exact #F2EAFF / #C4A1FF / #A855F7 / #352047 palette.
 */
export default function SkillsParticlePortrait({ className = '' }) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return undefined;

    const ctx = canvas.getContext('2d', { alpha: true });
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';
    img.src = PORTRAIT_SRC;

    let rafId = 0;
    let cancelled = false;
    let isVisible = true;
    let count = 0;
    let w = 0;
    let h = 0;

    // Flat typed arrays for ultra-fast 32,000-particle spring simulation
    let hx;
    let hy;
    let px;
    let py;
    let vx;
    let vy;
    let pR;
    let pG;
    let pB;
    let pA;
    let pBig; // 0 = crisp 1px dot, 1 = soft 2px highlight dot
    let pFlow; // 0 = anchored portrait dot, 1 = continuously flowing rightward wisp
    let pFlowPhase;
    let pFlowSpeed;
    let pFlowDist;
    let pFlowAmpY;

    let frameBuffer = null;
    const pointer = { x: -9999, y: -9999, active: false };

    const buildPortrait = () => {
      if (!img.complete || img.naturalWidth === 0) return;

      const rect = wrap.getBoundingClientRect();
      w = Math.max(260, Math.round(rect.width));
      h = Math.max(300, Math.round(rect.height));

      // Native 1:1 CSS-pixel buffer for ultra-crisp fine stipple dots & blazing speed
      canvas.width = w;
      canvas.height = h;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      frameBuffer = ctx.createImageData(w, h);

      // Fit proportionally ~35% larger inside the container while preserving aspect ratio
      const imgAspect = img.naturalWidth / img.naturalHeight;
      const boxAspect = w / h;
      let drawW = w;
      let drawH = h;
      if (imgAspect > boxAspect) {
        drawH = w / imgAspect;
      } else {
        drawW = h * imgAspect;
      }
      const zoom = 1.38;
      drawW *= zoom;
      drawH *= zoom;
      const offsetX = (w - drawW) * 0.5;
      // Shift downward ~6.5% of container height so both complete shoulders remain visible
      const offsetY = (h - drawH) * 0.5 + h * 0.095;

      const ow = Math.max(180, Math.round(drawW));
      const oh = Math.max(220, Math.round(drawH));

      const off = document.createElement('canvas');
      off.width = ow;
      off.height = oh;
      const offCtx = off.getContext('2d', { willReadFrequently: true });
      offCtx.drawImage(img, 0, 0, ow, oh);
      const data = offCtx.getImageData(0, 0, ow, oh).data;

      const lums = new Float32Array(ow * oh);
      for (let i = 0; i < ow * oh; i++) {
        const p = i * 4;
        lums[i] = data[p] * 0.299 + data[p + 1] * 0.587 + data[p + 2] * 0.114;
      }

      const bgMask = buildForegroundMask(lums, ow, oh);
      const isMobile = window.innerWidth < 768;
      const maxParticles = isMobile ? 12000 : 32000;

      // Collect candidate stipple points weighted by luminance + local facial edge contrast
      const cX = [];
      const cY = [];
      const cR = [];
      const cG = [];
      const cB = [];
      const cA = [];
      const cBig = [];

      const smoothstep = (e0, e1, v) => {
        const t = Math.max(0, Math.min(1, (v - e0) / (e1 - e0)));
        return t * t * (3 - 2 * t);
      };

      const yMin = Math.round(oh * 0.14);
      const yMax = Math.round(oh * 0.95);
      const stride = isMobile ? 2 : 1;

      for (let y = yMin; y < yMax; y += stride) {
        const yn = y / oh;
        // Continuous smooth weights (ZERO hard horizontal cutoffs or seams!)
        const wHair = 1 - smoothstep(0.32, 0.48, yn);
        const wShirt = smoothstep(0.6, 0.78, yn);
        const wFaceY = smoothstep(0.3, 0.4, yn) * (1 - smoothstep(0.58, 0.72, yn));

        for (let x = 2; x < ow - 2; x += stride) {
          const idx = y * ow + x;
          if (bgMask[idx]) continue;

          const lum = lums[idx];
          const isEdge =
            bgMask[idx - 1] || bgMask[idx + 1] || bgMask[idx - ow] || bgMask[idx + ow];

          const gx = Math.abs(lums[idx + 1] - lums[idx - 1]);
          const gy = Math.abs(lums[idx + ow] - lums[idx - ow]);
          const grad = Math.min(1, (gx + gy) / 95);

          // S-curve contrast normalization matching reference stipple drama
          const norm = Math.max(0, Math.min(1, (lum - 10) / 182));
          const tone = Math.pow(norm, 0.78);

          const xn = x / ow;
          const wFaceX = smoothstep(0.18, 0.3, xn) * (1 - smoothstep(0.7, 0.82, xn));
          const wFace = wFaceY * wFaceX;

          // Smoothly blended probability across face, hair, neck & shirt (zero seams!)
          const baseProb = 0.03 + tone * 0.4 + grad * 0.45;
          const faceProb = 0.045 + tone * 0.62 + grad * 0.58;
          const hairProb = 0.04 + Math.max(tone, grad * 1.1) * 0.52;
          const shirtProb = 0.015 + grad * 0.28 + tone * 0.14;

          let prob = baseProb;
          prob = prob * (1 - wHair) + hairProb * wHair;
          prob = prob * (1 - wFace) + faceProb * wFace;
          prob = prob * (1 - wShirt) + shirtProb * wShirt;
          if (isEdge) prob = Math.max(prob, 0.72);

          if (Math.random() > Math.min(0.95, prob)) continue;

          const sx = offsetX + x + (Math.random() - 0.5) * 0.65;
          const sy = offsetY + y + (Math.random() - 0.5) * 0.65;
          if (sx < 0 || sx >= w || sy < 0 || sy >= h) continue;

          // Smoothly blended tonal colour & opacity (zero abrupt horizontal transitions!)
          const baseTone = Math.max(0.05, tone * 0.7 + grad * 0.32);
          const faceTone = Math.min(1, tone * 1.12 + grad * 0.25);
          const hairTone = Math.min(1, Math.max(tone * 0.95, grad * 0.9));
          let colorTone = baseTone;
          colorTone = colorTone * (1 - wHair) + hairTone * wHair;
          colorTone = colorTone * (1 - wFace) + faceTone * wFace;
          colorTone = colorTone * (1 - wShirt) + Math.max(0.08, tone * 0.45 + grad * 0.4) * wShirt;
          if (isEdge) colorTone = Math.max(colorTone, 0.58);

          const [r, g, b] = getStippleColor(colorTone);
          const alpha = Math.min(
            1,
            (0.18 + colorTone * 0.62) * (1 - wFace * 0.0 + wFace * 0.18) + (isEdge ? 0.18 : 0)
          );

          cX.push(sx);
          cY.push(sy);
          cR.push(r);
          cG.push(g);
          cB.push(b);
          cA.push(alpha);
          cBig.push(colorTone > 0.72 && Math.random() > 0.62 ? 1 : 0);
        }
      }

      // Uniform subsample if over budget
      const total = cX.length;
      const keep = Math.min(total, maxParticles);
      const stepKeep = total / Math.max(1, keep);

      count = keep;
      hx = new Float32Array(count);
      hy = new Float32Array(count);
      px = new Float32Array(count);
      py = new Float32Array(count);
      vx = new Float32Array(count);
      vy = new Float32Array(count);
      pR = new Uint8Array(count);
      pG = new Uint8Array(count);
      pB = new Uint8Array(count);
      pA = new Float32Array(count);
      pBig = new Uint8Array(count);
      pFlow = new Uint8Array(count);
      pFlowPhase = new Float32Array(count);
      pFlowSpeed = new Float32Array(count);
      pFlowDist = new Float32Array(count);
      pFlowAmpY = new Float32Array(count);

      for (let i = 0; i < count; i++) {
        const src = Math.floor(i * stepKeep);
        hx[i] = cX[src];
        hy[i] = cY[src];
        px[i] = cX[src];
        py[i] = cY[src];
        pR[i] = cR[src];
        pG[i] = cG[src];
        pB[i] = cB[src];
        pA[i] = cA[src];
        pBig[i] = cBig[src];

        // ~18% of particles continuously stream rightward & regenerate seamlessly,
        // keeping the remaining ~82% anchored with delicate shimmer so the face stays sharp!
        const xNorm = (cX[src] - offsetX) / Math.max(1, drawW);
        const flowChance = xNorm > 0.56 ? 0.34 : 0.14;
        const isFlowing = Math.random() < flowChance;
        pFlow[i] = isFlowing ? 1 : 0;
        pFlowPhase[i] = Math.random();
        pFlowSpeed[i] = isFlowing ? 0.12 + Math.random() * 0.14 : 0.4 + Math.random() * 0.6;
        pFlowDist[i] = 52 + Math.random() * 110;
        pFlowAmpY[i] = (Math.random() - 0.5) * 18;
      }
    };

    const stamp = (d, x, y, r, g, b, a) => {
      if (x < 0 || x >= w || y < 0 || y >= h) return;
      const idx = (y * w + x) * 4;
      // Additive blend against pure black for delicate luminous stipple depth
      const nr = d[idx] + r * a;
      const ng = d[idx + 1] + g * a;
      const nb = d[idx + 2] + b * a;
      const na = d[idx + 3] + 255 * a;
      d[idx] = nr > 255 ? 255 : nr;
      d[idx + 1] = ng > 255 ? 255 : ng;
      d[idx + 2] = nb > 255 ? 255 : nb;
      d[idx + 3] = na > 255 ? 255 : na;
    };

    let lastFrameTime = performance.now();

    const renderFrame = (interactive, now = performance.now()) => {
      if (!frameBuffer) return;
      const d = frameBuffer.data;
      d.fill(0);

      const dt = Math.min((now - lastFrameTime) / 1000, 0.05);
      lastFrameTime = now;
      const t = now * 0.001;

      const active = interactive && pointer.active;
      const mx = pointer.x;
      const my = pointer.y;
      const radius = w < 420 ? 64 : 88;
      const rSq = radius * radius;
      const spring = 0.085;
      const friction = 0.8;
      const repel = 6.2;

      for (let i = 0; i < count; i++) {
        let x = px[i];
        let y = py[i];
        let targetX = hx[i];
        let targetY = hy[i];
        let alphaMul = 1;

        if (interactive) {
          if (pFlow[i]) {
            // Continuous rightward streaming lifecycle with smooth fade-in from left & fade-out right
            let phase = pFlowPhase[i] + pFlowSpeed[i] * dt;
            if (phase >= 1) phase -= 1;
            pFlowPhase[i] = phase;

            // Starts gently left of home (-16px), passes cleanly through portrait, drifts rightward
            targetX = hx[i] - 16 + phase * pFlowDist[i];
            targetY = hy[i] + Math.sin(phase * Math.PI * 2 + i * 0.1) * pFlowAmpY[i] * 0.45;

            if (phase < 0.2) {
              alphaMul = phase / 0.2;
            } else if (phase > 0.62) {
              alphaMul = Math.max(0, (1 - phase) / 0.38);
            }

            // On wraparound, softly reset particle straight to left entry to prevent streaking
            if (phase < 0.04) {
              x = targetX;
              y = targetY;
              vx[i] = 0;
              vy[i] = 0;
            }
          } else {
            // Anchored portrait particles gently breathe & shimmer rightward subtly (face stays crisp!)
            const sway = Math.sin(t * pFlowSpeed[i] * 1.6 + pFlowPhase[i] * 6.283);
            targetX = hx[i] + sway * 1.15;
            targetY = hy[i] + Math.cos(t * pFlowSpeed[i] * 1.2 + pFlowPhase[i] * 6.283) * 0.65;
            alphaMul = 0.88 + 0.12 * sway;
          }

          let dvx = vx[i];
          let dvy = vy[i];

          if (active) {
            const dx = x - mx;
            const dy = y - my;
            const distSq = dx * dx + dy * dy;
            if (distSq < rSq && distSq > 0.01) {
              const dist = Math.sqrt(distSq);
              const f = ((radius - dist) / radius) * repel;
              dvx += (dx / dist) * f;
              dvy += (dy / dist) * f;
            }
          }

          // Smooth spring back onto each particle's natural portrait/flowing target
          dvx += (targetX - x) * spring;
          dvy += (targetY - y) * spring;
          dvx *= friction;
          dvy *= friction;
          x += dvx;
          y += dvy;
          px[i] = x;
          py[i] = y;
          vx[i] = dvx;
          vy[i] = dvy;
        }

        const a = pA[i] * alphaMul;
        if (a < 0.025) continue;

        const ix = x | 0;
        const iy = y | 0;
        const r = pR[i];
        const g = pG[i];
        const b = pB[i];

        stamp(d, ix, iy, r, g, b, a);
        // Subtle 1px micro-cluster ONLY on brightest specular highlights
        if (pBig[i]) {
          const sa = a * 0.42;
          stamp(d, ix + 1, iy, r, g, b, sa);
          stamp(d, ix, iy + 1, r, g, b, sa);
        }
      }

      ctx.putImageData(frameBuffer, 0, 0);
    };

    const tick = (now) => {
      if (cancelled) return;
      rafId = window.requestAnimationFrame(tick);
      if (!isVisible || count === 0) return;
      renderFrame(true, now);
    };

    const onPointerMove = (e) => {
      const r = canvas.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
      pointer.active = true;
    };

    const onPointerLeave = () => {
      pointer.active = false;
      pointer.x = -9999;
      pointer.y = -9999;
    };

    const start = () => {
      if (cancelled) return;
      buildPortrait();
      if (prefersReducedMotion()) {
        renderFrame(false);
        return;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    if (img.complete && img.naturalWidth > 0) {
      start();
    } else {
      img.onload = start;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 }
    );
    observer.observe(wrap);

    let resizeTimer = 0;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        buildPortrait();
        if (prefersReducedMotion()) renderFrame(false);
      }, 150);
    };

    canvas.addEventListener('pointermove', onPointerMove, { passive: true });
    canvas.addEventListener('pointerdown', onPointerMove, { passive: true });
    canvas.addEventListener('pointerleave', onPointerLeave, { passive: true });
    canvas.addEventListener('pointerup', onPointerLeave, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(resizeTimer);
      observer.disconnect();
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerdown', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('pointerup', onPointerLeave);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      aria-label="Interactive stipple particle portrait"
      className={`relative flex h-full w-full items-center justify-center ${className}`}
    >
      <canvas
        ref={canvasRef}
        className="block h-full w-full touch-none select-none"
      />
    </div>
  );
}
