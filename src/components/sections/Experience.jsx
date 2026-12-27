import { useEffect, useRef } from 'react';
import { Briefcase, ArrowUpRight, Layers, MapPin, Building2 } from 'lucide-react';
import SectionHeader from '../ui/SectionHeader';
import EmberAtmosphere from '../ui/EmberAtmosphere';
import { portfolioData } from '../../data/portfolioData';
import { gsap, prefersReducedMotion } from '../../lib/gsapConfig';

const KEY_CONTRIBUTIONS = [
  'Worked on RentFlow, a rental property management system.',
  'Developed property, tenant and rent management functionality.',
  'Implemented dashboard visualisations, global search and pagination.',
  'Worked with MySQL database integration and responsive interfaces.',
];

const FALLBACK_TECHS = [
  'PHP',
  'CodeIgniter 4',
  'MySQL',
  'Bootstrap 5',
  'JavaScript',
  'jQuery',
  'AJAX',
];

export default function Experience() {
  const sectionRef = useRef(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || prefersReducedMotion()) return undefined;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.exp-header-reveal',
        { y: 26, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: el,
            start: 'top 80%',
            toggleActions: 'play none none reverse',
          },
        }
      );

      gsap.fromTo(
        '.timeline-line-progress',
        { scaleY: 0 },
        {
          scaleY: 1,
          duration: 1.05,
          ease: 'power2.out',
          transformOrigin: 'top center',
          scrollTrigger: {
            trigger: '.experience-timeline',
            start: 'top 82%',
            toggleActions: 'play none none reverse',
          },
        }
      );

      gsap.fromTo(
        '.exp-timeline-dot',
        { scale: 0.4, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          duration: 0.55,
          ease: 'back.out(1.8)',
          scrollTrigger: {
            trigger: '.experience-timeline',
            start: 'top 82%',
            toggleActions: 'play none none reverse',
          },
        }
      );

      gsap.fromTo(
        '.exp-card-reveal',
        { y: 30, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.14,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: '.experience-timeline',
            start: 'top 80%',
            toggleActions: 'play none none reverse',
          },
        }
      );

      gsap.fromTo(
        '.exp-contrib-item',
        { y: 12, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.5,
          stagger: 0.08,
          ease: 'power2.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: '.exp-contrib-list',
            start: 'top 86%',
            toggleActions: 'play none none reverse',
          },
        }
      );

      gsap.fromTo(
        '.exp-tech-badge',
        { y: 10, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.42,
          stagger: 0.045,
          ease: 'power2.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: '.exp-tech-grid',
            start: 'top 88%',
            toggleActions: 'play none none reverse',
          },
        }
      );
    }, el);

    return () => ctx.revert();
  }, []);

  const exploreRentFlow = () => {
    const el = document.getElementById('projects');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.dispatchEvent(
      new CustomEvent('portfolio:select-project', {
        detail: { id: 'rentflow' },
      })
    );
  };

  return (
    <section
      id="experience"
      ref={sectionRef}
      className="relative w-full overflow-x-clip bg-[#050506] py-24 sm:py-32"
    >
      <EmberAtmosphere variant="experience" />
      <div
        aria-hidden="true"
        className="relative z-10 mx-auto mb-20 h-px max-w-6xl bg-gradient-to-r from-transparent via-[#FF6B2B]/25 to-transparent sm:mb-24"
      />

      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8 md:pl-24 lg:pl-16">
        <div className="exp-header-reveal">
          <SectionHeader
            index="04"
            eyebrow="Journey"
            title="Experience"
            description="Internship experience contributing to the RentFlow rental property management project."
          />
        </div>

        <div className="experience-timeline relative mt-14 pl-8 sm:pl-12">
          {/* Base timeline rail */}
          <div
            aria-hidden="true"
            className="absolute bottom-2 left-[11.5px] top-2 w-px bg-white/[0.08] sm:left-[15.5px]"
          />
          {/* Animated orange gradient beam */}
          <div
            aria-hidden="true"
            className="timeline-line-progress absolute bottom-2 left-[11.5px] top-2 w-px bg-gradient-to-b from-[#FF5E24] via-[#FF8A4A]/80 to-transparent sm:left-[15.5px]"
          />

          <div className="space-y-8">
            {portfolioData.experience.map((exp) => {
              const techs = exp.technologies?.length > 0 ? exp.technologies : FALLBACK_TECHS;

              return (
                <div key={exp.id} className="exp-card-reveal relative">
                  {/* Glowing orange timeline dot */}
                  <span
                    aria-hidden="true"
                    className="exp-timeline-dot absolute -left-[27px] top-7 flex h-3.5 w-3.5 items-center justify-center rounded-full border border-[#FF6B2B]/90 bg-[#0A0908] shadow-[0_0_16px_rgba(255,107,43,0.65)] sm:-left-[39px]"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[#FF6B2B]" />
                  </span>

                  <article className="group relative overflow-hidden rounded-2xl border border-white/[0.09] bg-[#100E0D]/85 p-6 backdrop-blur-xl transition-all duration-300 ease-out hover:border-[#FF6B2B]/45 hover:bg-[#14110F]/92 hover:shadow-[0_26px_60px_-24px_rgba(0,0,0,0.92),0_0_30px_rgba(255,94,36,0.12)] sm:p-8">
                    {/* Subtle warm top accent hairline */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#FF6B2B]/55 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                    />

                    {/* Card Header */}
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                      <div className="flex items-start gap-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#FF6B2B]/30 bg-[#FF6B2B]/[0.08] text-[#FF7A38] transition-transform duration-300 group-hover:scale-105">
                          <Briefcase className="h-5 w-5" />
                        </div>
                        <div>
                          <h3 className="font-display text-xl font-semibold tracking-tight text-white sm:text-2xl">
                            {exp.role}
                          </h3>
                          <p className="mt-1 text-base font-medium text-[#FF7A38]">
                            {exp.company}
                          </p>
                          {exp.location && (
                            <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#A8A098]">
                              <MapPin className="h-3.5 w-3.5 text-[#FF8A4A]/80" />
                              <span>{exp.location}</span>
                            </p>
                          )}
                        </div>
                      </div>

                      <span className="inline-flex w-fit items-center rounded-full border border-[#FF6B2B]/25 bg-[#FF6B2B]/[0.06] px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#FFD8BE]">
                        {exp.duration}
                      </span>
                    </div>

                    {/* Key Contributions */}
                    <div className="mt-7 border-t border-white/[0.07] pt-6">
                      <h4 className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#FF8A4A]">
                        Key Contributions
                      </h4>
                      <ul className="exp-contrib-list mt-3.5 space-y-2.5 text-sm leading-relaxed text-[#D8D1C9]">
                        {KEY_CONTRIBUTIONS.map((point) => (
                          <li key={point} className="exp-contrib-item flex items-start gap-3">
                            <span
                              aria-hidden="true"
                              className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#FF6B2B] shadow-[0_0_8px_rgba(255,107,43,0.65)]"
                            />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Technologies */}
                    <div className="mt-7">
                      <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-[#FF8A4A]">
                        <Layers className="h-3.5 w-3.5" />
                        <span>Technologies Used</span>
                      </div>
                      <div className="exp-tech-grid mt-3 flex flex-wrap gap-2">
                        {techs.map((tech) => (
                          <span
                            key={tech}
                            className="exp-tech-badge inline-flex items-center rounded-lg border border-white/[0.09] bg-[#0A0908]/85 px-3 py-1 font-mono text-xs text-[#E8E2DC] transition-colors duration-200 hover:border-[#FF6B2B]/45 hover:bg-[#1A120E] hover:text-[#FFF5EA]"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Compact Featured Internship Project Highlight */}
                    <div className="mt-7 rounded-xl border border-[#FF6B2B]/25 bg-gradient-to-r from-[#FF6B2B]/[0.08] via-[#14100E]/90 to-[#0E0C0B]/90 p-5 transition-colors duration-300 group-hover:border-[#FF6B2B]/40">
                      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#FFA45B]">
                            <Building2 className="h-3.5 w-3.5 shrink-0" />
                            <span>INTERNSHIP PROJECT</span>
                          </div>
                          <h5 className="mt-1.5 font-display text-base font-semibold tracking-tight text-white sm:text-lg">
                            RentFlow — Rental Property Management System
                          </h5>
                          <p className="mt-1 max-w-xl text-xs leading-relaxed text-[#A8A098] sm:text-sm">
                            A rental management application designed to manage properties,
                            tenants, rent payments and maintenance workflows.
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={exploreRentFlow}
                          className="group/btn inline-flex w-fit shrink-0 items-center gap-2 rounded-full bg-[#FF6B2B] px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0A0807] transition-all duration-300 hover:bg-[#FF8547] hover:shadow-[0_0_22px_rgba(255,107,43,0.45)]"
                        >
                          <span>Explore RentFlow</span>
                          <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
                        </button>
                      </div>
                    </div>
                  </article>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
