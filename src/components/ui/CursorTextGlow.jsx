import { useEffect } from 'react';
import { prefersReducedMotion } from '../../lib/gsapConfig';

const TEXT_SELECTOR = 'h1, h2, h3, h4, h5, h6, p, li, label, nav a, span';
const SKIP_SELECTOR = 'input, textarea, select, canvas, svg, [aria-hidden="true"]';

/**
 * Lightweight global cursor-based text illumination.
 * Uses event delegation + CSS variables so there are ZERO React re-renders,
 * works automatically on dynamic content/carousels, and never interferes with clicks or drags.
 */
export default function CursorTextGlow() {
  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const finePointer = window.matchMedia('(pointer: fine) and (hover: hover)');
    if (!finePointer.matches) return undefined;

    let activeEl = null;

    const clearActive = () => {
      if (activeEl) {
        activeEl.removeAttribute('data-cursor-text');
        activeEl = null;
      }
    };

    const onMove = (e) => {
      const target = e.target;
      if (!(target instanceof Element)) {
        clearActive();
        return;
      }
      if (target.closest(SKIP_SELECTOR)) {
        clearActive();
        return;
      }

      const candidate = target.closest(TEXT_SELECTOR);
      if (!candidate || !candidate.textContent || !candidate.textContent.trim()) {
        clearActive();
        return;
      }

      // Avoid illuminating huge multi-child layout spans with background gradients
      const rect = candidate.getBoundingClientRect();
      if (rect.width > window.innerWidth * 0.96 && rect.height > 260) {
        clearActive();
        return;
      }

      if (candidate !== activeEl) {
        clearActive();
        activeEl = candidate;
        activeEl.setAttribute('data-cursor-text', 'active');
      }

      const rx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 100;
      const ry = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 100;
      activeEl.style.setProperty('--tg-x', `${rx.toFixed(1)}%`);
      activeEl.style.setProperty('--tg-y', `${ry.toFixed(1)}%`);
    };

    const onLeave = () => clearActive();

    document.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave, { passive: true });
    window.addEventListener('blur', onLeave);

    return () => {
      clearActive();
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('blur', onLeave);
    };
  }, []);

  return null;
}
