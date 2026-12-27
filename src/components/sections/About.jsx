import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { GraduationCap, Briefcase, FolderGit2 } from 'lucide-react';
import { gsap, ScrollTrigger, prefersReducedMotion } from '../../lib/gsapConfig';
import EmberAtmosphere from '../ui/EmberAtmosphere';

const RobotMascotScene = lazy(() => import('../three/RobotMascotScene'));

const aboutCards = [
  {
    id: 'education',
    label: 'Education',
    title: 'B.Tech Computer Science and Business Systems',
    meta: 'Sri Sairam Engineering College · 2024–2028',
    icon: GraduationCap,
    accent: '#FF7A38',
  },
  {
    id: 'experience',
    label: 'Professional Experience',
    title: 'Full Stack Developer Intern',
    meta: 'Softrate Technologies · June 10, 2026 – July 10, 2026',
    icon: Briefcase,
    accent: '#FF5A2A',
  },
  {
    id: 'projects',
    label: 'Project Journey',
    title: 'RentFlow · HearUs · CitiSphere',
    meta: 'Hands-on experience across individual and collaborative projects',
    icon: FolderGit2,
    accent: '#FFA066',
  },
];

export default function About() {
  const sectionRef = useRef(null);
  const mascotWrapRef = useRef(null);
  const hasEnteredRef = useRef(false);
  const [bubbleVisible, setBubbleVisible] = useState(false);

  const entranceRef = useRef({
    phase: 'hidden',
    rootYaw: 0.72,
    headLookX: 0,
    headLookY: 0,
    headTiltZ: -0.22,
    runIntensity: 0,
    landSquash: 0,
    waveAmount: 0,
  });

  useEffect(() => {
    const el = sectionRef.current;
    const mascotEl = mascotWrapRef.current;
    if (!el || !mascotEl) return undefined;

    if (prefersReducedMotion()) {
      entranceRef.current = {
        phase: 'idle',
        rootYaw: 0,
        headLookX: 0,
        headLookY: 0,
        headTiltZ: 0,
        runIntensity: 0,
        landSquash: 0,
        waveAmount: 0,
      };
      return undefined;
    }

    const isMobile = window.matchMedia('(max-width: 767px)').matches;
    const startOffscreenX = isMobile ? -Math.round(window.innerWidth * 0.95) : -Math.round(window.innerWidth * 0.56);
    const peekX = isMobile ? -Math.round(window.innerWidth * 0.48) : -Math.round(window.innerWidth * 0.34);

    const ctx = gsap.context(() => {
      // Initially hide the robot outside the LEFT edge of the viewport
      gsap.set(mascotEl, { x: startOffscreenX, y: 0, opacity: 1 });

      const buildEntranceTimeline = () => {
        if (hasEnteredRef.current) return;
        hasEnteredRef.current = true;

        const st = entranceRef.current;
        const tl = gsap.timeline({
          defaults: { ease: 'power2.out' },
        });

        // 1. Peek head & eyes cautiously from the left edge
        tl.set(st, {
          phase: 'peek',
          rootYaw: 0.65,
          headLookX: 0.55,
          headLookY: 0.05,
          headTiltZ: -0.24,
          runIntensity: 0,
          landSquash: 0,
          waveAmount: 0,
        })
          .to(mascotEl, {
            x: peekX,
            duration: isMobile ? 0.65 : 0.95,
            ease: 'power2.out',
          });

        // 2. Playfully look around to check the environment
        if (!isMobile) {
          tl.set(st, { phase: 'look' })
            .to(st, { headLookX: 0.95, headLookY: 0.18, headTiltZ: -0.18, duration: 0.42 })
            .to(st, { headLookX: -0.65, headLookY: 0.12, headTiltZ: 0.12, duration: 0.48 })
            .to(st, { headLookX: 0.45, headLookY: -0.08, headTiltZ: -0.1, duration: 0.38 });
        } else {
          tl.set(st, { phase: 'look' })
            .to(st, { headLookX: 0.85, headTiltZ: -0.16, duration: 0.35 })
            .to(st, { headLookX: 0.25, headTiltZ: 0.08, duration: 0.32 });
        }

        // 3. Quick anticipation crouch before sprinting in
        tl.to(st, {
          rootYaw: 1.05,
          headLookX: 0.2,
          headLookY: 0,
          headTiltZ: -0.06,
          landSquash: 0.34,
          duration: 0.22,
          ease: 'power2.inOut',
        })
          // 4. Coordinated running entrance across to its final spot
          .set(st, { phase: 'run', landSquash: 0 })
          .to(
            st,
            {
              runIntensity: 1,
              duration: 0.18,
              ease: 'power1.out',
            },
            '<'
          )
          .to(
            mascotEl,
            {
              x: 0,
              duration: isMobile ? 0.85 : 1.25,
              ease: 'power2.inOut',
            },
            '<'
          )
          // 5. Slow stride into a tiny hop, land & settle
          .to(st, {
            runIntensity: 0,
            duration: 0.24,
            ease: 'power2.out',
          })
          .set(st, { phase: 'land' })
          .to(st, {
            landSquash: 0.62,
            duration: 0.14,
            ease: 'power2.in',
          })
          .to(st, {
            landSquash: 0,
            duration: 0.32,
            ease: 'back.out(1.6)',
          })
          // 6. Turn toward the visitor & wave hello with "Hi!" speech bubble
          .set(st, { phase: 'wave' })
          .to(st, {
            rootYaw: 0,
            headLookX: 0,
            headLookY: 0,
            headTiltZ: 0,
            duration: 0.36,
            ease: 'power2.out',
          })
          .to(
            st,
            {
              waveAmount: 1,
              duration: 0.22,
              onStart: () => setBubbleVisible(true),
            },
            '-=0.12'
          )
          .to(st, {
            waveAmount: 1,
            duration: 1.55,
          })
          .to(st, {
            waveAmount: 0,
            duration: 0.36,
            onStart: () => setBubbleVisible(false),
          })
          // 7. Blend seamlessly into idle
          .set(st, { phase: 'idle' });
      };

      // Trigger entrance once when About enters view (never interferes with scrolling)
      ScrollTrigger.create({
        trigger: el,
        start: 'top 74%',
        once: true,
        onEnter: buildEntranceTimeline,
      });

      // Smooth reversible text reveals (play down, reverse up)
      gsap.fromTo(
        '.about-heading-reveal',
        { y: 34, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          stagger: 0.12,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: '.about-content-col',
            start: 'top 80%',
            toggleActions: 'play none none reverse',
          },
        }
      );

      gsap.fromTo(
        '.about-detail-card',
        { y: 26, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.78,
          stagger: 0.12,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: '.about-cards-stack',
            start: 'top 84%',
            toggleActions: 'play none none reverse',
          },
        }
      );

      gsap.fromTo(
        '.about-statement-reveal',
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.75,
          ease: 'power2.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: '.about-statement-reveal',
            start: 'top 88%',
            toggleActions: 'play none none reverse',
          },
        }
      );
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative w-full overflow-x-clip py-28 sm:py-36"
      style={{
        background: `
          radial-gradient(ellipse 62% 56% at 24% 48%, rgba(255, 92, 36, 0.12), transparent 68%),
          radial-gradient(ellipse 48% 42% at 78% 66%, rgba(255, 118, 56, 0.06), transparent 72%),
          linear-gradient(180deg, #050506 0%, #0C0A09 22%, #0B0909 78%, #050506 100%)
        `,
      }}
    >
      {/* Subtle top-edge warm separator seam */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#FF6B2B]/30 to-transparent"
      />

      {/* Ambient Ember Universe (About) */}
      <EmberAtmosphere variant="about" />

      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8 md:pl-24 lg:pl-16">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* LEFT — Interactive 3D Robot Mascot */}
          <div
            ref={mascotWrapRef}
            className="about-mascot-col relative mx-auto h-[380px] w-full max-w-[440px] sm:h-[460px] lg:sticky lg:top-24 lg:col-span-5 lg:h-[540px] lg:max-w-none"
          >
            <Suspense
              fallback={
                <div className="flex h-full w-full items-center justify-center font-mono text-xs uppercase tracking-[0.2em] text-[#FF8A52]/70">
                  Waking Companion…
                </div>
              }
            >
              <RobotMascotScene
                entranceRef={entranceRef}
                bubbleVisible={bubbleVisible}
              />
            </Suspense>
          </div>

          {/* RIGHT — Editorial Heading, Intro, Details & Personal Statement */}
          <div className="about-content-col lg:col-span-7">
            <div className="about-heading-reveal mb-5 flex items-center gap-3 font-mono text-xs uppercase tracking-[0.22em] text-[#FF7A38]">
              <span className="text-white/40">01</span>
              <span className="h-px w-6 bg-white/20" aria-hidden="true" />
              <span>About</span>
            </div>

            <h2
              className="about-heading-reveal font-semibold uppercase leading-[0.94] tracking-[-0.02em] text-white"
              style={{
                fontFamily: 'var(--font-condensed)',
                fontSize: 'clamp(2.55rem, 5vw, 4.1rem)',
              }}
            >
              <span className="block">Engineering Intelligence.</span>
              <span className="mt-1 block bg-gradient-to-r from-[#FFF5EA] via-[#FFD2B5] to-[#FF6B2B] bg-clip-text text-transparent">
                Built Through Curiosity.
              </span>
            </h2>

            <p className="about-heading-reveal mt-6 max-w-2xl text-base leading-relaxed text-[#D4D0CC] sm:text-lg">
              I&apos;m Surenther S, a Computer Science and Business Systems student at
              Sri Sairam Engineering College, interested in software development,
              problem-solving and building practical technology solutions.
            </p>

            {/* Structured Education, Experience & Project Journey Cards */}
            <div className="about-cards-stack mt-9 space-y-3.5">
              {aboutCards.map(({ id, label, title, meta, icon: Icon, accent }) => (
                <div
                  key={id}
                  className="about-detail-card group relative overflow-hidden rounded-2xl border border-white/[0.09] bg-[#121010]/70 p-5 backdrop-blur-xl transition-all duration-300 hover:border-[#FF6B2B]/40 hover:bg-[#171312]/85 hover:shadow-[0_18px_46px_-22px_rgba(0,0,0,0.88),0_0_24px_rgba(255,94,36,0.12)]"
                >
                  <div className="flex items-start gap-4">
                    <div
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/[0.09] bg-white/[0.04] transition-transform duration-300 group-hover:scale-105"
                      style={{ color: accent }}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/45">
                        {label}
                      </p>
                      <h3 className="mt-1 font-display text-lg font-medium leading-snug text-white">
                        {title}
                      </h3>
                      <p className="mt-0.5 text-sm text-[#A8A29E]">{meta}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Concise Personal Statement */}
            <p className="about-statement-reveal mt-8 border-l-2 border-[#FF6B2B]/75 pl-4 text-sm leading-relaxed text-[#B8B0A8] sm:text-base">
              I focus on learning by building practical solutions and steadily growing
              as a software developer through real-world projects and collaborative
              engineering.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
