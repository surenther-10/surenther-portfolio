import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../../lib/gsapConfig';

/**
 * Fixed global deep charcoal/black atmospheric universe with slowly shifting
 * warm orange, amber, and subtle reddish-orange ambient lighting plus scroll-reactive
 * parallax depth and sparse glowing specks.
 */

const ambientMotes = [
  { top: '12%', left: '14%', size: 2.2, color: 'rgba(143, 0, 255, 0.46)', delay: '0s', dur: '11s' },
  { top: '22%', left: '84%', size: 2.4, color: 'rgba(255, 0, 245, 0.42)', delay: '1.6s', dur: '12.5s' },
  { top: '38%', left: '8%', size: 1.8, color: 'rgba(92, 0, 184, 0.38)', delay: '2.2s', dur: '13.5s' },
  { top: '52%', left: '91%', size: 2.0, color: 'rgba(143, 0, 255, 0.4)', delay: '0.9s', dur: '13s' },
  { top: '66%', left: '12%', size: 2.4, color: 'rgba(255, 0, 245, 0.38)', delay: '2.5s', dur: '11.5s' },
  { top: '78%', left: '78%', size: 2.0, color: 'rgba(143, 0, 255, 0.36)', delay: '1.3s', dur: '12.5s' },
  { top: '44%', left: '48%', size: 1.6, color: 'rgba(255,214,170,0.3)', delay: '3.4s', dur: '14.5s' },
  { top: '88%', left: '34%', size: 1.8, color: 'rgba(255, 0, 245, 0.32)', delay: '1.9s', dur: '13.8s' },
];

export default function AmbientAtmosphere() {
  const parallaxRef = useRef(null);

  useEffect(() => {
    const el = parallaxRef.current;
    if (!el || prefersReducedMotion()) return undefined;

    let rafId = 0;
    let currentY = 0;
    let targetY = 0;

    const onScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = window.scrollY / maxScroll;
      targetY = progress * -70;
    };

    const tick = () => {
      rafId = requestAnimationFrame(tick);
      currentY += (targetY - currentY) * 0.06;
      el.style.transform = `translate3d(0, ${currentY.toFixed(1)}px, 0)`;
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#050505]"
    >
      {/* Continuous deep charcoal/black base with warm orange, amber & reddish-orange washes */}
      <div
        className="absolute inset-0"
        style={{
          background: `
            radial-gradient(ellipse 52% 44% at 86% 14%, rgba(143, 0, 255, 0.13), transparent 70%),
            radial-gradient(ellipse 50% 44% at 8% 40%, rgba(92, 0, 184, 0.10), transparent 72%),
            radial-gradient(ellipse 48% 42% at 82% 72%, rgba(255, 0, 245, 0.10), transparent 72%),
            radial-gradient(ellipse 56% 42% at 26% 92%, rgba(92, 0, 184, 0.085), transparent 74%),
            linear-gradient(180deg, #050505 0%, #07050A 48%, #050505 100%)
          `,
        }}
      />

      {/* Slowly drifting warm ambient orbs reacting subtly to scroll */}
      <div ref={parallaxRef} className="absolute inset-[-8%] will-change-transform">
        <div className="animate-pulse-soft absolute -right-36 top-[10%] h-[500px] w-[500px] rounded-full bg-[#8F00FF]/[0.085] blur-[150px]" />
        <div
          className="animate-pulse-soft absolute -left-44 top-[38%] h-[460px] w-[460px] rounded-full bg-[#5C00B8]/[0.075] blur-[155px]"
          style={{ animationDelay: '2.6s' }}
        />
        <div
          className="animate-pulse-soft absolute right-[12%] top-[64%] h-[440px] w-[520px] rounded-full bg-[#B833FF]/[0.065] blur-[155px]"
          style={{ animationDelay: '4.1s' }}
        />
        <div
          className="animate-pulse-soft absolute left-[18%] bottom-[-6%] h-[420px] w-[480px] rounded-full bg-[#8F00FF]/[0.06] blur-[155px]"
          style={{ animationDelay: '5.5s' }}
        />
      </div>

      {/* Ultra-subtle atmospheric dot grain */}
      <div className="bg-grain absolute inset-0 opacity-35" />

      {/* Sparse warm glowing ember specks */}
      {ambientMotes.map((mote, i) => (
        <span
          key={i}
          className="animate-mote-drift absolute rounded-full"
          style={{
            top: mote.top,
            left: mote.left,
            width: `${mote.size}px`,
            height: `${mote.size}px`,
            backgroundColor: mote.color,
            boxShadow: `0 0 ${mote.size * 5}px ${mote.color}`,
            animationDelay: mote.delay,
            animationDuration: mote.dur,
          }}
        />
      ))}
    </div>
  );
}
