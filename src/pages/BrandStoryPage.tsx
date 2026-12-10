import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Snowflake } from 'lucide-react';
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
];

export const BrandStoryPage: React.FC<BrandStoryPageProps> = ({
  onNavigate,
  onOpenBooking,
  preloaderDone = true,
}) => {
  const { language, t } = useLanguage();
  const { content } = useContent();
  const rootRef = useRef<HTMLDivElement>(null);
  const [svgDrawn, setSvgDrawn] = useState(false);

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
        const rect = card.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.92) return;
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

      // Patent 4 cards staggered clip-path reveal (moved from MenuPage)
      gsap.from('.patent-reveal-card', {
        clipPath: 'inset(100% 0% 0% 0%)',
        scale: 1.15,
        duration: 0.9,
        stagger: 0.12,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.patent-cards-row',
          start: 'top 82%',
          once: true,
        },
      });
    }, rootRef);

    return () => {
      clearTimeout(timer);
      ctx.revert();
    };
  }, [preloaderDone]);

  const patentFeatures =
    content.brandConfig?.patentFeatures || content.menuConfig?.patentFeatures || [];

  const renderMilestoneDesc = (text: string, isFinal: boolean) => {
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

  return (
    <div ref={rootRef} className="bg-[#0A0A0A] text-white pt-24">
      {/* Hero Banner with SVG Handwriting Mask Reveal */}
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

            {t.aboutPage.milestones.map((item, idx) => {
              const isFinalMilestone =
                item.year === '2026' || idx === t.aboutPage.milestones.length - 1;
              return (
                <div
                  key={`${item.year}-${idx}`}
                  className={`timeline-milestone-item relative rounded-[10px] shadow-lg ${
                    isFinalMilestone
                      ? 'bg-gradient-to-br from-[#1C0A0D] to-[#141414] border border-[#E60012]/65 p-7 shadow-[0_18px_46px_rgba(230,0,18,0.18)]'
                      : 'bg-[#151515] border border-white/10 p-6'
                  }`}
                >
                  {isFinalMilestone ? (
                    <span
                      aria-hidden="true"
                      className="absolute -left-[29px] sm:-left-[41px] top-7 w-5 h-5 flex items-center justify-center"
                    >
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#E60012]/60 opacity-75" />
                      <span className="relative inline-flex w-4 h-4 rounded-full bg-[#E60012] border-2 border-white shadow-[0_0_14px_rgba(230,0,18,0.85)]" />
                    </span>
                  ) : (
                    <span
                      aria-hidden="true"
                      className="absolute -left-[27px] sm:-left-[39px] top-6 w-4 h-4 rounded-full bg-[#E60012] border-4 border-[#0A0A0A]"
                    />
                  )}

                  {isFinalMilestone ? (
                    <div className="inline-flex items-center px-3.5 py-1 rounded-full bg-[#E60012] text-white font-display font-black text-xl sm:text-2xl tabular-nums shadow-[0_6px_18px_rgba(230,0,18,0.45)]">
                      {item.year}
                    </div>
                  ) : (
                    <div className="font-display font-black text-2xl text-[#E60012] tabular-nums">
                      {item.year}
                    </div>
                  )}

                  <h3
                    className={`font-display font-bold text-white ${
                      isFinalMilestone ? 'text-xl sm:text-[22px] mt-2.5' : 'text-lg mt-1'
                    }`}
                  >
                    {item.title}
                  </h3>
                  <p
                    className={`leading-relaxed mt-2 ${
                      isFinalMilestone
                        ? 'text-[14.5px] sm:text-[15.5px] text-white/90'
                        : 'text-[13.5px] text-[#B8B8B8]'
                    }`}
                  >
                    {renderMilestoneDesc(item.desc, isFinalMilestone)}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* BIA TUYẾT – KHÁC BIỆT TỪ TỪNG GIỌT (Moved from MenuPage per C3) */}
      <section className="py-16 md:py-24 bg-[#0A0A0A] border-t border-white/10 overflow-hidden">
        <div className="max-w-[1200px] mx-auto px-4">
          <div className="text-center mb-10">
            <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#E60012] inline-flex items-center gap-1.5">
              <Snowflake className="w-3.5 h-3.5" />
              <span>{t.aboutPage.patentEyebrow}</span>
            </p>
            <MotionTitle
              as="h2"
              className="mt-2 font-black text-[clamp(1.75rem,3.4vw,2.75rem)] uppercase tracking-tight text-white"
              lines={[{ segments: [{ text: t.aboutPage.patentHeading }] }]}
            />
            <p className="mt-1 text-[13px] font-bold uppercase tracking-wider text-[#E60012]">
              {t.aboutPage.patentSub}
            </p>
            <p className="mt-3 text-[13px] sm:text-[14px] text-[#B8B8B8] max-w-[620px] mx-auto leading-relaxed">
              <RichText text={t.aboutPage.patentDesc} />
            </p>
          </div>

          <div className="patent-cards-row flex md:grid md:grid-cols-4 gap-4 overflow-x-auto md:overflow-visible snap-x snap-mandatory pb-2">
            {patentFeatures.map((card) => (
              <div
                key={card.id}
                className="patent-reveal-card snap-center shrink-0 w-[260px] md:w-auto relative h-[220px] rounded-[10px] overflow-hidden border border-white/10 bg-[#141414]"
              >
                <ResilientImage
                  src={card.image}
                  fallbackSrc={MEDIA_ASSETS.signatureMugs}
                  alt={card.title[language]}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4">
                  <span className="text-[10px] font-bold text-[#E60012] tracking-widest">
                    {card.code}. {card.kr}
                  </span>
                  <p className="font-display font-black text-[13px] text-white uppercase mt-0.5">
                    {card.title[language]}
                  </p>
                </div>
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
