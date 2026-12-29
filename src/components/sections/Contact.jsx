import { useEffect, useRef, useState } from 'react';
import emailjs from '@emailjs/browser';
import {
  Mail,
  Phone,
  Github,
  Linkedin,
  Send,
  GraduationCap,
  CheckCircle2,
  ArrowUpRight,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import GlassPanel from '../ui/GlassPanel';
import MagneticButton from '../ui/MagneticButton';
import ContactOrb from '../three/ContactOrb';
import EmberAtmosphere from '../ui/EmberAtmosphere';
import { portfolioData } from '../../data/portfolioData';
import { gsap, prefersReducedMotion } from '../../lib/gsapConfig';

export default function Contact() {
  const sectionRef = useRef(null);
  const submittingRef = useRef(false);
  const [formState, setFormState] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
    website: '', // honeypot anti-spam field
  });
  const [status, setStatus] = useState({ type: 'idle', message: '' });

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || prefersReducedMotion()) return undefined;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          id: 'contact-entrance',
          trigger: el,
          start: 'top 82%',
          toggleActions: 'play none none reverse',
        },
      });

      // 1. Section intro: label -> heading (progressive gradient) -> line -> description
      tl.fromTo(
        '.contact-eyebrow',
        { y: 14, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.48, ease: 'power2.out', clearProps: 'transform' },
        0
      )
        .fromTo(
          '.contact-heading-line',
          { y: 22, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.62, stagger: 0.08, ease: 'power3.out', clearProps: 'transform' },
          0.08
        )
        .fromTo(
          '.contact-heading-gradient',
          { filter: 'brightness(0.45) saturate(0.25)' },
          { filter: 'brightness(1) saturate(1)', duration: 0.72, ease: 'power2.out' },
          0.2
        )
        .fromTo(
          '.contact-draw-line',
          { scaleX: 0 },
          { scaleX: 1, duration: 0.7, ease: 'power3.out', transformOrigin: 'left center' },
          0.26
        )
        .fromTo(
          '.contact-desc',
          { y: 14, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.52, ease: 'power2.out', clearProps: 'transform' },
          0.28
        )
        // 2. Left column: Status -> Email -> Phone
        .fromTo(
          '.contact-left-card',
          { y: 20, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.54, stagger: 0.1, ease: 'power3.out', clearProps: 'transform' },
          0.28
        )
        // 3. Right column: Form panel -> sequential fields -> Send button last -> social cards
        .fromTo(
          '.contact-form-panel',
          { y: 22, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.58, ease: 'power3.out', clearProps: 'transform' },
          0.22
        )
        .fromTo(
          '.contact-field',
          { y: 14, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.44, stagger: 0.08, ease: 'power2.out', clearProps: 'transform' },
          0.38
        )
        .fromTo(
          '.contact-submit-btn',
          { y: 12, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.46, ease: 'power2.out', clearProps: 'transform' },
          0.62
        )
        .fromTo(
          '.contact-social-card',
          { y: 16, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.5, stagger: 0.09, ease: 'power3.out', clearProps: 'transform' },
          0.66
        );
    }, el);

    return () => ctx.revert();
  }, []);

  const { email, phone, phoneHref, linkedin, github, formEndpoint } =
    portfolioData.contact;

  const directItems = [
    {
      label: 'Email',
      value: email || 'Editable placeholder — add your email',
      href: email ? `mailto:${email}` : '',
      external: false,
      icon: Mail,
    },
    {
      label: 'Phone',
      value: phone || 'Editable placeholder — add your phone',
      href: phoneHref || (phone ? `tel:${phone.replace(/\s+/g, '')}` : ''),
      external: false,
      icon: Phone,
    },
  ];

  const onlineItems = [
    {
      label: 'LinkedIn',
      value: linkedin ? 'linkedin.com/in/surenther-s' : 'Editable placeholder — add LinkedIn URL',
      href: linkedin,
      external: true,
      icon: Linkedin,
    },
    {
      label: 'GitHub',
      value: github ? 'github.com/surenther-10' : 'Editable placeholder — add GitHub URL',
      href: github,
      external: true,
      icon: Github,
    },
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormState((prev) => ({ ...prev, [name]: value }));
    if (status.type !== 'idle') {
      setStatus({ type: 'idle', message: '' });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Prevent accidental duplicate submissions
    if (submittingRef.current || status.type === 'submitting') return;

    // Honeypot check: bots filling the hidden field are silently ignored
    if (formState.website.trim()) {
      setFormState({ name: '', email: '', subject: '', message: '', website: '' });
      setStatus({
        type: 'success',
        message: 'Thank you! Your message has been sent.',
      });
      return;
    }

    const name = formState.name.trim();
    const senderEmail = formState.email.trim();
    const subject = formState.subject.trim();
    const message = formState.message.trim();

    if (!name || !senderEmail || !subject || !message) {
      setStatus({
        type: 'error',
        message: 'Please fill in your name, email, subject, and message.',
      });
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(senderEmail)) {
      setStatus({
        type: 'error',
        message: 'Please enter a valid email address.',
      });
      return;
    }

    const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID?.trim();
    const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID?.trim();
    const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY?.trim();

    if (!serviceId || !templateId || !publicKey) {
      setStatus({
        type: 'error',
        message:
          'Email service is not fully configured yet. Please add VITE_EMAILJS_TEMPLATE_ID and VITE_EMAILJS_PUBLIC_KEY to your .env file and restart the dev server.',
      });
      return;
    }

    submittingRef.current = true;
    setStatus({ type: 'submitting', message: 'Sending your message...' });

    try {
      await emailjs.send(
        serviceId,
        templateId,
        {
          from_name: name,
          from_email: senderEmail,
          subject,
          message,
        },
        { publicKey }
      );

      setFormState({ name: '', email: '', subject: '', message: '', website: '' });
      setStatus({
        type: 'success',
        message: 'Thank you for reaching out! Your message has been sent and I will get back to you soon.',
      });
    } catch (err) {
      console.error('[Contact] EmailJS send failed:', err);
      setStatus({
        type: 'error',
        message:
          'Unable to send your message right now. Please check your connection and try again, or email me directly.',
      });
    } finally {
      submittingRef.current = false;
    }
  };

  return (
    <section
      id="contact"
      ref={sectionRef}
      className="relative w-full overflow-hidden py-24 sm:py-32"
    >
      <div
        aria-hidden="true"
        className="mx-auto mb-20 h-px max-w-6xl bg-gradient-to-r from-transparent via-white/10 to-transparent sm:mb-24"
      />

      {/* Ambient Ember Universe (Contact) */}
      <EmberAtmosphere variant="contact" />

      {/* Subtle ambient Three.js wireframe orb */}
      <div className="pointer-events-none absolute inset-0 z-0 opacity-75">
        <ContactOrb />
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8 md:pl-24 lg:pl-16">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Heading, Intro, Status Card, Email & Phone */}
          <div className="lg:col-span-5">
            <div>
              <div className="contact-eyebrow mb-4 flex items-center gap-3 font-mono text-xs uppercase tracking-[0.22em] text-[#E066FF]">
                <span className="text-white/40">06</span>
                <span className="h-px w-6 bg-white/20" aria-hidden="true" />
                <span>{portfolioData.contact.eyebrow}</span>
              </div>
              <h2
                className="font-semibold uppercase leading-[0.88] tracking-[-0.02em] text-white"
                style={{
                  fontFamily: 'var(--font-condensed)',
                  fontSize: 'clamp(3.3rem, 6.4vw, 5.2rem)',
                }}
              >
                <span className="contact-heading-line block">Let&apos;s</span>
                <span className="contact-heading-line contact-heading-gradient text-gradient-accent block">Connect.</span>
              </h2>
              <div
                aria-hidden="true"
                className="contact-draw-line mt-5 h-[2px] w-28 bg-gradient-to-r from-[#8F00FF] to-transparent"
              />
              <p className="contact-desc mt-4 max-w-md text-base leading-relaxed text-[#A8A098]">
                {portfolioData.contact.description}
              </p>
            </div>

            <GlassPanel className="contact-left-card mt-8 border-white/[0.09] bg-[#100E0D]/80 p-5 transition-colors duration-300 hover:border-[#8F00FF]/35">
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#8F00FF]/25 bg-[#8F00FF]/[0.08] text-[#FF00F5]">
                  <GraduationCap className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/45">
                    Status
                  </p>
                  <p className="mt-1 text-sm font-medium text-white">
                    {portfolioData.profile.availabilityLabel}
                  </p>
                  <p className="mt-0.5 text-xs text-[#A8A098]">
                    {portfolioData.profile.college}
                  </p>
                </div>
              </div>
            </GlassPanel>

            <div className="mt-4 space-y-3">
              {directItems.map(({ label, value, href, external, icon: Icon }) => {
                const content = (
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex min-w-0 items-center gap-3.5">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-[#F04CFF] transition group-hover:border-[#8F00FF]/45 group-hover:bg-[#8F00FF]/12 group-hover:text-[#E599FF]">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/45">
                          {label}
                        </p>
                        <p
                          className={`truncate text-sm ${
                            href ? 'font-medium text-white' : 'text-[#6B7280]'
                          }`}
                        >
                          {value}
                        </p>
                      </div>
                    </div>
                    {href && (
                      <ArrowUpRight className="h-4 w-4 shrink-0 text-white/45 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#E599FF]" />
                    )}
                  </div>
                );

                return href ? (
                  <a
                    key={label}
                    href={href}
                    target={external ? '_blank' : undefined}
                    rel={external ? 'noopener noreferrer' : undefined}
                    className="contact-left-card group block rounded-2xl border border-white/[0.09] bg-[#100E0D]/80 p-4 backdrop-blur-xl transition-all duration-300 hover:border-[#8F00FF]/45 hover:bg-[#161210]/90 hover:shadow-[0_14px_34px_-18px_rgba(0,0,0,0.85),0_0_20px_rgba(143, 0, 255, 0.12)]"
                  >
                    {content}
                  </a>
                ) : (
                  <div
                    key={label}
                    className="contact-left-card rounded-2xl border border-white/[0.08] bg-[#100E0D]/70 p-4 opacity-80"
                  >
                    {content}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Send a Message Form + Compact Find Me Online Cards */}
          <div className="flex flex-col gap-5 lg:col-span-7">
            <GlassPanel className="contact-form-panel border-white/[0.09] bg-[#100E0D]/82 p-6 sm:p-8 lg:p-9">
              <div className="mb-6">
                <h3 className="font-display text-xl font-semibold text-white">
                  Send a Message
                </h3>
                <p className="mt-1 text-sm text-[#A8A098]">
                  Share a note about an opportunity, project, or collaboration.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                {/* Hidden honeypot field to discourage spam bots */}
                <div aria-hidden="true" className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden">
                  <label htmlFor="contact-website">Website</label>
                  <input
                    id="contact-website"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={formState.website}
                    onChange={handleChange}
                  />
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div className="contact-field">
                    <label
                      htmlFor="contact-name"
                      className="mb-2 block font-mono text-[11px] uppercase tracking-[0.18em] text-[#D8D3CE]"
                    >
                      Name
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      value={formState.name}
                      onChange={handleChange}
                      placeholder="Your name"
                      className="w-full rounded-xl border border-white/[0.1] bg-[#080707]/85 px-4 py-3 text-sm text-white placeholder-[#A8A19A] transition focus:border-[#8F00FF]/60 focus:outline-none focus:ring-2 focus:ring-[#8F00FF]/20"
                    />
                  </div>
                  <div className="contact-field">
                    <label
                      htmlFor="contact-email"
                      className="mb-2 block font-mono text-[11px] uppercase tracking-[0.18em] text-[#D8D3CE]"
                    >
                      Email
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      value={formState.email}
                      onChange={handleChange}
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-white/[0.1] bg-[#080707]/85 px-4 py-3 text-sm text-white placeholder-[#A8A19A] transition focus:border-[#8F00FF]/60 focus:outline-none focus:ring-2 focus:ring-[#8F00FF]/20"
                    />
                  </div>
                </div>

                <div className="contact-field">
                  <label
                    htmlFor="contact-subject"
                    className="mb-2 block font-mono text-[11px] uppercase tracking-[0.18em] text-[#D8D3CE]"
                  >
                    Subject
                  </label>
                  <input
                    id="contact-subject"
                    name="subject"
                    type="text"
                    required
                    value={formState.subject}
                    onChange={handleChange}
                    placeholder="What is this regarding?"
                    className="w-full rounded-xl border border-white/[0.1] bg-[#080707]/85 px-4 py-3 text-sm text-white placeholder-[#A8A19A] transition focus:border-[#8F00FF]/60 focus:outline-none focus:ring-2 focus:ring-[#8F00FF]/20"
                  />
                </div>

                <div className="contact-field">
                  <label
                    htmlFor="contact-message"
                    className="mb-2 block font-mono text-[11px] uppercase tracking-[0.18em] text-[#D8D3CE]"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={5}
                    value={formState.message}
                    onChange={handleChange}
                    placeholder="Write your message here..."
                    className="w-full resize-none rounded-xl border border-white/[0.1] bg-[#080707]/85 px-4 py-3 text-sm text-white placeholder-[#A8A19A] transition focus:border-[#8F00FF]/60 focus:outline-none focus:ring-2 focus:ring-[#8F00FF]/20"
                  />
                </div>

                {status.type !== 'idle' && (
                  <div
                    role="status"
                    className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm ${
                      status.type === 'success'
                        ? 'border-emerald-400/25 bg-emerald-400/[0.06] text-emerald-200'
                        : status.type === 'error'
                        ? 'border-rose-400/25 bg-rose-400/[0.06] text-rose-200'
                        : 'border-[#8F00FF]/30 bg-[#8F00FF]/[0.08] text-[#FFE8D6]'
                    }`}
                  >
                    {status.type === 'success' && (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                    )}
                    {status.type === 'error' && (
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    )}
                    {status.type === 'submitting' && (
                      <Loader2 className="mt-0.5 h-4 w-4 shrink-0 animate-spin" />
                    )}
                    <span>{status.message}</span>
                  </div>
                )}

                <div className="contact-submit-btn">
                  <MagneticButton>
                    <button
                      type="submit"
                      disabled={status.type === 'submitting'}
                      className="group inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-[#8F00FF] px-6 py-3.5 text-sm font-medium text-white shadow-[0_0_26px_rgba(143, 0, 255, 0.28)] transition-all duration-300 hover:bg-[#A52AFF] hover:shadow-[0_0_36px_rgba(143, 0, 255, 0.42)] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                    >
                      <span>
                        {status.type === 'submitting' ? 'Sending...' : 'Send Message'}
                      </span>
                      {status.type === 'submitting' ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Send className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      )}
                    </button>
                  </MagneticButton>
                </div>
              </form>
            </GlassPanel>

            {/* Compact Social Links directly below the form */}
            <div>
              <p className="contact-social-card mb-3 font-mono text-[10px] uppercase tracking-[0.22em] text-[#F04CFF]/90">
                FIND ME ONLINE
              </p>
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                {onlineItems.map(({ label, value, href, external, icon: Icon }) => {
                  const cardInner = (
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/[0.09] bg-white/[0.04] text-[#F04CFF] transition-all duration-300 group-hover:border-[#8F00FF]/50 group-hover:bg-[#8F00FF]/14 group-hover:text-[#E599FF]">
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-white">{label}</p>
                          <p className="truncate text-[11px] text-[#A8A098]">{value}</p>
                        </div>
                      </div>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-white/40 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#E599FF]" />
                    </div>
                  );

                  return href ? (
                    <a
                      key={label}
                      href={href}
                      target={external ? '_blank' : undefined}
                      rel={external ? 'noopener noreferrer' : undefined}
                      className="contact-social-card group block rounded-2xl border border-white/[0.09] bg-[#100E0D]/80 px-4 py-3.5 backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:border-[#8F00FF]/45 hover:bg-[#161210]/92 hover:shadow-[0_14px_34px_-18px_rgba(0,0,0,0.88),0_0_22px_rgba(143, 0, 255, 0.14)]"
                    >
                      {cardInner}
                    </a>
                  ) : (
                    <div
                      key={label}
                      className="contact-social-card rounded-2xl border border-white/[0.08] bg-[#100E0D]/70 px-4 py-3.5 opacity-80"
                    >
                      {cardInner}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
