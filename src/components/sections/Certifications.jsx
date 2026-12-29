import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  FileText,
  Building2,
  Calendar,
  Eye,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  ExternalLink,
} from 'lucide-react';
import CertificateModal from '../ui/CertificateModal';
import EmberAtmosphere from '../ui/EmberAtmosphere';
import PdfThumbnail from '../ui/PdfThumbnail';
import { portfolioData } from '../../data/portfolioData';
import { gsap, prefersReducedMotion } from '../../lib/gsapConfig';

// Wrap any offset smoothly into (-total/2, +total/2] for seamless circular looping
function getWrappedOffset(index, continuousPos, total) {
  if (total <= 1) return 0;
  let d = (index - continuousPos) % total;
  if (d > total / 2) d -= total;
  if (d <= -total / 2) d += total;
  return d;
}

function getLayoutMetrics(viewportWidth) {
  if (viewportWidth < 640) {
    return { baseX: 245, step2Delta: 150, maxAngle: 20, centerZ: 36, fadeEdge: 2.35 };
  }
  if (viewportWidth < 1024) {
    return { baseX: 320, step2Delta: 200, maxAngle: 23, centerZ: 54, fadeEdge: 2.55 };
  }
  return { baseX: 385, step2Delta: 245, maxAngle: 25, centerZ: 68, fadeEdge: 2.65 };
}

const categoryAccents = {
  Coursera: '#E066FF',
  Hackathons: '#8F00FF',
  'Industrial Visit': '#E5B8FF',
  Internship: '#F5F3EF',
  NPTEL: '#F04CFF',
  Others: '#C4C4CC',
};

export default function Certifications() {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const cardRefs = useRef([]);
  const panelRefs = useRef([]);
  const contentRefs = useRef([]);
  const btnRefs = useRef([]);
  const activeDotRef = useRef(0);

  // Animation engine refs (zero React re-renders during continuous 60fps movement)
  const posRef = useRef(0);
  const velocityRef = useRef(0);
  const targetPosRef = useRef(null);
  const settleUntilRef = useRef(0);
  const isDraggingRef = useRef(false);
  const isHoveredRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartPosRef = useRef(0);
  const didDragRef = useRef(false);
  const metricsRef = useRef(getLayoutMetrics(1280));
  const userAutoRef = useRef(true);
  const modalOpenRef = useRef(false);

  const [activeCategory, setActiveCategory] = useState('All');
  const [activeDot, setActiveDot] = useState(0);
  const [selectedCert, setSelectedCert] = useState(null);
  const [userAutoEnabled, setUserAutoEnabled] = useState(() => !prefersReducedMotion());
  const [isDraggingUI, setIsDraggingUI] = useState(false);

  const { eyebrow, title, description, categories, items } =
    portfolioData.certifications;

  const categoryCounts = useMemo(() => {
    const counts = { All: items.length };
    items.forEach((item) => {
      counts[item.category] = (counts[item.category] || 0) + 1;
    });
    return counts;
  }, [items]);

  const filteredItems = useMemo(() => {
    if (activeCategory === 'All') return items;
    return items.filter((item) => item.category === activeCategory);
  }, [activeCategory, items]);

  const total = filteredItems.length;

  useEffect(() => {
    userAutoRef.current = userAutoEnabled;
  }, [userAutoEnabled]);

  useEffect(() => {
    modalOpenRef.current = Boolean(selectedCert);
  }, [selectedCert]);

  // Reset engine smoothly on category filter change
  useEffect(() => {
    posRef.current = 0;
    velocityRef.current = 0;
    targetPosRef.current = null;
    settleUntilRef.current = 0;
    activeDotRef.current = 0;
    setActiveDot(0);
  }, [activeCategory]);

  // Responsive spacing metrics
  useEffect(() => {
    const updateMetrics = () => {
      metricsRef.current = getLayoutMetrics(window.innerWidth);
    };
    updateMetrics();
    window.addEventListener('resize', updateMetrics, { passive: true });
    return () => window.removeEventListener('resize', updateMetrics);
  }, []);

  // GSAP section scroll reveal
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || prefersReducedMotion()) return undefined;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.cert-header-reveal',
        { y: 26, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: el,
            start: 'top 78%',
            once: true,
          },
        }
      );

      gsap.fromTo(
        '.cert-coverflow-reveal',
        { y: 34, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: '.cert-coverflow-stage',
            start: 'top 82%',
            once: true,
          },
        }
      );
    }, el);

    return () => ctx.revert();
  }, []);

  const glideToIndex = useCallback(
    (index) => {
      if (total <= 1) return;
      const diff = getWrappedOffset(index, posRef.current, total);
      targetPosRef.current = posRef.current + diff;
      settleUntilRef.current = performance.now() + 2400;
    },
    [total]
  );

  const goNext = useCallback(() => {
    if (total <= 1) return;
    const base = targetPosRef.current !== null ? targetPosRef.current : posRef.current;
    targetPosRef.current = Math.round(base) + 1;
    settleUntilRef.current = performance.now() + 2400;
  }, [total]);

  const goPrev = useCallback(() => {
    if (total <= 1) return;
    const base = targetPosRef.current !== null ? targetPosRef.current : posRef.current;
    targetPosRef.current = Math.round(base) - 1;
    settleUntilRef.current = performance.now() + 2400;
  }, [total]);

  // Continuous 60fps 3D Coverflow render loop
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;

    let isVisible = true;
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 }
    );
    io.observe(stage);

    const AUTO_SPEED = 0.24; // cards per second — smooth continuous movement
    const reduced = prefersReducedMotion();
    let rafId = 0;
    let lastTime = performance.now();

    const applyTransforms = () => {
      const { baseX, step2Delta, maxAngle, centerZ, fadeEdge } = metricsRef.current;
      const pos = posRef.current;

      if (total > 0) {
        const rounded = ((Math.round(pos) % total) + total) % total;
        if (rounded !== activeDotRef.current) {
          activeDotRef.current = rounded;
          setActiveDot(rounded);
        }
      }

      for (let i = 0; i < total; i += 1) {
        const cardEl = cardRefs.current[i];
        const panelEl = panelRefs.current[i];
        const contentEl = contentRefs.current[i];
        const btnEl = btnRefs.current[i];
        if (!cardEl) continue;

        const d = getWrappedOffset(i, pos, total);
        const abs = Math.abs(d);
        const sign = d >= 0 ? 1 : -1;

        let tx = 0;
        if (abs <= 1) {
          tx = d * baseX;
        } else {
          tx = sign * (baseX + (abs - 1) * step2Delta);
        }

        const tz =
          total === 1
            ? centerZ
            : Math.cos(Math.min(abs, 1.9) * Math.PI * 0.48) * 210 - (210 - centerZ);
        const ry = total === 1 ? 0 : -sign * Math.min(abs, 1.35) * maxAngle;

        let scale = 1.02;
        if (total > 1) {
          if (abs <= 1) {
            scale = 1.02 - abs * 0.15;
          } else {
            scale = Math.max(0.72, 0.87 - (abs - 1) * 0.11);
          }
        }

        const focus = Math.max(0, 1 - abs / 1.1);
        const easedFocus = focus * focus * (3 - 2 * focus);

        let opacity = 1;
        if (total > 1) {
          if (abs >= fadeEdge) {
            opacity = 0;
          } else if (abs <= 1) {
            opacity = 0.8 + easedFocus * 0.2;
          } else if (abs <= 2) {
            const p = abs - 1;
            opacity = 0.8 - p * 0.32;
          } else {
            const tailP = (abs - 2) / Math.max(fadeEdge - 2, 0.25);
            opacity = 0.48 * Math.max(0, 1 - tailP * tailP);
          }
        }

        const zIndex = Math.round(100 - abs * 28);
        const brightness = 0.78 + easedFocus * 0.25 + (abs <= 1 ? (1 - abs) * 0.04 : 0);

        cardEl.style.transform = `translate3d(${tx.toFixed(2)}px, 0px, ${tz.toFixed(2)}px) scale(${scale.toFixed(4)}) rotateY(${ry.toFixed(2)}deg)`;
        cardEl.style.opacity = opacity.toFixed(3);
        cardEl.style.visibility = opacity < 0.015 ? 'hidden' : 'visible';
        cardEl.style.zIndex = String(zIndex);
        cardEl.style.pointerEvents = opacity > 0.12 ? 'auto' : 'none';
        cardEl.style.filter = `brightness(${brightness.toFixed(3)})`;

        if (panelEl) {
          const borderAlpha = 0.14 + easedFocus * 0.34;
          const borderR = 255;
          const borderG = Math.round(255 - easedFocus * 178);
          const borderB = Math.round(255 - easedFocus * 209);
          const glow = (0.04 + easedFocus * 0.18).toFixed(3);
          const bgL = Math.round(13 + easedFocus * 7);

          panelEl.style.backgroundColor = `rgba(${bgL}, ${bgL}, ${bgL + 3}, ${(0.88 + easedFocus * 0.08).toFixed(3)})`;
          panelEl.style.borderColor = `rgba(${borderR}, ${borderG}, ${borderB}, ${borderAlpha.toFixed(3)})`;
          panelEl.style.boxShadow = `inset 0 1px 0 rgba(255,255,255,${(0.05 + easedFocus * 0.07).toFixed(3)}), 0 26px 64px -20px rgba(0,0,0,0.92), 0 0 ${(16 + easedFocus * 26).toFixed(0)}px rgba(143, 0, 255, ${glow})`;
        }

        if (contentEl) {
          const contentOpacity =
            total === 1 ? 1 : Math.max(0.58, 0.78 + easedFocus * 0.22 - Math.max(0, abs - 1) * 0.18);
          contentEl.style.opacity = contentOpacity.toFixed(3);
        }

        if (btnEl) {
          btnEl.style.borderColor = `rgba(143, 0, 255, ${(0.18 + easedFocus * 0.36).toFixed(3)})`;
          btnEl.style.backgroundColor = `rgba(143, 0, 255, ${(0.04 + easedFocus * 0.12).toFixed(3)})`;
          btnEl.style.opacity = (total === 1 ? 1 : Math.max(0.55, 0.74 + easedFocus * 0.26 - Math.max(0, abs - 1) * 0.16)).toFixed(3);
        }
      }
    };

    const tick = (now) => {
      rafId = window.requestAnimationFrame(tick);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (!isVisible && !isDraggingRef.current) return;

      if (total > 1 && !isDraggingRef.current) {
        if (targetPosRef.current !== null) {
          const diff = targetPosRef.current - posRef.current;
          const lerpFactor = reduced ? 1 : 1 - Math.exp(-8.5 * dt);
          posRef.current += diff * lerpFactor;
          velocityRef.current = 0;

          if (Math.abs(diff) < 0.002) {
            posRef.current = targetPosRef.current;
            targetPosRef.current = null;
          }
        } else {
          const canRunAuto =
            userAutoRef.current &&
            !modalOpenRef.current &&
            !isHoveredRef.current &&
            !reduced &&
            now >= settleUntilRef.current;

          const desiredVel = canRunAuto ? AUTO_SPEED : 0;
          const ramp = 1 - Math.exp(-4.2 * dt);
          velocityRef.current += (desiredVel - velocityRef.current) * ramp;

          if (Math.abs(velocityRef.current) > 0.0005) {
            posRef.current += velocityRef.current * dt;
          }
        }

        if (posRef.current > total * 100 || posRef.current < -total * 100) {
          posRef.current %= total;
          if (targetPosRef.current !== null) {
            targetPosRef.current %= total;
          }
        }
      } else if (total <= 1) {
        posRef.current = 0;
      }

      applyTransforms();
    };

    applyTransforms();
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      io.disconnect();
    };
  }, [total]);

  const handlePointerDown = (e) => {
    if (total <= 1) return;
    if (e.target.closest('button, a')) return;
    isDraggingRef.current = true;
    didDragRef.current = false;
    dragStartXRef.current = e.clientX;
    dragStartPosRef.current = posRef.current;
    targetPosRef.current = null;
    velocityRef.current = 0;
    setIsDraggingUI(true);
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - dragStartXRef.current;
    if (Math.abs(dx) > 7) didDragRef.current = true;
    const sensitivity = metricsRef.current.baseX || 260;
    posRef.current = dragStartPosRef.current - dx / sensitivity;
  };

  const handlePointerEnd = (e) => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    setIsDraggingUI(false);
    e.currentTarget.releasePointerCapture?.(e.pointerId);

    targetPosRef.current = Math.round(posRef.current);
    settleUntilRef.current = performance.now() + 2400;
  };

  const handleStageKeyDown = (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goNext();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goPrev();
    }
  };

  const handleCardClick = (cert, idx) => {
    if (didDragRef.current) {
      didDragRef.current = false;
      return;
    }
    const offset = getWrappedOffset(idx, posRef.current, total);
    if (Math.abs(offset) < 0.35) {
      setSelectedCert(cert);
    } else {
      glideToIndex(idx);
    }
  };

  const toggleAutoRotate = () => {
    setUserAutoEnabled((prev) => {
      const next = !prev;
      if (next) {
        targetPosRef.current = null;
        settleUntilRef.current = 0;
      }
      return next;
    });
  };

  return (
    <section
      id="certifications"
      ref={sectionRef}
      className="relative w-full overflow-x-clip py-24 sm:py-32"
    >
      <div
        aria-hidden="true"
        className="mx-auto mb-20 h-px max-w-6xl bg-gradient-to-r from-transparent via-white/[0.09] to-transparent sm:mb-24"
      />

      {/* Ambient Ember Universe (Certifications) */}
      <EmberAtmosphere variant="certifications" />

      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
        <div className="cert-header-reveal flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div className="min-w-0">
            <div className="mb-4 flex items-center gap-3 font-mono text-xs uppercase tracking-[0.22em] text-[#E066FF]">
              <span className="text-white/40">05</span>
              <span className="h-px w-6 bg-white/20" aria-hidden="true" />
              <span>{eyebrow}</span>
            </div>
            <h2
              className="inline-block bg-gradient-to-r from-[#8F00FF] to-[#FF00F5] bg-clip-text font-bold uppercase leading-[0.94] tracking-[-0.025em] text-transparent drop-shadow-[0_0_24px_rgba(143,0,255,0.34)] lg:whitespace-nowrap"
              style={{
                fontFamily: 'var(--font-condensed)',
                fontSize: 'clamp(2.35rem, 4.35vw, 3.6rem)',
              }}
            >
              CERTIFICATIONS &amp; ACHIEVEMENTS
            </h2>
            {description && (
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#9CA3AF] sm:text-lg">
                {description}
              </p>
            )}
          </div>
          <div className="text-left sm:text-right">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#E066FF]">
              {String(items.length).padStart(2, '0')} Total Certificates
            </p>
            <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.14em] text-white/40">
              {total} in {activeCategory}
            </p>
          </div>
        </div>

        {/* Category Filter Bar with dynamic counts */}
        <div
          role="tablist"
          aria-label="Filter certifications and achievements by category"
          className="cert-header-reveal no-scrollbar mt-10 flex items-center gap-2 overflow-x-auto pb-2"
        >
          {categories.map((category) => {
            const isActive = activeCategory === category;
            const count = categoryCounts[category] || 0;
            return (
              <button
                key={category}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => setActiveCategory(category)}
                className={`shrink-0 rounded-full border px-4 py-2 text-xs font-medium tracking-wide transition-all duration-300 ${
                  isActive
                    ? 'border-[#8F00FF]/50 bg-[#8F00FF]/15 text-white shadow-[0_0_22px_rgba(143, 0, 255, 0.16)]'
                    : 'border-white/[0.09] bg-white/[0.02] text-[#94A0AD] hover:border-white/25 hover:text-white'
                }`}
              >
                {category}
                <span className="ml-1.5 font-mono text-[10px] opacity-65">
                  ({count})
                </span>
              </button>
            );
          })}
        </div>

        {/* Continuous 3D Coverflow Stage */}
        {total > 0 ? (
          <div className="cert-coverflow-stage cert-coverflow-reveal mt-10">
            <div
              ref={stageRef}
              tabIndex={0}
              aria-roledescription="carousel"
              aria-label="Certifications continuous 3D coverflow carousel"
              onKeyDown={handleStageKeyDown}
              onMouseEnter={() => {
                isHoveredRef.current = true;
              }}
              onMouseLeave={() => {
                isHoveredRef.current = false;
              }}
              onFocus={() => {
                isHoveredRef.current = true;
              }}
              onBlur={() => {
                isHoveredRef.current = false;
              }}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerEnd}
              onPointerCancel={handlePointerEnd}
              className={`relative mx-auto flex h-[565px] w-full select-none items-center justify-center overflow-x-clip outline-none sm:h-[605px] ${
                total > 1 ? (isDraggingUI ? 'cursor-grabbing' : 'cursor-grab') : ''
              }`}
              style={{
                perspective: '1350px',
                touchAction: 'pan-y',
              }}
            >
              {total > 1 && (
                <>
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Previous certificate"
                    className="absolute left-0 top-1/2 z-[140] hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/[0.12] bg-[#0B1018]/88 text-white/85 shadow-xl backdrop-blur-md transition hover:border-[#74D3C9]/50 hover:bg-[#111A26] hover:text-white sm:flex"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Next certificate"
                    className="absolute right-0 top-1/2 z-[140] hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/[0.12] bg-[#0B1018]/88 text-white/85 shadow-xl backdrop-blur-md transition hover:border-[#74D3C9]/50 hover:bg-[#111A26] hover:text-white sm:flex"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}

              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-2 left-1/2 h-14 w-[300px] -translate-x-1/2 rounded-full bg-radial from-[#8F00FF]/18 via-[#E066FF]/8 to-transparent blur-2xl sm:w-[430px]"
              />

              {/* 3D Coverflow Cards */}
              <div className="preserve-3d relative flex h-full w-full items-center justify-center">
                {filteredItems.map((cert, idx) => {
                  const accent = categoryAccents[cert.category] || '#E066FF';
                  const encodedPdfUrl = cert.fileUrl
                    ? cert.fileUrl
                        .split('/')
                        .map((seg, i) => {
                          if (i === 0 && seg === '') return '';
                          try {
                            return encodeURIComponent(decodeURIComponent(seg));
                          } catch {
                            return encodeURIComponent(seg);
                          }
                        })
                        .join('/')
                    : '';
                  const circularDist = Math.abs(getWrappedOffset(idx, activeDot, total));
                  const shouldLoad = total <= 10 || circularDist <= 5.5;

                  return (
                    <div
                      key={cert.id}
                      ref={(el) => {
                        cardRefs.current[idx] = el;
                      }}
                      onClick={() => handleCardClick(cert, idx)}
                      className="absolute w-[290px] will-change-[transform,opacity,filter] sm:w-[345px] lg:w-[385px]"
                    >
                      <div
                        ref={(el) => {
                          panelRefs.current[idx] = el;
                        }}
                        className="group flex h-[515px] flex-col overflow-hidden rounded-3xl border backdrop-blur-xl sm:h-[545px]"
                      >
                        {/* Real First-Page PDF Preview (lazy-loaded & cached via PDF.js, object-contain) */}
                        <div className="relative h-[43%] w-full shrink-0 overflow-hidden border-b border-white/[0.08] bg-[#0E0C0B]">
                          <PdfThumbnail
                            fileUrl={cert.fileUrl}
                            alt={`${cert.title} certificate preview`}
                            shouldLoad={shouldLoad}
                          />

                          <div className="pointer-events-none absolute left-3.5 right-3.5 top-3 flex items-center justify-between gap-2">
                            <span
                              className="rounded-full border border-white/[0.14] bg-[#07050A]/85 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] backdrop-blur-md"
                              style={{ color: accent }}
                            >
                              {cert.category}
                            </span>
                            {encodedPdfUrl && (
                              <a
                                href={encodedPdfUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                aria-label={`Open ${cert.title} PDF in new tab`}
                                className="pointer-events-auto flex h-7 w-7 items-center justify-center rounded-full border border-white/[0.14] bg-[#060A10]/82 text-white/75 backdrop-blur-md transition hover:border-[#8F00FF]/55 hover:text-white"
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                              </a>
                            )}
                          </div>
                        </div>

                        {/* Card Body — spacious layout so title, issuer, date, description & button fit cleanly */}
                        <div
                          ref={(el) => {
                            contentRefs.current[idx] = el;
                          }}
                          className="flex min-h-0 flex-1 flex-col p-5 sm:p-6"
                        >
                          <h3 className="line-clamp-2 font-display text-base font-semibold leading-snug tracking-tight text-white sm:text-lg">
                            {cert.title}
                          </h3>

                          <div className="mt-2.5 space-y-1.5 text-xs text-[#A8A098]">
                            <p className="flex items-start gap-2">
                              <Building2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FF00F5]" />
                              <span className="line-clamp-2">{cert.issuer}</span>
                            </p>
                            {cert.date && (
                              <p className="flex items-center gap-2">
                                <Calendar className="h-3.5 w-3.5 shrink-0 text-[#E599FF]" />
                                <span className="truncate">{cert.date}</span>
                              </p>
                            )}
                          </div>

                          <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-[#A8A098] sm:text-sm">
                            {cert.description}
                          </p>

                          <button
                            ref={(el) => {
                              btnRefs.current[idx] = el;
                            }}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              const offset = getWrappedOffset(idx, posRef.current, total);
                              if (Math.abs(offset) < 0.35) {
                                setSelectedCert(cert);
                              } else {
                                glideToIndex(idx);
                              }
                            }}
                            className="mt-auto inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-full border border-[#8F00FF]/40 bg-[#8F00FF]/10 px-4 py-2.5 text-xs font-medium text-white transition-colors duration-200 hover:border-[#8F00FF]/70 hover:bg-[#8F00FF]/20"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>View Certificate</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Bottom Controls: Prev/Next (mobile), Counter/Dots & Auto-Rotate/Pause */}
            {total > 1 && (
              <div className="mt-6 flex flex-col items-center justify-center gap-4">
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Previous certificate"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-white/[0.03] text-white/80 transition hover:border-white/30 hover:text-white sm:hidden"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>

                  {total <= 10 ? (
                    <div
                      role="tablist"
                      aria-label="Certificate slides"
                      className="flex items-center gap-2"
                    >
                      {filteredItems.map((cert, idx) => {
                        const isCurrent = idx === activeDot;
                        return (
                          <button
                            key={cert.id}
                            type="button"
                            role="tab"
                            aria-selected={isCurrent}
                            aria-label={`Center certificate ${idx + 1}: ${cert.title}`}
                            onClick={() => glideToIndex(idx)}
                            className={`h-2 rounded-full transition-all duration-300 ${
                              isCurrent
                                ? 'w-8 bg-gradient-to-r from-[#5EC8BE] to-[#D9B4F8] shadow-[0_0_12px_rgba(192,132,252,0.45)]'
                                : 'w-2 bg-white/20 hover:bg-white/40'
                            }`}
                          />
                        );
                      })}
                    </div>
                  ) : (
                    <div className="rounded-full border border-white/[0.1] bg-[#0B1018]/80 px-4 py-1.5 font-mono text-xs text-[#CBD5E1] backdrop-blur-md">
                      <span className="text-[#74D3C9]">
                        {String(activeDot + 1).padStart(2, '0')}
                      </span>
                      <span className="mx-1.5 text-white/35">/</span>
                      <span>{String(total).padStart(2, '0')}</span>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Next certificate"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-white/[0.03] text-white/80 transition hover:border-white/30 hover:text-white sm:hidden"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>

                {/* Clear Auto-Rotate / Pause Toggle Control */}
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={toggleAutoRotate}
                    aria-pressed={userAutoEnabled}
                    className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.16em] transition-all duration-300 ${
                      userAutoEnabled
                        ? 'border-[#74D3C9]/40 bg-[#5EC8BE]/12 text-[#EAF8F6] hover:border-[#74D3C9]/60'
                        : 'border-[#D9B4F8]/35 bg-[#C084FC]/10 text-[#EDE9FE] hover:border-[#D9B4F8]/55'
                    }`}
                  >
                    {userAutoEnabled ? (
                      <>
                        <Pause className="h-3.5 w-3.5 text-[#74D3C9]" />
                        <span>Pause</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5 text-[#D9B4F8]" />
                        <span>Auto-Rotate</span>
                      </>
                    )}
                  </button>

                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/40">
                    Drag or swipe to navigate
                  </span>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="glass-panel mt-10 rounded-2xl p-10 text-center">
            <p className="text-sm text-[#94A0AD]">
              No entries found in{' '}
              <span className="text-white">{activeCategory}</span>.
            </p>
          </div>
        )}
      </div>

      <CertificateModal
        certificate={selectedCert}
        onClose={() => setSelectedCert(null)}
      />
    </section>
  );
}
