import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronDown, Snowflake, Thermometer, User, X } from 'lucide-react';
import { ExperienceVideoPlayer } from '../components/ExperienceVideoPlayer';
import { IceCrystalsCanvas } from '../components/IceCrystalsCanvas';
import { useLanguage } from '../context/LanguageContext';
import { useContent } from '../context/ContentContext';
import { MEDIA_ASSETS } from '../data/brandData';
import { ResilientImage } from '../components/ResilientImage';
import { NewsletterBar } from '../components/NewsletterBar';
import { Footer } from '../components/Footer';
import { MotionTitle } from '../components/MotionTitle';
import { RichText } from '../components/RichText';

gsap.registerPlugin(ScrollTrigger);

interface BrandStoryPageProps {
  onNavigate: (to: string) => void;
  onOpenBooking: (note?: string) => void;
  preloaderDone?: boolean;
}

const SIGNATURE_STROKES = [
  // Stylized flowing cursive/calligraphic "Halmaek" strokes for SVG mask reveal
  { d: 'M24 88 C28 45, 36 22, 42 22 C40 52, 34 86, 36 88', len: 135 },
  { d: 'M32 56 C48 52, 64 48, 72 22 C70 54, 66 84, 70 88', len: 140 },
  { d: 'M86 64 C96 46, 114 48, 116 66 C118 82, 92 92, 86 72 C84 58, 110 52, 122 86', len: 155 },
  { d: 'M140 22 C136 56, 134 78, 144 88', len: 80 },
  { d: 'M162 86 C164 60, 174 48, 184 58 C186 72, 184 82, 184 86 C190 56, 204 48, 212 62 C214 74, 212 84, 218 86', len: 150 },
  { d: 'M234 64 C244 46, 262 48, 264 66 C266 82, 240 92, 234 72 C232 58, 258 52, 270 86', len: 155 },
  { d: 'M284 68 C298 64, 306 52, 296 48 C284 46, 278 68, 286 82 C294 92, 310 86, 320 74', len: 120 },
  { d: 'M336 22 C334 54, 332 76, 332 88 M360 48 C348 58, 338 66, 334 68 C346 72, 356 80, 368 88', len: 145 },
];

export const BrandStoryPage: React.FC<BrandStoryPageProps> = ({
  onNavigate,
  onOpenBooking,
  preloaderDone = true,
}) => {
  const { language, t } = useLanguage();
  const { content } = useContent();
  const rootRef = useRef<HTMLDivElement>(null);
  const timelineContainerRef = useRef<HTMLDivElement>(null);
  const firstDotRef = useRef<HTMLSpanElement>(null);
  const lastDotRef = useRef<HTMLSpanElement>(null);

  const [svgDrawn, setSvgDrawn] = useState(false);
  const [iceActive, setIceActive] = useState(0);
  const [icePaused, setIcePaused] = useState(false);
  const [faqOpen, setFaqOpen] = useState<number | null>(0);
  const [patentLightboxOpen, setPatentLightboxOpen] = useState(false);
  const [pourShimmerPlayed, setPourShimmerPlayed] = useState(false);
  const [spineBounds, setSpineBounds] = useState<{ top: number; height: number } | null>(null);

  useEffect(() => {
    if (icePaused) return;
    const id = window.setInterval(() => setIceActive((p) => (p + 1) % 3), 2800);
    return () => window.clearInterval(id);
  }, [icePaused]);

  useEffect(() => {
    if (!patentLightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPatentLightboxOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [patentLightboxOpen]);

  // Measure timeline spine so it starts at the first dot center and ends cleanly at the 2026 dot center
  useLayoutEffect(() => {
    const updateSpine = () => {
      const container = timelineContainerRef.current;
      const firstDot = firstDotRef.current;
      const lastDot = lastDotRef.current;
      if (!container || !firstDot || !lastDot) return;
      const cRect = container.getBoundingClientRect();
      const fRect = firstDot.getBoundingClientRect();
      const lRect = lastDot.getBoundingClientRect();
      const top = fRect.top - cRect.top + fRect.height / 2;
      const bottom = lRect.top - cRect.top + lRect.height / 2;
      const height = Math.max(0, bottom - top);
      setSpineBounds((prev) =>
        prev && Math.abs(prev.top - top) < 0.5 && Math.abs(prev.height - height) < 0.5
          ? prev
          : { top, height }
      );
    };

    updateSpine();
    const container = timelineContainerRef.current;
    const ro = typeof ResizeObserver !== 'undefined' && container ? new ResizeObserver(updateSpine) : null;
    if (ro && container) ro.observe(container);
    window.addEventListener('resize', updateSpine);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', updateSpine);
    };
  }, [t.aboutPage.milestones.length, language]);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setSvgDrawn(true);
      return;
    }

    // Play cursive "Halmaek" drawing ~0.3s after Line 1 finishes revealing
    const timer = setTimeout(() => setSvgDrawn(true), preloaderDone ? 780 : 2150);

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.timeline-progress-line',
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: '.timeline-container',
            start: 'top 70%',
            end: 'bottom 75%',
            scrub: true,
          },
        }
      );

      document.querySelectorAll<HTMLElement>('.timeline-milestone-item').forEach((card, idx) => {
        const isHighlight = card.classList.contains('timeline-milestone-highlight');
        const rect = card.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.92) return;
        if (isHighlight) {
          gsap.fromTo(
            card,
            { scale: 0.96, opacity: 0, y: 20 },
            {
              scale: 1,
              opacity: 1,
              y: 0,
              duration: 0.72,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: card,
                start: 'top 90%',
                once: true,
              },
            }
          );
        } else {
          gsap.from(card, {
            y: 30,
            opacity: 0,
            duration: 0.65,
            delay: Math.min(idx * 0.06, 0.24),
            ease: 'power3.out',
            scrollTrigger: {
              trigger: card,
              start: 'top 92%',
              once: true,
            },
          });
        }
      });

      document.querySelectorAll<HTMLElement>('.count-up-num').forEach((el) => {
        const target = Number(el.dataset.target || '0');
        const suffix = el.dataset.suffix || '';
        const prefix = el.dataset.prefix || '';
        const noComma = el.dataset.nocomma === 'true';
        const obj = { val: 0 };
        gsap.to(obj, {
          val: target,
          duration: 1.4,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 85%',
            once: true,
          },
          onUpdate: () => {
            const rounded = Math.round(obj.val);
            const formatted =
              target >= 1000 && !noComma ? rounded.toLocaleString('en-US') : String(rounded);
            el.textContent = `${prefix}${formatted}${suffix}`;
          },
        });
      });

      // Red two-mug section entrance animations
      const mm = gsap.matchMedia();
      mm.add('(min-width: 1024px)', () => {
        gsap.from('.red-left-enter', {
          x: -40,
          opacity: 0,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.red-patent-section',
            start: 'top 78%',
            once: true,
          },
        });
        gsap.from('.red-right-enter', {
          x: 40,
          opacity: 0,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.red-patent-section',
            start: 'top 78%',
            once: true,
          },
        });
      });

      mm.add('(max-width: 1023px)', () => {
        gsap.from('.red-left-enter, .red-right-enter', {
          y: 26,
          opacity: 0,
          duration: 0.7,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.red-patent-section',
            start: 'top 82%',
            once: true,
          },
        });
      });

      gsap.from('.red-mug-enter', {
        y: 60,
        opacity: 0,
        duration: 0.85,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.red-patent-section',
          start: 'top 78%',
          once: true,
          onEnter: () => setPourShimmerPlayed(true),
        },
      });

      gsap.from('.red-icon-pop', {
        scale: 0.6,
        opacity: 0,
        duration: 0.55,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.red-icons-triangle',
          start: 'top 86%',
          once: true,
        },
      });

      gsap.from('.red-icon-label', {
        y: 12,
        opacity: 0,
        duration: 0.5,
        delay: 0.12,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.red-icons-triangle',
          start: 'top 86%',
          once: true,
        },
      });
    }, rootRef);

    return () => {
      clearTimeout(timer);
      ctx.revert();
    };
  }, [preloaderDone]);

  const renderMilestoneText = (text: string, isFinal: boolean) => {
    if (!isFinal) return <RichText text={text} />;
    const match = text.match(/(1[,.\s]?056)/);
    if (!match) return <RichText text={text} />;
    const token = match[1];
    const idx = text.indexOf(token);
    return (
      <>
        <RichText text={text.slice(0, idx)} />
        <span
          className="count-up-num font-display font-black text-white tabular-nums"
          data-target="1056"
          data-nocomma="true"
        >
          1056
        </span>
        <RichText text={text.slice(idx + token.length)} />
      </>
    );
  };


  const patentCertSrc = content.media.brandPatentImage || MEDIA_ASSETS.brandPatentImage;
  const patentCertAlt =
    content.mediaAlts.brandPatentImage ||
    t.aboutPage.icePatentTitle.replace(/\n/g, ' ');

  const iceIcons = t.aboutPage.iceIcons;

  const renderIceIconGraphic = (idx: number, active: boolean) => {
    if (idx === 0) {
      // 1) TEMPERATURE: thermometer + tiny 14px snowflake beside it; shivers on activation
      return (
        <span
          className={`inline-flex items-center justify-center relative ${
            active ? 'animate-ice-shiver' : ''
          }`}
        >
          <Thermometer className="w-[40px] h-[40px] lg:w-[48px] lg:h-[48px]" strokeWidth={1.6} />
          <Snowflake
            className="w-[14px] h-[14px] -ml-1.5 -mt-5 shrink-0"
            strokeWidth={1.7}
            aria-hidden="true"
          />
        </span>
      );
    }
    if (idx === 1) {
      // 2) TIME: thin-line clock whose minute hand rotates 1 full turn (1.2s) on activation
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-[40px] h-[40px] lg:w-[48px] lg:h-[48px]"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="9.5" />
          <line x1="12" y1="12" x2="15.5" y2="14" />
          <line
            x1="12"
            y1="12"
            x2="12"
            y2="6.5"
            className={active ? 'animate-clock-hand-spin' : ''}
            style={{ transformOrigin: '12px 12px' }}
          />
        </svg>
      );
    }
    // 3) GLASS: thin-line frosted beer mug with foam and twinkling ice/snow dots
    return (
      <svg
        viewBox="0 0 48 48"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="w-[40px] h-[40px] lg:w-[48px] lg:h-[48px]"
        aria-hidden="true"
      >
        <path d="M12 17h20v20a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4V17Z" />
        <path d="M32 21h4.5a3.5 3.5 0 0 1 3.5 3.5v7a3.5 3.5 0 0 1-3.5 3.5H32" />
        <path d="M11 17c-1.5-2.5 0-5.8 3-6.2 1.2-2.6 4.6-3.8 7.4-2.5 2-1.8 5.6-1.6 7.4.6 3.2.2 5.2 3.3 3.7 6.1" />
        <line x1="18" y1="22" x2="18" y2="35" />
        <line x1="25.5" y1="22" x2="25.5" y2="35" />
        <circle
          cx="15"
          cy="27"
          r="1.15"
          fill="currentColor"
          stroke="none"
          className={active ? 'animate-frost-twinkle-1' : 'opacity-85'}
        />
        <circle
          cx="29"
          cy="24.5"
          r="1.05"
          fill="currentColor"
          stroke="none"
          className={active ? 'animate-frost-twinkle-2' : 'opacity-85'}
        />
        <circle
          cx="22"
          cy="30.5"
          r="1.15"
          fill="currentColor"
          stroke="none"
          className={active ? 'animate-frost-twinkle-3' : 'opacity-85'}
        />
      </svg>
    );
  };

  const renderIceIconItem = (idx: number, layoutClass: string) => {
    const active = iceActive === idx;
    const item = iceIcons[idx] || { label: '', value: '', sub: '' };
    return (
      <div
        key={idx}
        className={`flex flex-col items-center text-center w-full max-w-[150px] ${layoutClass}`}
      >
        <div className="red-icon-pop">
          <button
            type="button"
            onMouseEnter={() => setIceActive(idx)}
            onFocus={() => setIceActive(idx)}
            onClick={() => setIceActive(idx)}
            aria-label={`${item.label}: ${item.value}`}
            aria-pressed={active}
            className={`relative w-[88px] h-[88px] min-[360px]:w-[92px] min-[360px]:h-[92px] md:w-[104px] md:h-[104px] lg:w-[130px] lg:h-[130px] rounded-full border-[1.5px] flex items-center justify-center transition-all duration-500 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white ${
              active
                ? 'bg-[#141414] border-[#141414] text-white scale-[1.06] shadow-[0_16px_36px_rgba(0,0,0,0.42)]'
                : 'bg-white/[0.08] border-white/65 text-white hover:bg-white/15'
            }`}
          >
            {active && (
              <span
                aria-hidden="true"
                className="animate-ice-pulse-ring pointer-events-none absolute inset-0 rounded-full border border-white"
              />
            )}
            {renderIceIconGraphic(idx, active)}
          </button>
        </div>

        <div className="red-icon-label mt-3 flex flex-col items-center text-center w-full">
          <span className="font-display font-extrabold text-[18px] min-[360px]:text-[20px] lg:text-[22px] leading-tight text-white">
            {item.value}
          </span>
          <span
            aria-hidden="true"
            className={`mt-1.5 h-[2px] w-[36px] rounded-full bg-white transition-opacity duration-300 ${
              active ? 'opacity-100' : 'opacity-0'
            }`}
          />
          <span className="mt-1.5 font-display font-bold text-[11px] min-[360px]:text-[12px] lg:text-[13px] uppercase tracking-[0.08em] text-white/90 leading-snug">
            {item.label}
          </span>
          <span className="mt-0.5 text-[11px] min-[360px]:text-[12px] text-white/85 leading-snug">
            {item.sub}
          </span>
        </div>
      </div>
    );
  };

  return (
    <div ref={rootRef} className="bg-[#0A0A0A] text-white pt-24">
      {/* 1. Hero Banner with SVG Handwriting Mask Reveal */}
      <section className="relative py-14 md:py-20 px-4 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(230,0,18,0.28)_0%,transparent_65%)]"
        />

        <div className="relative z-10 max-w-[1200px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-[11px] font-bold tracking-[0.22em] uppercase text-[#E60012]">
              {t.aboutPage.eyebrow}
            </p>

            {/* Line 1: CÂU CHUYỆN (uppercase white) */}
            <MotionTitle
              as="h1"
              immediate={preloaderDone}
              delayMs={120}
              className="font-black text-[clamp(2.2rem,4.5vw,3.8rem)] uppercase leading-[1.03] tracking-tight text-balance"
              lines={[{ segments: [{ text: t.aboutPage.headingWhite, className: 'text-white' }] }]}
            />

            {/* Line 2: SVG Mask Handwriting Reveal for "Halmaek" */}
            <div className="w-full max-w-[360px] pt-1">
              <svg
                viewBox="0 0 400 105"
                className="w-full h-auto overflow-visible"
                role="img"
                aria-label="Halmaek"
              >
                <defs>
                  <linearGradient id="halmaekScriptGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#FFFFFF" />
                    <stop offset="55%" stopColor="#E60012" />
                    <stop offset="100%" stopColor="#FF6B77" />
                  </linearGradient>
                  <mask id="halmaekDrawMask">
                    <rect width="400" height="105" fill="black" />
                    {SIGNATURE_STROKES.map((s, idx) => (
                      <path
                        key={idx}
                        d={s.d}
                        fill="none"
                        stroke="white"
                        strokeWidth="12"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        style={{
                          strokeDasharray: s.len,
                          strokeDashoffset: svgDrawn ? 0 : s.len,
                          transition: `stroke-dashoffset 0.72s cubic-bezier(0.22,1,0.36,1) ${idx * 0.14}s`,
                        }}
                      />
                    ))}
                  </mask>
                </defs>
                <rect
                  width="400"
                  height="105"
                  fill="url(#halmaekScriptGrad)"
                  mask="url(#halmaekDrawMask)"
                />
              </svg>
            </div>

            <p className="text-[14px] sm:text-[15.5px] text-[#CCCCCC] leading-relaxed max-w-[600px]">
              <RichText text={t.aboutPage.lead} />
            </p>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-[12px] overflow-hidden border border-white/15 shadow-2xl aspect-[4/3]">
              <ResilientImage
                src={content.media.brandHeroImage || MEDIA_ASSETS.heroBg}
                fallbackSrc={MEDIA_ASSETS.heroBg}
                alt={content.mediaAlts.brandHeroImage || 'Yeokjeon Halmaek 1982 Heritage'}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Count-Up Key Figures */}
      <section className="py-12 border-y border-white/10 bg-[#111111]">
        <div className="max-w-[1200px] mx-auto px-4 grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
          <div>
            <div
              className="count-up-num font-display font-black text-[clamp(2.2rem,4vw,3.4rem)] text-[#E60012] tabular-nums"
              data-target="1982"
              data-nocomma="true"
            >
              {t.aboutPage.stats.foundedYear}
            </div>
            <p className="text-[12px] text-[#B8B8B8] mt-1">{t.aboutPage.stats.foundedLabel}</p>
          </div>

          <div>
            <div
              className="count-up-num font-display font-black text-[clamp(2.2rem,4vw,3.4rem)] text-white tabular-nums"
              data-target="40"
              data-nocomma="true"
              data-suffix="+"
            >
              {t.aboutPage.stats.historyYears}
            </div>
            <p className="text-[12px] text-[#B8B8B8] mt-1">{t.aboutPage.stats.historyLabel}</p>
          </div>

          <div>
            <div
              className="count-up-num font-display font-black text-[clamp(2.2rem,4vw,3.4rem)] text-[#E60012] tabular-nums"
              data-target="1000"
              data-nocomma="true"
              data-suffix="+"
            >
              {t.aboutPage.stats.storesCount}
            </div>
            <p className="text-[12px] text-[#B8B8B8] mt-1">{t.aboutPage.stats.storesLabel}</p>
          </div>

          <div>
            <div
              className="count-up-num font-display font-black text-[clamp(2.2rem,4vw,3.4rem)] text-white tabular-nums"
              data-target="-2"
              data-nocomma="true"
              data-suffix="°C"
            >
              {t.aboutPage.stats.beerTemp}
            </div>
            <p className="text-[12px] text-[#B8B8B8] mt-1">{t.aboutPage.stats.beerTempLabel}</p>
          </div>
        </div>
      </section>

      {/* 3. Grandma's Warmth Philosophy Split */}
      <section className="py-16 md:py-22 px-4 bg-[#0A0A0A]">
        <div className="max-w-[1200px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6">
            <div className="rounded-[12px] overflow-hidden border border-white/10 aspect-[16/10] shadow-xl">
              <ResilientImage
                src={content.media.brandPhilosophyImage || MEDIA_ASSETS.pubInterior}
                fallbackSrc={MEDIA_ASSETS.pubInterior}
                alt={content.mediaAlts.brandPhilosophyImage || t.aboutPage.philosophyTitle}
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-6 space-y-4">
            <MotionTitle
              as="h2"
              className="font-black text-[clamp(1.6rem,3vw,2.4rem)] uppercase leading-tight text-white"
              lines={[{ segments: [{ text: t.aboutPage.philosophyTitle }] }]}
            />
            <p className="text-[14px] sm:text-[15px] text-[#CCCCCC] leading-relaxed">
              <RichText text={t.aboutPage.philosophyDesc} />
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <button
                type="button"
                data-magnetic
                onClick={() => onNavigate('/menu')}
                className="bg-[#E60012] hover:bg-[#B3000F] text-white font-display font-bold text-xs uppercase px-6 py-3 rounded-[5px] transition-colors cursor-pointer"
              >
                {t.hero.cta}
              </button>
              <button
                type="button"
                data-magnetic
                onClick={() => onOpenBooking()}
                className="border border-white/30 hover:border-white text-white font-display font-bold text-xs uppercase px-6 py-3 rounded-[5px] transition-colors cursor-pointer"
              >
                {t.nav.bookNow}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Scroll-Linked Timeline Layout */}
      <section className="py-16 md:py-24 px-4 bg-noise-black border-t border-white/10">
        <div className="max-w-[760px] mx-auto">
          <MotionTitle
            as="h2"
            className="text-center font-black text-[clamp(1.7rem,3.2vw,2.5rem)] uppercase tracking-tight text-white mb-14"
            lines={t.aboutPage.timelineTitle.split('\n').map((ln) => ({ segments: [{ text: ln }] }))}
          />

          <div
            ref={timelineContainerRef}
            className="timeline-container relative pl-8 sm:pl-12 space-y-12"
          >
            {/* Track + Progress line anchored strictly from dot #1 center to dot #last (2026) center */}
            <div
              aria-hidden="true"
              className="absolute left-[13px] sm:left-[17px] -translate-x-1/2 w-[2px] bg-white/15"
              style={
                spineBounds
                  ? { top: `${spineBounds.top}px`, height: `${spineBounds.height}px` }
                  : { top: '30px', bottom: '90px' }
              }
            >
              <div
                aria-hidden="true"
                className="timeline-progress-line origin-top w-full h-full bg-[#E60012]"
              />
            </div>

            {t.aboutPage.milestones.map((item, idx) => {
              const isFirst = idx === 0;
              const isFinalMilestone =
                item.year === '2026' || idx === t.aboutPage.milestones.length - 1;
              return (
                <div
                  key={`${item.year}-${idx}`}
                  className={`timeline-milestone-item relative ${
                    isFinalMilestone ? 'timeline-milestone-highlight' : ''
                  }`}
                >
                  {isFinalMilestone ? (
                    <span
                      ref={lastDotRef}
                      aria-hidden="true"
                      className="absolute -left-[19px] sm:-left-[31px] -translate-x-1/2 top-6 w-[22px] h-[22px] flex items-center justify-center z-10"
                    >
                      <span className="animate-ping absolute inline-flex h-[28px] w-[28px] rounded-full bg-[#FF2438]/65 opacity-80" />
                      <span className="relative inline-flex w-[22px] h-[22px] rounded-full bg-white border-[3.5px] border-[#E60012] shadow-[0_0_18px_rgba(255,36,56,0.95)]" />
                    </span>
                  ) : (
                    <span
                      ref={isFirst ? firstDotRef : undefined}
                      aria-hidden="true"
                      className="absolute -left-[19px] sm:-left-[31px] -translate-x-1/2 top-6 w-4 h-4 rounded-full bg-[#E60012] border-4 border-[#0A0A0A] z-10"
                    />
                  )}

                  {isFinalMilestone ? (
                    <div
                      className="animate-timeline-breathe relative overflow-hidden rounded-[10px] p-6 border border-white/35"
                      style={{
                        background:
                          'linear-gradient(135deg, #FF2438 0%, #E60012 55%, #C80010 100%)',
                        boxShadow:
                          '0 0 0 1px rgba(255,255,255,0.15), 0 18px 50px rgba(230,0,18,0.55), 0 0 60px rgba(255,36,56,0.35)',
                      }}
                    >
                      {/* Animated diagonal shine sweep */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 overflow-hidden"
                      >
                        <div className="animate-timeline-shine absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/30 to-transparent" />
                      </div>

                      <div className="relative z-10 font-display font-black text-2xl text-white tabular-nums">
                        {item.year}
                      </div>

                      <h3 className="relative z-10 font-display font-bold text-white text-lg mt-1">
                        {renderMilestoneText(item.title, true)}
                      </h3>
                      <p className="relative z-10 leading-relaxed mt-2 text-[13.5px] text-white/95">
                        {renderMilestoneText(item.desc, true)}
                      </p>
                    </div>
                  ) : (
                    <div className="rounded-[10px] shadow-lg bg-[#151515] border border-white/10 p-6">
                      <div className="font-display font-black text-2xl text-[#E60012] tabular-nums">
                        {item.year}
                      </div>
                      <h3 className="font-display font-bold text-white text-lg mt-1">
                        {item.title}
                      </h3>
                      <p className="leading-relaxed mt-2 text-[13.5px] text-[#B8B8B8]">
                        {renderMilestoneText(item.desc, false)}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. NEW SECTION: "BIA TUYẾT -2°C, BÙNG NỔ CẢM XÚC" STANDALONE TITLE BLOCK */}
      <section className="relative z-0 bg-[#0A0A0A] border-t border-white/10 pt-[56px] pb-[40px] md:pt-[80px] md:pb-[56px] px-4 overflow-hidden">
        {/* Faint ice-crystal particles on desktop only */}
        <div className="hidden md:block pointer-events-none opacity-35" aria-hidden="true">
          <IceCrystalsCanvas />
        </div>

        <div className="relative z-10 max-w-[1240px] mx-auto text-center">
          <motion.p
            initial={{ opacity: 0, y: -14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="inline-flex items-center justify-center gap-2 text-[#E60012] font-bold uppercase tracking-[0.2em] text-[12px] sm:text-[13px]"
          >
            <Snowflake className="w-[14px] h-[14px] shrink-0 animate-spin-slow" aria-hidden="true" />
            <span>{t.aboutPage.patentEyebrow}</span>
          </motion.p>

          <MotionTitle
            as="h2"
            className="mt-4 font-black text-[clamp(1.65rem,4.3vw,3.95rem)] lg:whitespace-nowrap uppercase leading-[1.06] tracking-[-0.02em] text-white"
            lines={[{ segments: [{ text: t.aboutPage.patentHeading, className: 'text-white' }] }]}
          />

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.65, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="mt-3.5 text-[#E60012] font-display font-bold uppercase tracking-[0.04em] text-[15px] sm:text-[20px] leading-snug"
          >
            {t.aboutPage.patentSub}
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.65, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="mt-4 text-[#B8B8B8] text-[15.5px] sm:text-[17px] lg:text-[18px] leading-[1.7] max-w-[980px] mx-auto text-balance"
          >
            <RichText text={t.aboutPage.patentDesc} />
          </motion.p>
        </div>
      </section>

      {/* 6. RED TWO-MUG & PATENT SECTION (New 3-column layout, same red look & HALMAEK watermark) */}
      <section className="red-patent-section relative z-10 bg-[#D90012] border-t border-white/10 overflow-x-clip">
        {/* Giant faint HALMAEK watermark contained inside its own overflow-hidden wrapper */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-0 overflow-hidden"
        >
          <span className="ice-watermark block absolute inset-x-0 bottom-[2%] text-center font-display font-black leading-[0.85] whitespace-nowrap text-white/[0.13] text-[clamp(5rem,23vw,21rem)] tracking-tight">
            HALMAEK
          </span>
        </div>

        <div className="relative z-10 max-w-[1200px] mx-auto px-6 lg:px-4 py-12 lg:py-8 lg:min-h-[600px] flex flex-col items-center gap-7 lg:grid lg:grid-cols-[30%_40%_30%] lg:gap-4 lg:items-center">
          {/* LEFT COLUMN (desktop 30%): Heading + 3 icons triangle + Caption */}
          <div className="contents lg:flex lg:flex-col lg:items-center lg:justify-between lg:h-full lg:py-8">
            <h3 className="red-left-enter order-1 lg:order-none text-center text-white font-display font-extrabold text-[23px] sm:text-[26px] lg:text-[28px] leading-[1.22] whitespace-pre-line">
              {t.aboutPage.iceLeftTitle}
            </h3>

            {/* 3 circle icons triangle: #3 (Glass) top-center, #1 (Temperature) bottom-left, #2 (Time) bottom-right; stacks 1-row on <360px */}
            <div
              onMouseEnter={() => setIcePaused(true)}
              onMouseLeave={() => setIcePaused(false)}
              onTouchStart={() => setIcePaused(true)}
              onTouchEnd={() => setIcePaused(false)}
              className="red-icons-triangle red-left-enter order-3 lg:order-none lg:my-4 w-full max-[359px]:-mx-2 grid grid-cols-3 gap-x-1.5 min-[360px]:grid-cols-2 min-[360px]:gap-x-3 lg:gap-x-4 min-[360px]:gap-y-5 lg:gap-y-6 min-[360px]:min-h-[380px] lg:min-h-[440px] items-start justify-items-center content-center"
            >
              {renderIceIconItem(2, 'order-3 min-[360px]:order-1 min-[360px]:col-span-2')}
              {renderIceIconItem(0, 'order-1 min-[360px]:order-2')}
              {renderIceIconItem(1, 'order-2 min-[360px]:order-3')}
            </div>

            <p className="red-left-enter order-4 lg:order-none text-center lg:text-left lg:self-start text-white text-[14px] leading-relaxed max-w-[290px]">
              {t.aboutPage.iceCaption}
            </p>
          </div>

          {/* CENTER COLUMN (desktop 40%): Big floating mug image (~120% height of section, unbroken) */}
          <div className="red-mug-enter order-2 lg:order-none relative flex items-center justify-center w-full">
            <div className="relative inline-flex items-center justify-center">
              <ResilientImage
                src={content.media.brandIceMug || MEDIA_ASSETS.brandIceMug}
                fallbackSrc={MEDIA_ASSETS.brandIceMug}
                alt={content.mediaAlts.brandIceMug || 'Bia Tuyết Halmaek -2°C'}
                loading="eager"
                className="animate-float-idle w-auto h-[380px] sm:h-[440px] lg:h-[700px] xl:h-[740px] lg:-mt-20 lg:-mb-10 max-w-full object-contain drop-shadow-[0_28px_32px_rgba(0,0,0,0.42)]"
              />
              {pourShimmerPlayed && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 overflow-hidden"
                >
                  <div className="animate-pour-shimmer mx-auto w-24 h-44 bg-gradient-to-b from-white/0 via-white/45 to-white/0 blur-md" />
                </div>
              )}
            </div>
          </div>

          {/* RIGHT COLUMN (desktop 30%): Patent heading + Tilted Certificate with peeking back sheet */}
          <div className="contents lg:flex lg:flex-col lg:items-center lg:justify-center lg:gap-7">
            <h3 className="red-right-enter order-5 lg:order-none text-center text-white font-display font-extrabold text-[22px] sm:text-[26px] lg:text-[28px] leading-[1.22] whitespace-pre-line">
              {t.aboutPage.icePatentTitle}
            </h3>

            <button
              type="button"
              data-cursor="view"
              onClick={() => setPatentLightboxOpen(true)}
              aria-label={patentCertAlt}
              className="red-right-enter order-6 lg:order-none group relative block w-full max-w-[240px] lg:max-w-[320px] mx-auto pt-1 pb-2 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-[4px]"
            >
              {/* Second grey sheet peeking out behind the patent certificate */}
              <span
                aria-hidden="true"
                className="absolute inset-0 translate-x-2 translate-y-1.5 rotate-[3deg] bg-[#D4D6DB] rounded-[2px] shadow-[0_12px_28px_rgba(0,0,0,0.28)] transition-transform duration-300 ease-out group-hover:rotate-[1deg] group-hover:translate-x-1"
              />
              {/* Main patent certificate sheet */}
              <span className="relative block bg-white p-1.5 sm:p-2 rounded-[2px] shadow-[0_22px_45px_rgba(0,0,0,0.42)] -rotate-4 transition-transform duration-300 ease-out group-hover:rotate-0 group-hover:scale-[1.04]">
                <ResilientImage
                  src={patentCertSrc}
                  fallbackSrc={MEDIA_ASSETS.brandPatentImage}
                  alt={patentCertAlt}
                  loading="eager"
                  className="w-full h-auto aspect-[3/4] object-cover block"
                />
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Lightbox modal for full-size patent certificate */}
      <AnimatePresence>
        {patentLightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={() => setPatentLightboxOpen(false)}
            className="fixed inset-0 z-[100] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-label={patentCertAlt}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-[560px] w-full bg-white p-2 sm:p-3 rounded-[6px] shadow-[0_30px_90px_rgba(0,0,0,0.75)]"
            >
              <button
                type="button"
                onClick={() => setPatentLightboxOpen(false)}
                aria-label={t.menuPage.dishCloseBtn}
                className="absolute -top-3.5 -right-3.5 w-9 h-9 rounded-full bg-[#E60012] hover:bg-[#B3000F] text-white flex items-center justify-center shadow-lg transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
              <ResilientImage
                src={patentCertSrc}
                fallbackSrc={MEDIA_ASSETS.brandPatentImage}
                alt={patentCertAlt}
                className="w-full max-h-[82vh] object-contain block"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 7. TRẢI NGHIỆM HALMAEK (video) */}
      <section className="bg-noise-black py-16 md:py-24 px-4">
        <div className="max-w-[1000px] mx-auto">
          <div className="text-center">
            <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#E60012]">
              {t.experience.eyebrow}
            </p>
            <MotionTitle
              as="h2"
              className="mt-2 font-black text-[clamp(2rem,4vw,3.15rem)] uppercase leading-[0.98] tracking-tight"
              lines={[
                { segments: [{ text: t.experience.headingDark, className: 'text-white' }] },
                { segments: [{ text: t.experience.headingWhite, emphasis: true }] },
              ]}
            />
          </div>
          <ExperienceVideoPlayer
            video={content.experienceVideo}
            placeholderLabel={t.experience.videoPlaceholder}
            language={language}
          />
        </div>
      </section>

      {/* 8. CÂU HỎI THƯỜNG GẶP (chat-style accordion) */}
      <section className="bg-[#D90012] py-16 md:py-24 px-4">
        <div className="max-w-[1000px] mx-auto">
          <MotionTitle
            as="h2"
            className="text-center font-black text-[clamp(2rem,4vw,3.2rem)] uppercase leading-[1.02] tracking-tight text-white mb-10"
            lines={[
              { segments: [{ text: t.aboutPage.faq.title1 }] },
              { segments: [{ text: t.aboutPage.faq.title2 }] },
            ]}
          />
          <div className="border-t border-black/25">
            {t.aboutPage.faq.items.map((item, idx) => {
              const open = faqOpen === idx;
              return (
                <div key={idx} className="border-b border-black/25 py-4">
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setFaqOpen(open ? null : idx)}
                    className="w-full flex items-center gap-3 text-left cursor-pointer"
                  >
                    <span className="shrink-0 w-10 h-10 rounded-full bg-[#141414] text-white flex items-center justify-center">
                      <User className="w-5 h-5" />
                    </span>
                    <span className="min-w-0 rounded-full bg-[#FFF3E6] text-[#141414] px-5 py-2.5 font-display font-bold text-[14px] sm:text-[15px] leading-snug">
                      {item.q}
                    </span>
                    <span className="ml-auto shrink-0 w-8 h-8 rounded-full bg-[#141414] text-white flex items-center justify-center">
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-300 ${open ? 'rotate-180' : ''}`}
                      />
                    </span>
                  </button>

                  <div
                    className={`grid transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      open ? 'grid-rows-[1fr] opacity-100 mt-4' : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="flex items-end justify-end gap-3">
                        <div className="max-w-[640px] rounded-[18px] bg-[#141414] text-white px-5 py-3.5">
                          <p className="text-[10.5px] font-bold tracking-[0.06em] uppercase text-white/85">
                            {t.aboutPage.faq.answerLabel}
                          </p>
                          <p className="mt-1 text-[14.5px] leading-relaxed">{item.a}</p>
                        </div>
                        <ResilientImage
                          src={content.media.logoFooter || MEDIA_ASSETS.logoFooter}
                          alt=""
                          className="hidden sm:block w-[64px] h-[64px] shrink-0 object-cover object-left rounded-full bg-[#FFF3E6]"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 9. THÀNH TỰU THƯƠNG HIỆU (certificates) */}
      <section className="bg-[#0A0A0A] py-16 md:py-22 px-4">
        <div className="max-w-[1000px] mx-auto text-center">
          <MotionTitle
            as="h2"
            className="font-black text-[clamp(1.65rem,3vw,2.4rem)] uppercase tracking-tight"
            lines={[
              {
                segments: [
                  { text: `${t.achievements.headingWhite} ` },
                  { text: t.achievements.headingRed, emphasis: true },
                ],
              },
            ]}
          />
          <p className="mt-2.5 text-[12.5px] sm:text-[13px] text-[#B8B8B8] max-w-[520px] mx-auto leading-relaxed">
            {t.achievements.description}
          </p>
          <div className="mt-10 flex md:grid md:grid-cols-4 gap-5 overflow-x-auto md:overflow-visible snap-x snap-mandatory pb-3 md:pb-0">
            {content.awards.map((award) => {
              const titleText = award.title?.[language] || award.label;
              return (
                <a
                  key={award.id}
                  href={award.image || undefined}
                  target="_blank"
                  rel="noreferrer"
                  data-cursor="view"
                  className="group snap-center shrink-0 w-[220px] md:w-auto aspect-[3/4] rounded-[8px] overflow-hidden bg-white shadow-[0_14px_34px_rgba(0,0,0,0.45)] hover:-translate-y-1.5 transition-transform duration-300"
                >
                  {award.image ? (
                    <ResilientImage
                      src={award.image}
                      alt={titleText}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-[#1B1B1B] text-white font-display font-black text-xl">
                      {award.year}
                    </div>
                  )}
                </a>
              );
            })}
          </div>
        </div>
      </section>

      {/* 10 & 11. Newsletter + Footer */}
      <NewsletterBar />
      <Footer onNavigate={onNavigate} onOpenBooking={() => onOpenBooking()} />
    </div>
  );
};
