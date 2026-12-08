import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLanguage } from '../context/LanguageContext';
import { useContent } from '../context/ContentContext';
import { MEDIA_ASSETS } from '../data/brandData';
import { ResilientImage } from '../components/ResilientImage';
import { CtaBanner } from '../components/CtaBanner';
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
  // Flourish underline stroke
  { d: 'M20 104 C120 96, 260 98, 378 94', len: 365 },
];

export const BrandStoryPage: React.FC<BrandStoryPageProps> = ({
  onNavigate,
  onOpenBooking,
  preloaderDone = true,
}) => {
  const { t } = useLanguage();
  const { content } = useContent();
  const rootRef = useRef<HTMLDivElement>(null);
  const [svgDrawn, setSvgDrawn] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setSvgDrawn(true);
      return;
    }

    const timer = setTimeout(() => setSvgDrawn(true), preloaderDone ? 180 : 1600);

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

      gsap.from('.timeline-milestone-item', {
        y: 35,
        opacity: 0,
        duration: 0.7,
        stagger: 0.14,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.timeline-container',
          start: 'top 75%',
          once: true,
        },
      });

      document.querySelectorAll<HTMLElement>('.count-up-num').forEach((el) => {
        const target = Number(el.dataset.target || '0');
        const suffix = el.dataset.suffix || '';
        const prefix = el.dataset.prefix || '';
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
            const formatted = target >= 1000 ? rounded.toLocaleString('en-US') : String(rounded);
            el.textContent = `${prefix}${formatted}${suffix}`;
          },
        });
      });
    }, rootRef);

    return () => {
      clearTimeout(timer);
      ctx.revert();
    };
  }, [preloaderDone]);

  return (
    <div ref={rootRef} className="bg-[#0A0A0A] text-white pt-24">
      {/* Hero Banner with SVG Handwriting Mask Reveal */}
      <section className="relative py-14 md:py-20 px-4 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(230,0,18,0.28)_0%,transparent_65%)]"
        />

        <div className="relative z-10 max-w-[1200px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <p className="text-[11px] font-bold tracking-[0.22em] uppercase text-[#E60012]">
              {t.aboutPage.eyebrow}
            </p>

            {/* SVG Mask Handwriting Reveal */}
            <div className="w-full max-w-[340px]">
              <svg
                viewBox="0 0 400 120"
                className="w-full h-auto overflow-visible"
                role="img"
                aria-label="Halmaek Signature Script"
              >
                <defs>
                  <linearGradient id="halmaekScriptGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#FFFFFF" />
                    <stop offset="55%" stopColor="#E60012" />
                    <stop offset="100%" stopColor="#FF6B77" />
                  </linearGradient>
                  <mask id="halmaekDrawMask">
                    <rect width="400" height="120" fill="black" />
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
                          transition: `stroke-dashoffset 0.75s cubic-bezier(0.22,1,0.36,1) ${idx * 0.15}s`,
                        }}
                      />
                    ))}
                  </mask>
                </defs>
                <rect
                  width="400"
                  height="120"
                  fill="url(#halmaekScriptGrad)"
                  mask="url(#halmaekDrawMask)"
                />
              </svg>
            </div>

            <MotionTitle
              as="h1"
              immediate={preloaderDone}
              delayMs={150}
              className="font-black text-[clamp(2.2rem,4.5vw,3.8rem)] uppercase leading-[1.03] tracking-tight text-balance"
              lines={[
                { segments: [{ text: t.aboutPage.headingWhite, className: 'text-white' }] },
                {
                  segments: [
                    { text: t.aboutPage.headingRed, emphasis: true, handUnderline: true },
                  ],
                },
              ]}
            />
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

      {/* Count-Up Key Figures */}
      <section className="py-12 border-y border-white/10 bg-[#111111]">
        <div className="max-w-[1200px] mx-auto px-4 grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
          <div>
            <div
              className="count-up-num font-display font-black text-[clamp(2.2rem,4vw,3.4rem)] text-[#E60012] tabular-nums"
              data-target="1982"
            >
              {t.aboutPage.stats.foundedYear}
            </div>
            <p className="text-[12px] text-[#B8B8B8] mt-1">{t.aboutPage.stats.foundedLabel}</p>
          </div>

          <div>
            <div
              className="count-up-num font-display font-black text-[clamp(2.2rem,4vw,3.4rem)] text-white tabular-nums"
              data-target="40"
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
              data-suffix="°C"
            >
              {t.aboutPage.stats.beerTemp}
            </div>
            <p className="text-[12px] text-[#B8B8B8] mt-1">{t.aboutPage.stats.beerTempLabel}</p>
          </div>
        </div>
      </section>

      {/* Grandma's Warmth Philosophy Split */}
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

      {/* Scroll-Linked Timeline Layout */}
      <section className="py-16 md:py-24 px-4 bg-noise-black border-t border-white/10">
        <div className="max-w-[900px] mx-auto">
          <MotionTitle
            as="h2"
            className="text-center font-black text-[clamp(1.7rem,3.2vw,2.5rem)] uppercase tracking-tight text-white mb-14"
            lines={[{ segments: [{ text: t.aboutPage.timelineTitle }] }]}
          />

          <div className="timeline-container relative pl-8 sm:pl-12 space-y-12">
            <div
              aria-hidden="true"
              className="absolute left-3 sm:left-4 top-2 bottom-2 w-[2px] bg-white/15"
            />
            <div
              aria-hidden="true"
              className="timeline-progress-line origin-top absolute left-3 sm:left-4 top-2 bottom-2 w-[2px] bg-[#E60012]"
            />

            {t.aboutPage.milestones.map((item, idx) => (
              <div
                key={`${item.year}-${idx}`}
                className="timeline-milestone-item relative bg-[#151515] border border-white/10 rounded-[10px] p-6 shadow-lg"
              >
                <span
                  aria-hidden="true"
                  className="absolute -left-[27px] sm:-left-[39px] top-6 w-4 h-4 rounded-full bg-[#E60012] border-4 border-[#0A0A0A]"
                />
                <div className="font-display font-black text-2xl text-[#E60012] tabular-nums">
                  {item.year}
                </div>
                <h3 className="font-display font-bold text-lg text-white mt-1">{item.title}</h3>
                <p className="text-[13.5px] text-[#B8B8B8] leading-relaxed mt-2">
                  <RichText text={item.desc} />
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CtaBanner onNavigate={onNavigate} onOpenBooking={() => onOpenBooking()} />
      <NewsletterBar />
      <Footer onNavigate={onNavigate} onOpenBooking={() => onOpenBooking()} />
    </div>
  );
};
