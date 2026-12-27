export default function SectionHeader({
  index,
  eyebrow,
  title,
  description,
  align = 'left',
  className = '',
}) {
  const isCentered = align === 'center';

  return (
    <div
      className={`${
        isCentered ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'
      } ${className}`}
    >
      <div
        className={`mb-4 flex items-center gap-3 font-mono text-xs uppercase tracking-[0.22em] text-[#FF7A52] ${
          isCentered ? 'justify-center' : ''
        }`}
      >
        {index && <span className="text-white/40">{index}</span>}
        <span className="h-px w-6 bg-white/20" aria-hidden="true" />
        <span>{eyebrow}</span>
      </div>
      <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-[2.75rem] lg:leading-[1.12]">
        {title}
      </h2>
      {description && (
        <p className="mt-4 text-base leading-relaxed text-[#9CA3AF] sm:text-lg">
          {description}
        </p>
      )}
    </div>
  );
}
