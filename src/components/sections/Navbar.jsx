import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { portfolioData } from '../../data/portfolioData';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      if (y < 160) {
        setActiveSection('home');
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const sections = portfolioData.navLinks
      .map((l) => document.getElementById(l.id))
      .filter(Boolean);

    if (!sections.length) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: '-32% 0px -58% 0px', threshold: 0.02 }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const handleNavClick = (id) => {
    setMobileOpen(false);
    if (id === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <>
      <header
        className={`fixed left-0 right-0 top-0 z-40 transition-[padding] duration-500 ${
          scrolled ? 'py-3' : 'py-4 sm:py-5'
        }`}
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <nav
            aria-label="Primary navigation"
            className={`flex items-center justify-between gap-4 rounded-full px-4 py-2 transition-all duration-500 sm:px-5 sm:py-2.5 ${
              scrolled
                ? 'border border-white/[0.08] bg-[#080D14]/86 shadow-[0_14px_40px_rgba(0,0,0,0.68)] backdrop-blur-xl'
                : 'border border-white/[0.05] bg-[#05080D]/40 backdrop-blur-md lg:border-transparent lg:bg-transparent lg:backdrop-blur-none'
            }`}
          >
            {/* Brand */}
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('home');
              }}
              className="group flex shrink-0 items-center gap-2.5 text-white focus-visible:outline-none"
            >
              <span
                className="relative flex h-8 w-8 items-center justify-center overflow-hidden rounded-full border border-[#8F00FF]/55 bg-[#0B0614] shadow-[0_0_16px_rgba(143,0,255,0.34)] transition-all duration-300 group-hover:border-[#FF00F5]/75 group-hover:shadow-[0_0_22px_rgba(255,0,245,0.42)]"
                aria-hidden="true"
              >
                <svg viewBox="0 0 64 64" className="h-full w-full" fill="none">
                  <defs>
                    <radialGradient id="nav-ss-bg" cx="50%" cy="38%" r="70%">
                      <stop offset="0%" stopColor="#1E0B36" />
                      <stop offset="65%" stopColor="#0B0614" />
                      <stop offset="100%" stopColor="#050506" />
                    </radialGradient>
                    <linearGradient id="nav-ss-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#A855F7" />
                      <stop offset="48%" stopColor="#8F00FF" />
                      <stop offset="100%" stopColor="#FF00F5" />
                    </linearGradient>
                    <filter id="nav-ss-glow" x="-30%" y="-30%" width="160%" height="160%">
                      <feGaussianBlur stdDeviation="1.8" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>
                  <circle cx="32" cy="32" r="32" fill="url(#nav-ss-bg)" />
                  <text
                    x="50%"
                    y="54%"
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fontFamily="var(--font-display), 'Space Grotesk', system-ui, sans-serif"
                    fontSize="28"
                    fontWeight="700"
                    letterSpacing="-1.2"
                    fill="url(#nav-ss-grad)"
                    filter="url(#nav-ss-glow)"
                  >
                    {portfolioData.profile.monogram}
                  </text>
                </svg>
              </span>
              <span className="font-display text-sm font-semibold tracking-tight text-white sm:text-[15px]">
                {portfolioData.profile.shortName}
                <span className="text-[#8F00FF]">.</span>
              </span>
            </a>

            {/* Desktop Links */}
            <ul className="hidden items-center gap-0.5 lg:flex">
              {portfolioData.navLinks.map((link) => {
                const isActive = activeSection === link.id;
                return (
                  <li key={link.id}>
                    <a
                      href={`#${link.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavClick(link.id);
                      }}
                      className={`relative whitespace-nowrap rounded-full px-3 py-1.5 text-[13px] transition-colors duration-200 xl:px-3.5 xl:text-sm ${
                        isActive
                          ? 'font-medium text-white'
                          : 'text-[#9CA3AF] hover:text-white'
                      }`}
                    >
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-0 -z-10 rounded-full border border-white/[0.1] bg-white/[0.07]"
                        />
                      )}
                      {link.label}
                    </a>
                  </li>
                );
              })}
              <li className="ml-2 shrink-0">
                <a
                  href="#contact"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick('contact');
                  }}
                  className="inline-flex whitespace-nowrap items-center rounded-full bg-gradient-to-r from-[#8F00FF] to-[#FF00F5] px-4 py-1.5 text-[12px] font-semibold uppercase tracking-[0.12em] text-white shadow-[0_0_20px_rgba(143,0,255,0.42)] transition-all duration-300 hover:scale-[1.04] hover:shadow-[0_0_30px_rgba(143,0,255,0.65)] xl:px-4.5"
                >
                  Hire Me
                </a>
              </li>
            </ul>

            {/* Mobile / Tablet Menu Button */}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/12 bg-white/[0.04] text-white transition hover:border-white/25 lg:hidden"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </nav>
        </div>
      </header>

      {/* Mobile & Tablet Fullscreen Drawer */}
      <div
        className={`fixed inset-0 z-30 flex flex-col justify-between overflow-y-auto bg-[#050506]/97 px-6 pb-10 pt-24 backdrop-blur-2xl transition-all duration-300 lg:hidden ${
          mobileOpen
            ? 'pointer-events-auto opacity-100'
            : 'pointer-events-none opacity-0'
        }`}
      >
        <ul className="space-y-1">
          {portfolioData.navLinks.map((link, idx) => {
            const isActive = activeSection === link.id;
            return (
              <li key={link.id}>
                <a
                  href={`#${link.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(link.id);
                  }}
                  className={`flex items-baseline justify-between border-b border-white/[0.07] py-4 font-display text-2xl font-medium tracking-tight transition sm:text-3xl ${
                    isActive ? 'text-[#FF00F5]' : 'text-white/90 hover:text-[#FF00F5]'
                  }`}
                >
                  <span>{link.label}</span>
                  <span className="font-mono text-xs text-white/35">
                    0{idx + 1}
                  </span>
                </a>
              </li>
            );
          })}
        </ul>

        <div className="mt-6">
          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('contact');
            }}
            className="inline-flex w-full items-center justify-center rounded-full bg-gradient-to-r from-[#8F00FF] to-[#FF00F5] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white shadow-[0_0_24px_rgba(143,0,255,0.45)] transition-all duration-300 hover:shadow-[0_0_34px_rgba(143,0,255,0.65)]"
          >
            Hire Me
          </a>
        </div>

        <div className="mt-8 space-y-2 border-t border-white/[0.08] pt-6">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#D9A7FF]">
            {portfolioData.profile.role}
          </p>
          <p className="text-sm text-[#9CA3AF]">
            {portfolioData.profile.degree} · {portfolioData.profile.college}
          </p>
        </div>
      </div>
    </>
  );
}
