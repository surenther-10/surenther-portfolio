import { useEffect, useRef } from 'react';

const PORTRAIT_SRC = '/images/profile-hero.png';

function makeTintedBuffer(imgCanvas, color) {
  const c = document.createElement('canvas');
  c.width = imgCanvas.width;
  c.height = imgCanvas.height;
  const ctx = c.getContext('2d');
  ctx.drawImage(imgCanvas, 0, 0);
  ctx.globalCompositeOperation = 'source-in';
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, c.width, c.height);
  return c;
}

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/**
 * Real-time Canvas 2D cinematic glitch portrait reveal using the genuine
 * alpha-transparent PNG (/images/profile-hero.png).
 * Every single effect (RGB offsets, horizontal slices, scanlines, glossy sheen,
 * and tear accents) is strictly masked via `source-atop` / `source-in` so ZERO
 * rectangular boxes, frames, or leaks ever appear outside the portrait silhouette.
 */
export default function HeroGlitchPortraitIntro({
  active,
  getPortraitRect,
  onPortraitReady,
  onProgress,
  onComplete,
}) {
  const canvasRef = useRef(null);
  const doneRef = useRef(false);

  useEffect(() => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';
    img.src = PORTRAIT_SRC;

    let rafId = 0;
    let cancelled = false;

    const start = () => {
      if (cancelled) return;
      onPortraitReady?.(PORTRAIT_SRC);

      if (!active) {
        onComplete?.();
        return;
      }

      const canvas = canvasRef.current;
      if (!canvas) {
        onComplete?.();
        return;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      canvas.width = Math.round(vw * dpr);
      canvas.height = Math.round(vh * dpr);
      canvas.style.width = `${vw}px`;
      canvas.style.height = `${vh}px`;

      const ctx = canvas.getContext('2d');
      ctx.scale(dpr, dpr);

      // Copy native transparent PNG into an offscreen source buffer
      const maxDim = 960;
      const scale = Math.min(
        1,
        maxDim / Math.max(img.naturalWidth || img.width, img.naturalHeight || img.height)
      );
      const sw = Math.max(1, Math.round((img.naturalWidth || img.width) * scale));
      const sh = Math.max(1, Math.round((img.naturalHeight || img.height) * scale));

      const srcCanvas = document.createElement('canvas');
      srcCanvas.width = sw;
      srcCanvas.height = sh;
      srcCanvas.getContext('2d').drawImage(img, 0, 0, sw, sh);

      // Dedicated offscreen FX buffer for STRICT alpha-masked scanlines & glossy sheen
      const fxCanvas = document.createElement('canvas');
      fxCanvas.width = sw;
      fxCanvas.height = sh;
      const fxCtx = fxCanvas.getContext('2d');

      // Pre-render exact silhouette-only RGB/CMY channel buffers
      const chCyan = makeTintedBuffer(srcCanvas, 'rgba(0, 240, 255, 0.92)');
      const chMagenta = makeTintedBuffer(srcCanvas, 'rgba(255, 0, 245, 0.92)');
      const chRed = makeTintedBuffer(srcCanvas, 'rgba(255, 34, 85, 0.78)');
      const chBlue = makeTintedBuffer(srcCanvas, 'rgba(60, 110, 255, 0.78)');

      // Measure exact destination rect matching Hero's foreground portrait
      const isMobile = vw < 768;
      const measured = getPortraitRect?.();
      const aspect = sw / sh;
      const fallbackH = vh * (isMobile ? 0.76 : 0.94);
      const fallbackW = fallbackH * aspect;
      const rect =
        measured && measured.w > 40 && measured.h > 40
          ? measured
          : {
              x: (vw - fallbackW) * (isMobile ? 0.5 : 0.54),
              y: vh - fallbackH,
              w: fallbackW,
              h: fallbackH,
            };

      const DURATION = isMobile ? 2400 : 2850;
      const startTime = performance.now();

      const draw = (now) => {
        if (cancelled) return;
        const elapsed = now - startTime;
        const p = clamp01(elapsed / DURATION);
        onProgress?.(p);

        ctx.clearRect(0, 0, vw, vh);

        // Dark backdrop fading out smoothly as the final portrait & Hero open
        const bgAlpha = p < 0.62 ? 1 : 1 - easeInOutCubic(clamp01((p - 0.62) / 0.38));
        if (bgAlpha > 0.004) {
          ctx.fillStyle = `rgba(5, 5, 5, ${bgAlpha.toFixed(3)})`;
          ctx.fillRect(0, 0, vw, vh);

          const cx = rect.x + rect.w * 0.5;
          const cy = rect.y + rect.h * 0.4;
          const auraR = Math.max(rect.w, rect.h) * 0.92;
          const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, auraR);
          grad.addColorStop(0, `rgba(143, 0, 255, ${(0.28 * bgAlpha).toFixed(3)})`);
          grad.addColorStop(0.45, `rgba(255, 0, 245, ${(0.12 * bgAlpha).toFixed(3)})`);
          grad.addColorStop(1, 'rgba(5, 5, 5, 0)');
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, vw, vh);
        }

        const wake = easeOutCubic(clamp01(p / 0.12));
        const decay = p < 0.24 ? 1 : 1 - easeInOutCubic(clamp01((p - 0.24) / 0.56));
        const burst = 0.65 + 0.35 * Math.abs(Math.sin(p * 28));
        const intensity = wake * decay * burst;

        const baseAlpha =
          p < 0.88 ? wake : wake * (1 - easeInOutCubic(clamp01((p - 0.88) / 0.12)));

        if (baseAlpha > 0.01) {
          // 1. Offset RGB/CMY silhouette layers (alpha-only, zero rectangular leak)
          if (intensity > 0.02) {
            const maxShift = (isMobile ? 20 : 32) * intensity;
            ctx.save();
            ctx.globalCompositeOperation = 'screen';

            ctx.globalAlpha = 0.62 * intensity;
            ctx.drawImage(
              chCyan,
              rect.x + maxShift * (0.7 + 0.3 * Math.sin(elapsed * 0.04)),
              rect.y,
              rect.w,
              rect.h
            );

            ctx.globalAlpha = 0.58 * intensity;
            ctx.drawImage(
              chMagenta,
              rect.x - maxShift * (0.75 + 0.25 * Math.cos(elapsed * 0.045)),
              rect.y,
              rect.w,
              rect.h
            );

            ctx.globalAlpha = 0.36 * intensity;
            ctx.drawImage(
              chRed,
              rect.x - maxShift * 0.42 * Math.sin(elapsed * 0.06),
              rect.y + 2 * intensity,
              rect.w,
              rect.h
            );

            ctx.globalAlpha = 0.34 * intensity;
            ctx.drawImage(
              chBlue,
              rect.x + maxShift * 0.4 * Math.cos(elapsed * 0.052),
              rect.y - 2 * intensity,
              rect.w,
              rect.h
            );
            ctx.restore();
          }

          // 2. Build composite portrait in fxCanvas with STRICT `source-atop` masking
          fxCtx.clearRect(0, 0, sw, sh);
          fxCtx.globalCompositeOperation = 'source-over';
          fxCtx.globalAlpha = 1;
          fxCtx.drawImage(srcCanvas, 0, 0, sw, sh);

          // All effects below ONLY draw on opaque portrait pixels — ZERO box outside!
          fxCtx.globalCompositeOperation = 'source-atop';

          // Ultra-subtle portrait-only horizontal scanlines
          const scanAlpha = 0.045 + intensity * 0.09;
          fxCtx.fillStyle = `rgba(255, 255, 255, ${scanAlpha.toFixed(3)})`;
          const scanOffset = Math.floor((elapsed * 0.06) % 4);
          for (let y = scanOffset; y < sh; y += 4) {
            fxCtx.fillRect(0, y, sw, 1);
          }

          // Glossy diagonal reflective sheen clipped STRICTLY to the portrait silhouette
          const sheenP = clamp01((p - 0.52) / 0.42);
          if (sheenP > 0 && sheenP < 1) {
            fxCtx.save();
            fxCtx.globalAlpha = Math.sin(sheenP * Math.PI) * 0.36;
            const sx = -sw * 0.5 + sheenP * sw * 2.1;
            const sg = fxCtx.createLinearGradient(sx, 0, sx + sw * 0.4, sh);
            sg.addColorStop(0, 'rgba(0, 240, 255, 0)');
            sg.addColorStop(0.4, 'rgba(0, 240, 255, 0.45)');
            sg.addColorStop(0.52, 'rgba(255, 255, 255, 0.8)');
            sg.addColorStop(0.68, 'rgba(255, 0, 245, 0.48)');
            sg.addColorStop(1, 'rgba(143, 0, 255, 0)');
            fxCtx.fillStyle = sg;
            fxCtx.fillRect(0, 0, sw, sh);
            fxCtx.restore();
          }

          // Brief cyan/magenta digital tear lines clipped STRICTLY to portrait pixels
          if (intensity > 0.05) {
            const lineCount = Math.round(4 + intensity * 8);
            for (let s = 0; s < lineCount; s++) {
              const seed = Math.sin(Math.floor(elapsed / 56) * 19.3 + s * 61.7);
              const ly = Math.floor((seed - Math.floor(seed)) * sh);
              fxCtx.fillStyle =
                s % 2 === 0
                  ? `rgba(0, 240, 255, ${(0.36 * intensity).toFixed(2)})`
                  : `rgba(255, 0, 245, ${(0.32 * intensity).toFixed(2)})`;
              fxCtx.fillRect(0, ly, sw, 2);
            }
          }

          fxCtx.globalCompositeOperation = 'source-over';

          // Draw masked portrait composite onto main canvas
          ctx.save();
          ctx.globalAlpha = baseAlpha;
          ctx.drawImage(fxCanvas, rect.x, rect.y, rect.w, rect.h);
          ctx.restore();

          // 3. Dynamic horizontal tearing slices drawn directly from transparent PNG
          if (intensity > 0.04) {
            const sliceCount = Math.round(5 + intensity * 11);
            for (let s = 0; s < sliceCount; s++) {
              const seed = Math.sin(Math.floor(elapsed / 52) * 12.9898 + s * 78.233);
              const rand = seed - Math.floor(seed);
              const syFrac = rand * 0.92;
              const shFrac = 0.014 + Math.abs(Math.cos(s * 9.3 + elapsed * 0.03)) * 0.042;
              const sy = Math.floor(syFrac * sh);
              const sliceH = Math.max(2, Math.floor(shFrac * sh));

              const dir = Math.sin(elapsed * 0.07 + s * 4.1) >= 0 ? 1 : -1;
              const dx = dir * (6 + Math.abs(Math.cos(elapsed * 0.04 + s * 2.7)) * 26) * intensity;
              const stretch = 1 + intensity * 0.055 * Math.abs(Math.sin(s * 3.1));

              const dy = rect.y + syFrac * rect.h;
              const dh = shFrac * rect.h;

              ctx.save();
              ctx.globalAlpha = Math.min(0.95, baseAlpha * (0.55 + intensity * 0.45));
              ctx.drawImage(srcCanvas, 0, sy, sw, sliceH, rect.x + dx, dy, rect.w * stretch, dh);
              ctx.restore();
            }
          }
        }

        if (p < 1) {
          rafId = window.requestAnimationFrame(draw);
        } else if (!doneRef.current) {
          doneRef.current = true;
          onComplete?.();
        }
      };

      rafId = window.requestAnimationFrame(draw);
    };

    if (img.complete && img.naturalWidth > 0) {
      start();
    } else {
      img.onload = start;
      img.onerror = () => {
        if (!cancelled) onComplete?.();
      };
    }

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
    };
  }, [active, getPortraitRect, onPortraitReady, onProgress, onComplete]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 block"
    />
  );
}
