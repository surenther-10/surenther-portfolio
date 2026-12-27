import { ArrowUp } from 'lucide-react';
import { portfolioData } from '../../data/portfolioData';

export default function Footer() {
  const year = new Date().getFullYear();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative z-10 border-t border-white/[0.08] bg-[#050506]/90 pb-24 pt-10 backdrop-blur-md md:py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-5 sm:flex-row sm:px-8">
        <div className="text-center sm:text-left">
          <p className="font-display text-sm font-medium text-white">
            {portfolioData.profile.name}
          </p>
          <p className="mt-1 text-xs text-[#6B7280]">
            © {year} · {portfolioData.profile.college}
          </p>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap items-center justify-center gap-5">
          {portfolioData.navLinks.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              className="text-xs text-[#9CA3AF] transition hover:text-white"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <button
          type="button"
          onClick={scrollToTop}
          aria-label="Back to top"
          className="group inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.03] px-4 py-2 text-xs font-medium text-[#CBD5E1] transition hover:border-white/25 hover:text-white"
        >
          <span>Top</span>
          <ArrowUp className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5" />
        </button>
      </div>
    </footer>
  );
}
