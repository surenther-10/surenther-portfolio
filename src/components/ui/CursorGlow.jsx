import { useEffect, useRef, useState } from 'react';

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], [role="tab"], input, textarea, select, .exposure-project-card';

export default function CursorGlow() {
  const orbRef = useRef(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const evaluate = () => {
      setEnabled(finePointer.matches && !reducedMotion.matches);
    };

    evaluate();
    finePointer.addEventListener?.('change', evaluate);
    reducedMotion.addEventListener?.('change', evaluate);

    return () => {
      finePointer.removeEventListener?.('change', evaluate);
      reducedMotion.removeEventListener?.('change', evaluate);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return undefined;

    const orb = orbRef.current;
    if (!orb) return undefined;

    const target = { x: -100, y: -100 };
    const current = { x: -100, y: -100 };
    let visible = false;
    let interactive = false;
    let currentScale = 1;
    let currentOpacity = 0;
    let rafId = 0;
    let lastTime = performance.now();

    const handlePointerMove = (e) => {
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') {
        return;
      }
      target.x = e.clientX;
      target.y = e.clientY;

      if (!visible) {
        current.x = e.clientX;
        current.y = e.clientY;
        visible = true;
      }
    };

    const handlePointerOver = (e) => {
      const el = e.target;
      interactive = Boolean(el instanceof Element && el.closest(INTERACTIVE_SELECTOR));
    };

    const handleMouseLeave = () => {
      visible = false;
      interactive = false;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('pointerover', handlePointerOver, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave, { passive: true });

    const tick = (now) => {
      rafId = window.requestAnimationFrame(tick);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const followEase = 1 - Math.exp(-13 * dt);
      const stateEase = 1 - Math.exp(-10 * dt);

      current.x += (target.x - current.x) * followEase;
      current.y += (target.y - current.y) * followEase;

      const desiredScale = interactive ? 1.32 : 1.0;
      const desiredOpacity = visible ? (interactive ? 0.92 : 0.62) : 0;

      currentScale += (desiredScale - currentScale) * stateEase;
      currentOpacity += (desiredOpacity - currentOpacity) * stateEase;

      orb.style.transform = `translate3d(${(current.x - 11).toFixed(2)}px, ${(current.y - 11).toFixed(2)}px, 0) scale(${currentScale.toFixed(3)})`;
      orb.style.opacity = currentOpacity.toFixed(3);
      orb.style.boxShadow = interactive
        ? '0 0 22px 4px rgba(255,77,46,0.48), 0 0 40px 8px rgba(255,122,82,0.26)'
        : '0 0 16px 2px rgba(255,77,46,0.34), 0 0 28px 4px rgba(255,122,82,0.16)';
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerover', handlePointerOver);
      document.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={orbRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[45] h-[22px] w-[22px] rounded-full opacity-0 will-change-[transform,opacity]"
      style={{
        background:
          'radial-gradient(circle, rgba(255,180,150,0.95) 0%, rgba(255,77,46,0.56) 50%, rgba(255,77,46,0) 100%)',
      }}
    />
  );
}
