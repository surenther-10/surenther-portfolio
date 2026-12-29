import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { prefersReducedMotion } from '../../lib/gsapConfig';

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], input, textarea, select, [tabindex]:not([tabindex="-1"])';
const TEXT_SELECTOR =
  'p, h1, h2, h3, h4, h5, h6, li, blockquote, label, strong, em, small, code';

const OFFSET_X = 12;
const OFFSET_Y = 14;

/**
 * Small glowing electric-purple dot (#A855F7 + #C4A1FF glow) that trails smoothly
 * behind the REAL, always-visible system mouse pointer (`cursor: none` is NOT used).
 * Automatically disabled on touch devices and under `prefers-reduced-motion`.
 */
export default function InvertedCursorLens() {
  const coreRef = useRef(null);
  const trailRef = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion()) return undefined;

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!finePointer.matches) return undefined;

    const core = coreRef.current;
    const trail = trailRef.current;
    if (!core || !trail) return undefined;

    const state = {
      tx: window.innerWidth * 0.5 + OFFSET_X,
      ty: window.innerHeight * 0.5 + OFFSET_Y,
      cx: window.innerWidth * 0.5 + OFFSET_X,
      cy: window.innerHeight * 0.5 + OFFSET_Y,
      lx: window.innerWidth * 0.5 + OFFSET_X,
      ly: window.innerHeight * 0.5 + OFFSET_Y,
      scale: 1,
      targetScale: 1,
      visible: false,
    };

    const onMove = (e) => {
      state.tx = e.clientX + OFFSET_X;
      state.ty = e.clientY + OFFSET_Y;
      if (!state.visible) {
        state.visible = true;
        state.cx = state.tx;
        state.cy = state.ty;
        state.lx = state.tx;
        state.ly = state.ty;
        core.style.opacity = '1';
        trail.style.opacity = '1';
      }
      const target = e.target;
      const isInteractive =
        target instanceof Element && Boolean(target.closest(INTERACTIVE_SELECTOR));
      const isText =
        !isInteractive &&
        target instanceof Element &&
        Boolean(target.closest(TEXT_SELECTOR));
      // Shrink cursor dot over text so it never covers words
      state.targetScale = isInteractive ? 1.32 : isText ? 0.52 : 1;
    };

    const onLeave = () => {
      state.visible = false;
      core.style.opacity = '0';
      trail.style.opacity = '0';
    };

    const onDown = () => {
      state.targetScale = 0.85;
    };

    const onUp = (e) => {
      const target = e.target;
      const isInteractive =
        target instanceof Element && Boolean(target.closest(INTERACTIVE_SELECTOR));
      const isText =
        !isInteractive &&
        target instanceof Element &&
        Boolean(target.closest(TEXT_SELECTOR));
      // Shrink cursor dot over text so it never covers words
      state.targetScale = isInteractive ? 1.32 : isText ? 0.52 : 1;
    };

    document.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave, { passive: true });
    document.addEventListener('pointerdown', onDown, { passive: true });
    document.addEventListener('pointerup', onUp, { passive: true });
    window.addEventListener('blur', onLeave);

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now) => {
      rafId = window.requestAnimationFrame(tick);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      // Smooth trailing movement behind the visible system pointer
      const coreEase = 1 - Math.exp(-14 * dt);
      const trailEase = 1 - Math.exp(-8 * dt);
      const scaleEase = 1 - Math.exp(-12 * dt);

      state.cx += (state.tx - state.cx) * coreEase;
      state.cy += (state.ty - state.cy) * coreEase;
      state.lx += (state.tx - state.lx) * trailEase;
      state.ly += (state.ty - state.ly) * trailEase;
      state.scale += (state.targetScale - state.scale) * scaleEase;

      core.style.transform = `translate3d(${state.cx.toFixed(1)}px, ${state.cy.toFixed(1)}px, 0) translate(-50%, -50%) scale(${state.scale.toFixed(3)})`;
      trail.style.transform = `translate3d(${state.lx.toFixed(1)}px, ${state.ly.toFixed(1)}px, 0) translate(-50%, -50%) scale(${(0.95 + (state.scale - 1) * 0.7).toFixed(3)})`;
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('pointerup', onUp);
      window.removeEventListener('blur', onLeave);
    };
  }, []);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <>
      {/* Subtle trailing lavender glow */}
      <div
        ref={trailRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[9998] hidden h-[30px] w-[30px] rounded-full opacity-0 transition-opacity duration-200 will-change-transform [@media(hover:hover)_and_(pointer:fine)]:block"
        style={{
          background:
            'radial-gradient(circle, rgba(196,161,255,0.42) 0%, rgba(168,85,247,0.2) 52%, transparent 100%)',
          filter: 'blur(4px)',
        }}
      />

      {/* Crisp 12px electric-purple core light */}
      <div
        ref={coreRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[9999] hidden h-[12px] w-[12px] rounded-full bg-[#A855F7] opacity-0 transition-opacity duration-150 will-change-transform [@media(hover:hover)_and_(pointer:fine)]:block"
        style={{
          boxShadow: '0 0 10px #C4A1FF, 0 0 20px rgba(168, 85, 247, 0.55)',
        }}
      />
    </>,
    document.body
  );
}
