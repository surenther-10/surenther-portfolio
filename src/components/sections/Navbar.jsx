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
              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] font-mono text-[11px] font-medium tracking-wider text-[#FF7A52] transition-all duration-300 group-hover:border-[#FF4D2E]/60 group-hover:bg-[#FF4D2E]/10">
                {portfolioData.profile.monogram}
              </span>
              <span className="font-display text-sm font-semibold tracking-tight text-white sm:text-[15px]">
                {portfolioData.profile.shortName}
                <span className="text-[#FF4D2E]">.</span>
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
                    isActive ? 'text-[#93C5FD]' : 'text-white/90 hover:text-[#93C5FD]'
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

        <div className="mt-8 space-y-2 border-t border-white/[0.08] pt-6">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#93C5FD]">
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
