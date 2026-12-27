import { useRef, useState } from 'react';
import { ArrowUpRight, Github, ExternalLink } from 'lucide-react';
import ProjectVisual from './ProjectVisual';

export default function ProjectCard({ project, onSelect }) {
  const cardRef = useRef(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  const handleMouseMove = (e) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    setTilt({
      rx: (0.5 - py) * 6,
      ry: (px - 0.5) * 7,
      gx: px * 100,
      gy: py * 100,
      active: true,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  };

  const coverShot = project.screenshots?.[0];
  const hasGithub = Boolean(project.links?.github);
  const hasLive = Boolean(project.links?.live);

  return (
    <div className="perspective-stage project-card-reveal h-full">
      <div
        ref={cardRef}
        role="button"
        tabIndex={0}
        onClick={() => onSelect(project)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelect(project);
          }
        }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        aria-label={`View details for ${project.title}`}
        className="group relative flex h-full w-full cursor-pointer flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0B1018]/88 text-left shadow-[0_18px_46px_-22px_rgba(0,0,0,0.85)] backdrop-blur-xl transition-all duration-300 ease-out hover:border-[#C084FC]/38 hover:bg-[#0F1622]/94 hover:shadow-[0_26px_64px_-22px_rgba(0,0,0,0.92),0_0_26px_rgba(94,200,190,0.12),0_0_32px_rgba(192,132,252,0.14)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#74D3C9]"
        style={{
          transform: tilt.active
            ? `scale(1.025) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateZ(6px)`
            : 'scale(1) rotateX(0deg) rotateY(0deg) translateZ(0px)',
          transition: tilt.active
            ? 'transform 0.16s ease-out, border-color 0.3s ease, background-color 0.3s ease, box-shadow 0.3s ease'
            : 'transform 0.42s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.3s ease, background-color 0.3s ease, box-shadow 0.3s ease',
        }}
      >
        {/* Dynamic cursor specular glare */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 rounded-2xl transition-opacity duration-300"
          style={{
            opacity: tilt.active ? 1 : 0,
            background: `radial-gradient(420px circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.075), transparent 60%)`,
          }}
        />

        {/* Visual / Screenshot Stage */}
        <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-white/[0.06]">
          {coverShot?.src ? (
            <img
              src={coverShot.src}
              alt={coverShot.caption || `${project.title} screenshot`}
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          ) : (
            <ProjectVisual visualKey={project.visualKey} />
          )}

          {/* Floating index + badge */}
          <div className="absolute left-4 right-4 top-4 z-10 flex items-center justify-between gap-2">
            <span className="inline-flex items-center rounded-full border border-white/[0.1] bg-[#060A10]/78 px-2.5 py-1 font-mono text-[11px] tracking-wider text-white/80 backdrop-blur-md">
              {project.index}
            </span>
            <span className="inline-flex items-center rounded-full border border-white/[0.1] bg-[#060A10]/78 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#D1D5DB] backdrop-blur-md">
              {project.tag}
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="relative z-10 flex flex-1 flex-col p-6 sm:p-7">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#74D3C9]/90">
            {project.category}
          </p>

          <h3 className="mt-2.5 text-2xl font-semibold tracking-tight text-white transition-colors duration-300 group-hover:text-[#F5F3FF]">
            {project.title}
          </h3>
          <p className="mt-1 text-sm font-medium text-[#CBD5E1]">
            {project.subtitle}
          </p>

          <p className="mt-4 flex-1 text-sm leading-relaxed text-[#94A0AD]">
            {project.summary}
          </p>

          {/* Compact technology preview badges */}
          {project.technologies?.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-1.5">
              {project.technologies.slice(0, 4).map((tech) => (
                <span
                  key={tech}
                  className="rounded-lg border border-white/[0.08] bg-[#080D14]/70 px-2.5 py-0.5 font-mono text-[10px] text-[#CBD5E1]"
                >
                  {tech}
                </span>
              ))}
              {project.technologies.length > 4 && (
                <span className="rounded-lg border border-white/[0.06] bg-white/[0.02] px-2 py-0.5 font-mono text-[10px] text-white/45">
                  +{project.technologies.length - 4}
                </span>
              )}
            </div>
          )}

          {/* Footer Actions */}
          <div className="mt-6 flex items-center justify-between gap-3 border-t border-white/[0.07] pt-4">
            <div className="flex items-center gap-2">
              {hasGithub && (
                <a
                  href={project.links.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  aria-label={`View ${project.title} on GitHub`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.12] bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-white/85 transition hover:border-[#D9B4F8]/45 hover:bg-[#C084FC]/10 hover:text-white"
                >
                  <Github className="h-3.5 w-3.5" />
                  <span>GitHub</span>
                </a>
              )}
              {hasLive && (
                <a
                  href={project.links.live}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  aria-label={`${project.title} live demo`}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/12 bg-white/[0.03] text-white/75 transition hover:border-[#5EC8BE]/45 hover:text-white"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelect(project);
              }}
              className="inline-flex items-center gap-2 text-sm font-medium text-white/90 transition-colors hover:text-[#74D3C9]"
            >
              <span>View Project</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.1] bg-white/[0.03] transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:border-[#5EC8BE]/40 group-hover:bg-[#5EC8BE]/10 group-hover:text-[#74D3C9]">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
