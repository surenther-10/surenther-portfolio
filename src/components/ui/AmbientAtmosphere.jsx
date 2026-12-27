/**
 * Fixed global deep black & charcoal atmospheric backdrop
 * with dramatic, restrained orange-red ambient lighting and subtle ember particles.
 */

const ambientMotes = [
  { top: '16%', left: '14%', size: 2.5, color: 'rgba(255,95,56,0.52)', delay: '0s', dur: '10.5s' },
  { top: '24%', left: '84%', size: 2.5, color: 'rgba(255,148,102,0.46)', delay: '1.6s', dur: '12s' },
  { top: '46%', left: '91%', size: 2, color: 'rgba(255,77,46,0.42)', delay: '0.9s', dur: '13s' },
  { top: '64%', left: '10%', size: 2.5, color: 'rgba(255,122,82,0.38)', delay: '2.5s', dur: '11.5s' },
  { top: '80%', left: '76%', size: 2, color: 'rgba(255,77,46,0.36)', delay: '1.3s', dur: '12.5s' },
  { top: '34%', left: '52%', size: 1.8, color: 'rgba(255,240,232,0.35)', delay: '3.4s', dur: '14s' },
];

export default function AmbientAtmosphere() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#050506]"
    >
      {/* Deep charcoal-black base with restrained dramatic orange-red radial edge lighting */}
      <div
        className="absolute inset-0"
        style={{
          background: `
            radial-gradient(ellipse 46% 40% at 88% 16%, rgba(255, 77, 46, 0.11), transparent 68%),
            radial-gradient(ellipse 48% 42% at 6% 42%, rgba(220, 58, 30, 0.085), transparent 72%),
            radial-gradient(ellipse 44% 38% at 84% 78%, rgba(255, 107, 53, 0.085), transparent 72%),
            radial-gradient(ellipse 52% 40% at 30% 94%, rgba(190, 42, 24, 0.07), transparent 74%),
            linear-gradient(175deg, #050506 0%, #09090B 50%, #060607 100%)
          `,
        }}
      />

      {/* Slow breathing warm accent pools */}
      <div className="animate-pulse-soft absolute -right-44 top-[14%] h-[460px] w-[460px] rounded-full bg-[#FF4D2E]/[0.07] blur-[150px]" />
      <div
        className="animate-pulse-soft absolute -left-48 top-[46%] h-[440px] w-[440px] rounded-full bg-[#E03C24]/[0.06] blur-[155px]"
        style={{ animationDelay: '2.6s' }}
      />
      <div
        className="animate-pulse-soft absolute right-[18%] bottom-[-120px] h-[420px] w-[520px] rounded-full bg-[#FF6B35]/[0.06] blur-[155px]"
        style={{ animationDelay: '4.2s' }}
      />

      {/* Ultra-subtle atmospheric dot grain */}
      <div className="bg-grain absolute inset-0 opacity-40" />

      {/* Subtle floating ember motes */}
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
