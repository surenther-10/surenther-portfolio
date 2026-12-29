import { useEffect, useRef, useState } from 'react';
import { Github, Linkedin, Mail, FileText } from 'lucide-react';
import { portfolioData } from '../../data/portfolioData';
import { gsap, prefersReducedMotion } from '../../lib/gsapConfig';
import ResumeViewerModal from './ResumeViewerModal';

export default function SocialDock() {
  const dockRef = useRef(null);
  const toastTimerRef = useRef(null);
  const [notice, setNotice] = useState('');
  const [resumeOpen, setResumeOpen] = useState(false);

  const { github, linkedin, email } = portfolioData.contact;

  const links = [
    {
      id: 'github',
      label: 'GitHub',
      href: github?.trim() || '',
      external: true,
      icon: Github,
      configHint: 'contact.github',
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      href: linkedin?.trim() || '',
      external: true,
      icon: Linkedin,
      configHint: 'contact.linkedin',
    },
    {
      id: 'email',
      label: 'Email',
      href: email?.trim() ? `mailto:${email.trim()}` : '',
      external: false,
      icon: Mail,
      configHint: 'contact.email',
    },
    {
      id: 'resume',
      label: 'Resume',
      isModal: true,
      icon: FileText,
    },
  ];

  // Subtle slide-in entrance on load
  useEffect(() => {
    const el = dockRef.current;
    if (!el || prefersReducedMotion()) return undefined;

    const isMobile = window.innerWidth < 768;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        isMobile ? { y: 28, opacity: 0 } : { x: -36, opacity: 0 },
        {
          x: 0,
          y: 0,
          opacity: 1,
          duration: 0.85,
          delay: 0.35,
          ease: 'power3.out',
          clearProps: 'transform',
        }
      );
    }, el);

    return () => ctx.revert();
  }, []);

  useEffect(
    () => () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    },
    []
  );

  const handleUnconfiguredClick = (item) => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setNotice(`Set ${item.configHint} in src/data/portfolioData.js to enable ${item.label}`);
    toastTimerRef.current = window.setTimeout(() => {
      setNotice('');
    }, 3400);
  };

  return (
    <aside
      aria-label="Floating social dock"
      className="pointer-events-none fixed bottom-4 left-1/2 z-[25] -translate-x-1/2 md:bottom-auto md:left-3 md:top-[54%] md:translate-x-0 md:-translate-y-1/2 lg:left-6"
    >
      <div ref={dockRef} className="pointer-events-auto relative">
        <nav
          aria-label="Social profiles and resume"
          className="group/dock flex flex-row items-center justify-center gap-2 rounded-full border border-[#8F00FF]/30 bg-gradient-to-b from-[#17171B]/90 via-[#111114]/88 to-[#1A1210]/90 px-3 py-2 shadow-[0_0_24px_rgba(143, 0, 255, 0.16),0_10px_30px_rgba(0,0,0,0.72)] backdrop-blur-xl transition-all duration-300 ease-out hover:border-[#8F00FF]/55 hover:shadow-[0_0_34px_rgba(143, 0, 255, 0.34),0_14px_38px_rgba(0,0,0,0.78)] md:w-12 md:flex-col md:gap-2.5 md:px-0 md:py-3 lg:w-14 lg:gap-3 lg:py-3.5"
        >
          {links.map((item) => {
            const Icon = item.icon;
            const isConfigured = Boolean(item.href);
            const commonClasses =
              'group relative flex h-10 w-10 items-center justify-center rounded-full text-[#F5F3FF] transition-all duration-200 ease-out hover:scale-115 hover:bg-white/15 hover:text-white focus-visible:scale-110 focus-visible:bg-white/15 focus-visible:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DDD6FE] focus-visible:ring-offset-2 focus-visible:ring-offset-[#171225] md:h-9 md:w-9 lg:h-10 lg:w-10';

            const tooltip = (
              <span
                role="tooltip"
                className="pointer-events-none absolute bottom-full left-1/2 mb-3 -translate-x-1/2 translate-y-1 whitespace-nowrap rounded-full border border-[#8F00FF]/35 bg-[#0D0D10]/95 px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-[#F5F3EF] opacity-0 shadow-[0_10px_28px_rgba(0,0,0,0.78)] backdrop-blur-md transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 md:bottom-auto md:left-full md:top-1/2 md:mb-0 md:ml-3.5 md:-translate-x-1 md:-translate-y-1/2 md:group-hover:translate-x-0 md:group-focus-visible:translate-x-0"
              >
                {item.isModal || isConfigured ? item.label : `${item.label} · Add link`}
              </span>
            );

            if (item.isModal) {
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setResumeOpen(true)}
                  aria-label="View Resume (Read-Only)"
                  className={commonClasses}
                >
                  <Icon className="h-[18px] w-[18px] transition-transform duration-200" />
                  {tooltip}
                </button>
              );
            }

            if (isConfigured) {
              return (
                <a
                  key={item.id}
                  href={item.href}
                  target={item.external ? '_blank' : undefined}
                  rel={item.external ? 'noopener noreferrer' : undefined}
                  aria-label={item.label}
                  className={commonClasses}
                >
                  <Icon className="h-[18px] w-[18px] transition-transform duration-200" />
                  {tooltip}
                </a>
              );
            }

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleUnconfiguredClick(item)}
                aria-label={`${item.label} (link not yet configured)`}
                className={`${commonClasses} opacity-80 hover:opacity-100`}
              >
                <Icon className="h-[18px] w-[18px] transition-transform duration-200" />
                {tooltip}
              </button>
            );
          })}
        </nav>

        {/* Subtle non-intrusive toast when clicking an unconfigured placeholder link */}
        {notice && (
          <div
            role="status"
            aria-live="polite"
            className="absolute bottom-full left-1/2 mb-3 w-max max-w-[260px] -translate-x-1/2 rounded-xl border border-[#D9B4F8]/28 bg-[#0A0E16]/95 px-3.5 py-2 text-center text-[11px] leading-snug text-[#EDE9FE] shadow-[0_14px_38px_rgba(0,0,0,0.82)] backdrop-blur-xl md:bottom-auto md:left-full md:top-1/2 md:mb-0 md:ml-4 md:translate-x-0 md:-translate-y-1/2 md:text-left"
          >
            {notice}
          </div>
        )}
      </div>

      <ResumeViewerModal
        isOpen={resumeOpen}
        onClose={() => setResumeOpen(false)}
        pdfUrl="/Surenther S resume.pdf"
      />
    </aside>
  );
}
