import { ArrowUpRight, Users } from 'lucide-react';

/**
 * Reusable floating 3D project preview panel.
 * Displays real project screenshots, subtle purple glowing border,
 * smooth hover forward-lift, category/team badges, and View Project action.
 */
export default function ProjectPanel3D({ project, onOpen, className = '', style }) {
  const cover = project.screenshots?.[0]?.src;
  const displayedTech = (project.technologies || []).slice(0, 5);

  return (
    <article
      style={style}
      onClick={() => onOpen?.(project)}
      role="button"
      tabIndex={0}
      aria-label={`View ${project.title} project details`}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen?.(project);
        }
      }}
      className={`group relative flex w-full cursor-pointer flex-col overflow-hidden rounded-2xl border border-[#A855F7]/32 bg-[#0D0A14]/86 shadow-[0_32px_90px_rgba(0,0,0,0.88),0_0_32px_rgba(143,0,255,0.16)] backdrop-blur-xl transition-[border-color,box-shadow] duration-300 hover:border-[#C4A1FF]/80 hover:shadow-[0_40px_110px_rgba(0,0,0,0.92),0_0_52px_rgba(143,0,255,0.38)] focus-visible:outline-2 focus-visible:outline-[#FF00F5] ${className}`}
    >
      {/* Top Preview Screenshot Frame */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#07050C]">
        {cover && (
          <img
            src={cover}
            alt={project.screenshots?.[0]?.caption || `${project.title} preview`}
            className="h-full w-full select-none object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
        )}

        {/* Subtle purple/black bottom vignette for clean edge integration */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D0A14] via-[#0D0A14]/20 to-transparent"
        />

        {/* Project index + category pill */}
        <div className="absolute left-3.5 top-3.5 flex items-center gap-2">
          <span className="rounded-full border border-white/[0.14] bg-[#050505]/75 px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-[#D9A7FF] backdrop-blur-md">
            {project.index}
          </span>
          <span className="rounded-full border border-[#A855F7]/40 bg-[#120A1E]/80 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-white/90 backdrop-blur-md">
            {project.tag || project.category}
          </span>
        </div>
      </div>

      {/* Panel Details Footer */}
      <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
        <div>
          <h3
            className="font-semibold uppercase leading-[0.95] tracking-[-0.015em] text-white transition-colors duration-300 group-hover:text-[#F2EAFF]"
            style={{
              fontFamily: 'var(--font-condensed)',
              fontSize: 'clamp(1.75rem, 2.8vw, 2.35rem)',
            }}
          >
            {project.title}
          </h3>
          <p className="mt-1 text-xs font-medium uppercase tracking-[0.12em] text-[#C4A1FF]/90">
            {project.subtitle}
          </p>

          <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-[#C4BFC9] sm:text-sm">
            {project.summary}
          </p>

          {project.teamInfo && (
            <p className="mt-2.5 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#D9A7FF]/85">
              <Users className="h-3 w-3 text-[#FF00F5]" />
              <span>{project.teamInfo}</span>
            </p>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-4">
          <div className="flex flex-wrap gap-1.5">
            {displayedTech.map((tech) => (
              <span
                key={tech}
                className="rounded-md border border-white/[0.09] bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] text-white/80"
              >
                {tech}
              </span>
            ))}
          </div>

          <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#FF00F5] transition-transform duration-300 group-hover:translate-x-0.5">
            <span>View Project</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </article>
  );
}
