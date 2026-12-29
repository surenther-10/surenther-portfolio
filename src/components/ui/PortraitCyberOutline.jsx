/**
 * Electric cyberpunk neon outline that strictly follows the transparent PNG's
 * real alpha silhouette (hair, head, ears, shoulders, jacket) — rendered
 * strictly BEHIND the untouched portrait <img> so zero pixels cover the face or body.
 */
export default function PortraitCyberOutline({ src }) {
  const maskStyle = {
    WebkitMaskImage: `url("${src}")`,
    WebkitMaskSize: 'contain',
    WebkitMaskRepeat: 'no-repeat',
    WebkitMaskPosition: 'center bottom',
    maskImage: `url("${src}")`,
    maskSize: 'contain',
    maskRepeat: 'no-repeat',
    maskPosition: 'center bottom',
  };

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 select-none"
    >
      <style>{`
        @keyframes cyber-pulse-purple {
          0%, 100% { opacity: 0.72; filter: blur(0.6px) drop-shadow(0 0 10px rgba(143, 0, 255, 0.75)); }
          50% { opacity: 0.96; filter: blur(0.8px) drop-shadow(0 0 18px rgba(168, 85, 247, 0.9)); }
        }
        @keyframes cyber-flicker-magenta {
          0%, 44%, 48%, 82%, 86%, 100% { opacity: 0.68; transform: translate3d(3px, 1px, 0) scale(1.008); }
          46% { opacity: 0.36; transform: translate3d(5px, 1px, 0) scale(1.011); }
          84% { opacity: 0.88; transform: translate3d(2px, 0px, 0) scale(1.007); }
        }
        @keyframes cyber-cyan-accent {
          0%, 60%, 68%, 100% { opacity: 0.44; transform: translate3d(5px, -1px, 0) scale(1.006); }
          63% { opacity: 0.74; transform: translate3d(8px, -1px, 0) scale(1.008); }
          66% { opacity: 0.25; transform: translate3d(4px, -1px, 0) scale(1.005); }
        }
        @keyframes cyber-slice-left {
          0%, 72%, 78%, 100% { opacity: 0; transform: translate3d(0px, 0, 0); }
          74% { opacity: 0.75; transform: translate3d(-11px, 0, 0); }
          76% { opacity: 0.45; transform: translate3d(-6px, 0, 0); }
        }
        @keyframes cyber-slice-right {
          0%, 34%, 40%, 90%, 95%, 100% { opacity: 0; transform: translate3d(0px, 0, 0); }
          36% { opacity: 0.7; transform: translate3d(12px, 0, 0); }
          38% { opacity: 0.35; transform: translate3d(7px, 0, 0); }
          92% { opacity: 0.65; transform: translate3d(9px, 0, 0); }
        }
        .cyber-layer-purple { animation: cyber-pulse-purple 4.2s ease-in-out infinite; }
        .cyber-layer-magenta { animation: cyber-flicker-magenta 5.8s ease-in-out infinite; }
        .cyber-layer-cyan { animation: cyber-cyan-accent 6.4s ease-in-out infinite; }
        .cyber-slice-a { animation: cyber-slice-left 5.4s steps(2, end) infinite; }
        .cyber-slice-b { animation: cyber-slice-right 6.1s steps(2, end) infinite; }
        @media (prefers-reduced-motion: reduce) {
          .cyber-layer-purple,
          .cyber-layer-magenta,
          .cyber-layer-cyan,
          .cyber-slice-a,
          .cyber-slice-b {
            animation: none;
          }
          .cyber-slice-a,
          .cyber-slice-b { opacity: 0; }
        }
      `}</style>

      {/* Primary electric purple/violet alpha contour (left/top offset) */}
      <div
        className="cyber-layer-purple absolute inset-0"
        style={{
          ...maskStyle,
          background:
            'linear-gradient(155deg, #A855F7 0%, #8F00FF 52%, #6D28D9 100%)',
          transform: 'translate3d(-3px, -1.5px, 0) scale(1.012)',
          transformOrigin: 'center bottom',
        }}
      />

      {/* Secondary magenta neon RGB-separation contour (right/bottom offset) */}
      <div
        className="cyber-layer-magenta absolute inset-0"
        style={{
          ...maskStyle,
          background:
            'linear-gradient(210deg, #FF00F5 0%, #D946EF 58%, #8F00FF 100%)',
          transformOrigin: 'center bottom',
          filter: 'drop-shadow(0 0 12px rgba(255, 0, 245, 0.55))',
        }}
      />

      {/* Subtle cyan cyberpunk edge accent (selective opposite edge offset) */}
      <div
        className="cyber-layer-cyan absolute inset-0"
        style={{
          ...maskStyle,
          background:
            'linear-gradient(120deg, rgba(0,240,255,0.92) 0%, rgba(0,240,255,0.2) 38%, rgba(0,240,255,0.0) 62%, rgba(0,240,255,0.8) 100%)',
          transformOrigin: 'center bottom',
          filter: 'drop-shadow(0 0 10px rgba(0, 240, 255, 0.45))',
        }}
      />

      {/* Short horizontal glitch fragments along outer hair/shoulder silhouette */}
      <div
        className="cyber-slice-a absolute inset-0"
        style={{
          ...maskStyle,
          backgroundColor: '#FF00F5',
          clipPath: 'inset(17% 0 79% 0)',
          filter: 'drop-shadow(0 0 8px rgba(255, 0, 245, 0.8))',
        }}
      />
      <div
        className="cyber-slice-b absolute inset-0"
        style={{
          ...maskStyle,
          backgroundColor: '#00F0FF',
          clipPath: 'inset(38% 0 58.5% 0)',
          filter: 'drop-shadow(0 0 8px rgba(0, 240, 255, 0.75))',
        }}
      />
      <div
        className="cyber-slice-a absolute inset-0"
        style={{
          ...maskStyle,
          backgroundColor: '#A855F7',
          clipPath: 'inset(64% 0 33% 0)',
          animationDelay: '-2.2s',
          filter: 'drop-shadow(0 0 8px rgba(168, 85, 247, 0.8))',
        }}
      />
    </div>
  );
}
