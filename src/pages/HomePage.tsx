import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Play, Plus, Quote, X, Award, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage } from '../context/LanguageContext';
import { useContent } from '../context/ContentContext';
import { MEDIA_ASSETS } from '../data/brandData';
import { AdminNewsStory } from '../data/defaultContent';
import { ResilientImage } from '../components/ResilientImage';
import { CtaBanner } from '../components/CtaBanner';
import { NewsletterBar } from '../components/NewsletterBar';
import { Footer } from '../components/Footer';
import { MotionTitle } from '../components/MotionTitle';
import { RichText } from '../components/RichText';
import { IceCrystalsCanvas } from '../components/IceCrystalsCanvas';

gsap.registerPlugin(ScrollTrigger);

interface HomePageProps {
  onNavigate: (to: string) => void;
  onOpenBooking: (note?: string) => void;
  preloaderDone?: boolean;
}

const FourPointStar: React.FC<{ className?: string }> = ({ className = 'w-3.5 h-3.5' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M12 0L14.8 9.2L24 12L14.8 14.8L12 24L9.2 14.8L0 12L9.2 9.2L12 0Z" />
  </svg>
);

function playClinkSound() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    osc1.type = 'sine';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(1920, ctx.currentTime);
    osc2.frequency.setValueAtTime(2860, ctx.currentTime);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.32);
    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(ctx.destination);
    osc1.start();
    osc2.start();
    osc1.stop(ctx.currentTime + 0.34);
    osc2.stop(ctx.currentTime + 0.34);
  } catch {
    // ignore audio block
  }
}

export const HomePage: React.FC<HomePageProps> = ({
  onNavigate,
  onOpenBooking,
  preloaderDone = true,
}) => {
  const { language, t } = useLanguage();
  const { content } = useContent();
  const rootRef = useRef<HTMLDivElement>(null);
  const heroBgRef = useRef<HTMLDivElement>(null);
  const marqueeTrackRef = useRef<HTMLDivElement>(null);
  const phoneRef = useRef<HTMLDivElement>(null);
  const mugTiltRef = useRef<HTMLDivElement>(null);
  const mugGlareRef = useRef<HTMLDivElement>(null);

  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [bestMenuOpen, setBestMenuOpen] = useState(false);
  const [activeStory, setActiveStory] = useState<AdminNewsStory | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [tempDisplay, setTempDisplay] = useState('20°C');
  const [pourFilled, setPourFilled] = useState(false);

  // Hero mouse parallax
  const handleHeroMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!heroBgRef.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const { clientX, clientY, currentTarget } = e;
    const { width, height } = currentTarget.getBoundingClientRect();
    const xPct = (clientX / width - 0.5) * -22;
    const yPct = (clientY / height - 0.5) * -16;
    heroBgRef.current.style.transform = `translate3d(${xPct}px, ${yPct}px, 0) scale(1.06)`;
  };

  // Signature 3D tilt mug hover + glare
  const handleMugMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!mugTiltRef.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rx = (0.5 - py) * 16;
    const ry = (px - 0.5) * 18;
    mugTiltRef.current.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) scale(1.03)`;
    if (mugGlareRef.current) {
      mugGlareRef.current.style.opacity = '0.38';
      mugGlareRef.current.style.background = `radial-gradient(circle at ${px * 100}% ${py * 100}%, rgba(255,255,255,0.65), transparent 55%)`;
    }
  };

  const handleMugMouseEnter = () => {
    if (soundEnabled) {
      playClinkSound();
    }
  };

  const handleMugMouseLeave = () => {
    if (mugTiltRef.current) {
      mugTiltRef.current.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) scale(1)';
    }
    if (mugGlareRef.current) {
      mugGlareRef.current.style.opacity = '0';
    }
  };

  // Phone mockup mouse parallax
  const handlePhoneAreaMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!phoneRef.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = (e.clientX - rect.left) / rect.width - 0.5;
    const dy = (e.clientY - rect.top) / rect.height - 0.5;
    phoneRef.current.style.transform = `rotate(${6 + dx * 6}deg) rotateY(${dx * 10}deg) rotateX(${-dy * 8}deg) translate3d(${dx * 10}px, ${dy * 10}px, 0)`;
  };

  const handlePhoneAreaMouseLeave = () => {
    if (!phoneRef.current) return;
    phoneRef.current.style.transform = 'rotate(6deg) translate3d(0, 0, 0)';
  };

  // GSAP ScrollTrigger & scroll-velocity marquee
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setTempDisplay('-2°C');
      setPourFilled(true);
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.hero-ken-burns',
        { scale: 1.15 },
        { scale: 1.04, duration: 2.2, ease: 'power3.out' }
      );

      gsap.from('.hero-reveal-sub', {
        y: 36,
        opacity: 0,
        duration: 0.85,
        stagger: 0.1,
        ease: 'power3.out',
        delay: 0.3,
      });

      gsap.from('.story-card-item', {
        y: 70,
        opacity: 0,
        duration: 0.85,
        stagger: 0.12,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.story-cards-grid',
          start: 'top 82%',
          once: true,
        },
      });

      gsap.from('.story-photo-clip', {
        clipPath: 'inset(100% 0% 0% 0%)',
        scale: 1.25,
        duration: 1.05,
        stagger: 0.12,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.story-cards-grid',
          start: 'top 82%',
          once: true,
        },
      });

      // Signature beer mugs parallax & 20°C -> -2°C countdown + pour fill
      gsap.to('.signature-mugs-parallax', {
        y: -18,
        rotation: -2,
        scale: 1.03,
        ease: 'none',
        scrollTrigger: {
          trigger: '#bia-tuyet',
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      });

      const tempObj = { val: 20 };
      ScrollTrigger.create({
        trigger: '#bia-tuyet',
        start: 'top 75%',
        once: true,
        onEnter: () => {
          setPourFilled(true);
          gsap.to(tempObj, {
            val: -2,
            duration: 1.4,
            ease: 'power2.out',
            onUpdate: () => {
              setTempDisplay(`${Math.round(tempObj.val)}°C`);
            },
          });
        },
      });

      gsap.from('.bento-item', {
        y: 45,
        opacity: 0,
        duration: 0.75,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '#trai-nghiem',
          start: 'top 78%',
          once: true,
        },
      });

      // Hangul watermark drift in opposite directions
      gsap.to('.hangul-drift-left', {
        x: -70,
        ease: 'none',
        scrollTrigger: {
          trigger: '.hangul-drift-left',
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      });

      gsap.to('.hangul-drift-right', {
        x: 70,
        ease: 'none',
        scrollTrigger: {
          trigger: '.hangul-drift-right',
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      });

      gsap.from('.vertical-halmaek-text', {
        y: 80,
        opacity: 0,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '#truyen-thong',
          start: 'top 75%',
          once: true,
        },
      });

      gsap.to('.cta-bg-korean', {
        x: -40,
        ease: 'none',
        scrollTrigger: {
          trigger: '.cta-bg-korean',
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      });

      gsap.from('.news-card-item', {
        y: 40,
        opacity: 0,
        duration: 0.75,
        stagger: 0.12,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '#tin-tuc',
          start: 'top 80%',
          once: true,
        },
      });

      gsap.from('.award-badge-item', {
        scale: 0.75,
        opacity: 0,
        duration: 0.6,
        stagger: 0.1,
        ease: 'back.out(1.4)',
        scrollTrigger: {
          trigger: '.awards-row',
          start: 'top 85%',
          once: true,
        },
      });
    }, rootRef);

    // Velocity-reactive Red Marquee loop
    let pos = 0;
    let speed = 0.9;
    let targetDirection = -1;
    let lastY = window.scrollY;
    let rafId: number;

    const onScrollMarquee = () => {
      const currentY = window.scrollY;
      const delta = currentY - lastY;
      lastY = currentY;
      if (Math.abs(delta) > 0.5) {
        targetDirection = delta > 0 ? -1 : 1;
        speed = Math.min(6.5, 0.9 + Math.abs(delta) * 0.18);
      }
    };

    const tickMarquee = () => {
      speed += (0.9 - speed) * 0.06;
      if (marqueeTrackRef.current) {
        const halfWidth = marqueeTrackRef.current.scrollWidth / 2;
        if (halfWidth > 0) {
          pos += speed * targetDirection;
          if (pos <= -halfWidth) pos += halfWidth;
          if (pos > 0) pos -= halfWidth;
          marqueeTrackRef.current.style.transform = `translate3d(${pos}px, 0, 0)`;
        }
      }
      rafId = requestAnimationFrame(tickMarquee);
    };

    window.addEventListener('scroll', onScrollMarquee, { passive: true });
    rafId = requestAnimationFrame(tickMarquee);

    return () => {
      ctx.revert();
      window.removeEventListener('scroll', onScrollMarquee);
      cancelAnimationFrame(rafId);
    };
  }, []);

  const marqueeSet = [...t.marquee, ...t.marquee, ...t.marquee];
  const bestMenuDishes = content.dishes.filter((d) => !d.hidden && d.isBest).slice(0, 6);

  return (
    <div ref={rootRef} className="bg-[#0A0A0A] text-white">
      {/* 1. HERO (100vh) */}
      <section
        onMouseMove={handleHeroMouseMove}
        className="relative w-full h-screen min-h-[680px] max-h-[1080px] flex items-center overflow-hidden bg-[#0A0A0A]"
      >
        <div
          ref={heroBgRef}
          className="absolute inset-0 transition-transform duration-300 ease-out will-change-transform"
        >
          <img
            src={content.media.heroBg || MEDIA_ASSETS.heroBg}
            alt={content.mediaAlts.heroBg || 'Hai thực khách cụng ly Bia Tuyết Halmaek mát lạnh'}
            className="hero-ken-burns w-full h-full object-cover object-center"
            referrerPolicy="no-referrer"
          />
        </div>

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0A0A0A]/90 via-[#0A0A0A]/55 to-transparent"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-transparent to-[#0A0A0A]/45"
        />

        <div className="relative z-10 w-full max-w-[1200px] mx-auto px-4 sm:px-6 pt-16">
          <div className="max-w-[740px]">
            <div className="hero-reveal-sub flex items-center gap-3 text-[11px] sm:text-[12px] font-bold tracking-[0.16em] uppercase text-white mb-3">
              <span className="inline-block w-6 h-[2px] bg-[#E60012] shrink-0" />
              <span>{t.hero.eyebrow}</span>
            </div>

            <MotionTitle
              as="h1"
              immediate={preloaderDone}
              delayMs={120}
              className="font-black uppercase tracking-tight"
              lines={[
                {
                  segments: [
                    {
                      text: t.hero.titleTop,
                      className: 'text-[clamp(3.25rem,8.4vw,7.4rem)] leading-[0.9] text-white',
                    },
                  ],
                },
                {
                  segments: [
                    {
                      text: t.hero.titleBottom,
                      emphasis: true,
                      className: 'text-[clamp(2rem,4.7vw,4rem)] leading-[1.02]',
                    },
                  ],
                  className: 'mt-1',
                },
              ]}
            />

            <p className="hero-reveal-sub mt-4 text-[13px] sm:text-[15px] text-white/85 max-w-[440px] leading-relaxed">
              <RichText text={t.hero.description} />
            </p>

            <div className="hero-reveal-sub mt-6">
              <button
                type="button"
                data-magnetic
                onClick={() => onNavigate('/menu')}
                className="group relative inline-flex items-center gap-2 overflow-hidden bg-[#E60012] text-white font-display font-bold text-[12px] sm:text-[13px] px-6 py-3 rounded-[5px] transition-transform duration-200 hover:-translate-y-0.5 shadow-[0_10px_28px_rgba(230,0,18,0.35)] cursor-pointer"
              >
                <span className="absolute inset-0 bg-[#B3000F] -translate-x-full group-hover:translate-x-0 transition-transform duration-300 ease-out" />
                <span className="relative z-10">{t.hero.cta}</span>
                <ArrowRight className="relative z-10 w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. RED MARQUEE STRIP */}
      <div className="w-full bg-[#E60012] text-white py-3.5 overflow-hidden border-y border-white/10 select-none">
        <div ref={marqueeTrackRef} className="flex items-center w-max will-change-transform">
          {[...marqueeSet, ...marqueeSet].map((phrase, idx) => (
            <div key={idx} className="flex items-center shrink-0">
              <span className="font-display font-extrabold text-[12px] sm:text-[13px] tracking-[0.08em] uppercase px-5 whitespace-nowrap">
                {phrase}
              </span>
              <FourPointStar className="w-3 h-3 text-white shrink-0" />
            </div>
          ))}
        </div>
      </div>

      {/* 3. BRAND STORY */}
      <section
        className="relative py-16 md:py-24 px-4 overflow-hidden"
        style={{
          background:
            'radial-gradient(ellipse 80% 45% at 50% 0%, rgba(160, 0, 15, 0.34) 0%, #0A0A0A 72%)',
        }}
      >
        {/* Subtle Hangul drifting outline */}
        <div
          aria-hidden="true"
          className="hangul-drift-left pointer-events-none absolute top-10 left-0 right-0 flex justify-center select-none overflow-hidden"
        >
          <span className="font-kr font-black text-[clamp(3rem,8vw,6.5rem)] text-outline-white whitespace-nowrap opacity-45">
            할머니 맥주 · 역전 · 오늘도, 할맥!
          </span>
        </div>

        <div className="relative z-10 max-w-[1200px] mx-auto">
          <div className="text-center max-w-[920px] mx-auto">
            <p className="text-[11px] font-bold tracking-[0.22em] uppercase text-[#E60012]">
              {t.story.eyebrow}
            </p>
            <MotionTitle
              as="h2"
              className="mt-2 font-black text-[clamp(1.65rem,3.2vw,2.6rem)] uppercase tracking-tight leading-[1.2] flex flex-col gap-1 sm:gap-1.5"
              lines={[
                {
                  className: 'pt-1.5 pb-1',
                  segments: [{ text: t.story.headingWhite }],
                },
                {
                  className: 'pt-1 pb-2.5',
                  segments: [{ text: t.story.headingRed, emphasis: true, handUnderline: true }],
                },
              ]}
            />
            <p className="mt-3 max-w-[680px] mx-auto text-[13px] sm:text-[14px] text-[#C8C8C8] leading-relaxed">
              <RichText text={t.story.description} />
            </p>
          </div>

          <div className="story-cards-grid mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Card 1: Solid Red MENU HALMAEK card */}
            <div className="story-card-item bg-[#D90012] rounded-[10px] p-6 flex flex-col justify-between min-h-[340px] lg:h-[370px] shadow-[0_14px_34px_rgba(230,0,18,0.22)]">
              <div>
                <p className="text-[10px] font-bold tracking-[0.18em] uppercase text-white/85">
                  {t.story.menuCardEyebrow}
                </p>
                <h3 className="mt-2 font-display font-black text-[28px] xl:text-[31px] leading-[1.04] uppercase text-white">
                  <RichText text={t.story.menuCardTitle} emClassName="not-italic text-black" />
                </h3>
              </div>

              <div>
                <p className="text-[12.5px] text-white/90 leading-relaxed mb-5">
                  <RichText text={t.story.menuCardDesc} />
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('/menu')}
                  className="group relative overflow-hidden inline-flex items-center gap-2 border border-white/80 hover:text-[#E60012] text-white text-[12px] font-bold px-4 py-2 rounded-[4px] transition-colors duration-200 cursor-pointer"
                >
                  <span className="absolute inset-0 bg-white -translate-x-full group-hover:translate-x-0 transition-transform duration-300 ease-out" />
                  <span className="relative z-10">{t.story.menuCardBtn}</span>
                  <ArrowRight className="relative z-10 w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                </button>
              </div>
            </div>

            {/* Cards 2-4: 3 tall food photo cards with steam wisps */}
            {[
              {
                img: content.media.storyCard1 || MEDIA_ASSETS.spicyNoodles,
                fallback: MEDIA_ASSETS.spicyNoodles,
                alt: content.mediaAlts.storyCard1 || 'Mì trộn cay Hàn Quốc cùng bia lạnh Halmaek',
              },
              {
                img: content.media.storyCard2 || MEDIA_ASSETS.braisedSeafood,
                fallback: MEDIA_ASSETS.braisedSeafood,
                alt: content.mediaAlts.storyCard2 || 'Hải sản và sườn om cay sốt đỏ Hàn Quốc',
              },
              {
                img: content.media.storyCard3 || MEDIA_ASSETS.crispyChicken,
                fallback: MEDIA_ASSETS.crispyChicken,
                alt: content.mediaAlts.storyCard3 || 'Gà chiên giòn sốt phô mai tỏi Halmaek',
              },
            ].map((card, i) => (
              <div
                key={i}
                data-cursor="view"
                onClick={() => onNavigate('/menu')}
                className="story-card-item group relative rounded-[10px] overflow-hidden min-h-[340px] lg:h-[370px] bg-[#141414] cursor-pointer"
              >
                <ResilientImage
                  src={card.img}
                  fallbackSrc={card.fallback}
                  alt={card.alt}
                  className="story-photo-clip w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.08]"
                />
                {/* Steam wisps on hover */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/4 inset-x-0 flex justify-center gap-6"
                >
                  <span className="steam-wisp-1 opacity-0 w-10 h-16 rounded-full bg-white/30 blur-xl" />
                  <span className="steam-wisp-2 opacity-0 w-12 h-20 rounded-full bg-white/25 blur-xl" />
                </div>
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity duration-300" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. SIGNATURE BANNER – BIA TUYẾT */}
      <section
        id="bia-tuyet"
        className="relative py-12 md:py-16 px-4 overflow-hidden"
        style={{
          background:
            'radial-gradient(ellipse 75% 55% at 50% 60%, rgba(120, 0, 12, 0.25) 0%, #0A0A0A 75%)',
        }}
      >
        <div
          aria-hidden="true"
          className="hangul-drift-right pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 flex justify-center select-none overflow-hidden"
        >
          <span className="font-display font-black text-[clamp(5rem,14vw,13rem)] uppercase tracking-widest text-outline-white whitespace-nowrap">
            ICE BEER
          </span>
        </div>

        <div className="relative z-10 max-w-[1200px] mx-auto">
          <MotionTitle
            as="h2"
            className="text-center font-black text-[clamp(1.75rem,3.4vw,2.75rem)] uppercase leading-[1.1] tracking-tight mb-9 text-balance"
            lines={[
              { segments: [{ text: t.signature.headingTop, className: 'text-white' }] },
              {
                segments: [
                  { text: `${t.signature.headingBottomWhite} `, className: 'text-white' },
                  { text: t.signature.headingBottomRed, emphasis: true, handUnderline: true },
                ],
              },
            ]}
          />

          <div
            className="relative rounded-[14px] overflow-hidden border border-[#CDE8FF]/25 shadow-[0_24px_60px_rgba(230,0,18,0.22)]"
            style={{
              background:
                'radial-gradient(circle at 72% 48%, #E60012 0%, #B3000F 48%, #73000A 100%)',
            }}
          >
            {/* Falling Ice Crystals Canvas */}
            <IceCrystalsCanvas />

            {/* Beer liquid SVG pour/fill rising wave background behind mug */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 w-full lg:w-[56%] overflow-hidden opacity-25"
            >
              <div
                className="absolute inset-x-0 bottom-0 transition-transform duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{
                  height: '92%',
                  transform: pourFilled ? 'translateY(0%)' : 'translateY(100%)',
                  background:
                    'linear-gradient(180deg, rgba(255,255,255,0.45) 0%, rgba(245,158,11,0.55) 14%, rgba(180,83,9,0.75) 100%)',
                }}
              >
                <svg
                  viewBox="0 0 1200 120"
                  preserveAspectRatio="none"
                  className="w-full h-10 -mt-9 fill-white/60"
                >
                  <path d="M0,60 C240,120 420,0 680,60 C900,110 1050,20 1200,55 L1200,120 L0,120 Z" />
                </svg>
              </div>
            </div>

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 items-center">
              {/* Left Column */}
              <div className="lg:col-span-5 p-7 sm:p-10 md:p-12">
                <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-white/85">
                  {t.signature.eyebrow}
                </p>

                <h3 className="mt-2 font-display font-black text-[clamp(2rem,3.5vw,2.85rem)] uppercase leading-[1.03] text-white whitespace-pre-line">
                  <RichText text={t.signature.title} emClassName="not-italic text-black" />
                </h3>

                <p className="mt-3.5 text-[13px] text-white/90 leading-relaxed max-w-[380px]">
                  <RichText text={t.signature.description} />
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setBestMenuOpen((prev) => !prev)}
                    className="group relative inline-flex items-center justify-center overflow-hidden border border-white text-white font-display font-bold text-[12px] px-5 py-2.5 rounded-[4px] hover:text-[#E60012] transition-colors cursor-pointer"
                  >
                    <span className="absolute inset-0 bg-white -translate-x-full group-hover:translate-x-0 transition-transform duration-300 ease-out" />
                    <span className="relative z-10">{t.signature.cta}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setVideoModalOpen(true)}
                    className="inline-flex items-center gap-2 bg-black/30 hover:bg-black/55 border border-white/25 text-white text-[12px] font-bold px-4 py-2.5 rounded-[4px] transition-colors cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>{t.signature.watchVideo}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSoundEnabled((prev) => !prev)}
                    aria-label={soundEnabled ? 'Mute clink sound' : 'Enable clink sound'}
                    title={soundEnabled ? 'Clink sound ON' : 'Clink sound OFF'}
                    className="w-9 h-9 rounded-[4px] bg-black/30 hover:bg-black/55 border border-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
                  >
                    {soundEnabled ? (
                      <Volume2 className="w-4 h-4" />
                    ) : (
                      <VolumeX className="w-4 h-4 text-white/70" />
                    )}
                  </button>
                </div>
              </div>

              {/* Right Column: Live 20°C -> -2°C counter + 3D tilt Frosted Mugs */}
              <div className="lg:col-span-7 relative px-6 pb-8 pt-2 lg:py-8 lg:pr-8 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-center sm:text-left z-10 shrink-0">
                  <div className="font-display font-black italic text-[clamp(2.4rem,4.4vw,3.6rem)] leading-[0.95] text-white drop-shadow-[0_4px_16px_rgba(0,0,0,0.35)]">
                    <span className="block">
                      {t.signature.badgeTitle.replace('-2°C', '').trim()}
                    </span>
                    <span className="block tabular-nums">{tempDisplay}</span>
                  </div>
                  <p className="mt-2 text-[10px] font-bold tracking-[0.14em] uppercase text-white/95 bg-black/25 inline-block px-2.5 py-1 rounded-[3px]">
                    {t.signature.badgeSub}
                  </p>

                  <div className="mt-3 text-[11px] font-bold tracking-wider uppercase text-white/90 space-y-0.5">
                    <div className="text-white/75 text-[10px]">{t.signature.ratioLabel}</div>
                    <div className="flex items-center justify-center sm:justify-start gap-2 tabular-nums">
                      <span>{t.signature.ratioKorean}</span>
                      <span className="text-white/40">|</span>
                      <span>{t.signature.ratioVietnamese}</span>
                    </div>
                  </div>
                </div>

                {/* 3D Tilt Mugs with glare highlight & bubbles */}
                <div
                  onMouseMove={handleMugMouseMove}
                  onMouseEnter={handleMugMouseEnter}
                  onMouseLeave={handleMugMouseLeave}
                  className="signature-mugs-parallax relative w-full max-w-[340px] sm:max-w-[360px]"
                >
                  <div
                    ref={mugTiltRef}
                    className="animate-float-idle relative rounded-[12px] overflow-hidden shadow-[0_18px_40px_rgba(0,0,0,0.45)] border border-[#CDE8FF]/30 transition-transform duration-200 ease-out"
                  >
                    <ResilientImage
                      src={content.media.signatureMugs || MEDIA_ASSETS.signatureMugs}
                      fallbackSrc={MEDIA_ASSETS.signatureMugs}
                      alt={
                        content.mediaAlts.signatureMugs ||
                        'Hai ly Bia Tuyết -2°C Halmaek với bọt đá mịn'
                      }
                      className="w-full aspect-[4/3] object-cover"
                    />
                    <div
                      ref={mugGlareRef}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-200"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Expandable BEST MENU Drawer */}
            <AnimatePresence>
              {bestMenuOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  className="border-t border-white/15 bg-black/35 overflow-hidden relative z-10"
                >
                  <div className="p-6 sm:p-8">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="font-display font-black text-sm uppercase tracking-wider text-white flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-white" />
                        <span>{t.signature.bestMenuTitle}</span>
                      </h4>
                      <button
                        type="button"
                        onClick={() => onNavigate('/menu')}
                        className="text-xs font-bold uppercase tracking-wider text-white underline underline-offset-4 hover:text-black cursor-pointer"
                      >
                        {t.story.menuCardBtn} →
                      </button>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                      {bestMenuDishes.map((dish) => (
                        <button
                          key={dish.id}
                          type="button"
                          onClick={() => onNavigate('/menu')}
                          className="group bg-black/40 hover:bg-black/65 border border-white/15 rounded-[8px] p-2.5 text-left transition-colors cursor-pointer"
                        >
                          <div className="aspect-square rounded-[6px] overflow-hidden mb-2">
                            <ResilientImage
                              src={dish.image}
                              alt={dish.names[language]}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                          </div>
                          <p className="text-[11px] font-bold text-white line-clamp-2 leading-snug">
                            {dish.names[language]}
                          </p>
                          <p className="text-[11px] font-bold text-[#FFD1D5] mt-1 tabular-nums">
                            {dish.price}
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* 5. TRẢI NGHIỆM HALMAEK (Full Red Section) */}
      <section id="trai-nghiem" className="bg-[#D90012] py-16 md:py-24 px-4">
        <div className="max-w-[1200px] mx-auto">
          <div className="text-center">
            <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-white/90">
              {t.experience.eyebrow}
            </p>
            <MotionTitle
              as="h2"
              className="mt-2 font-black text-[clamp(2rem,4vw,3.15rem)] uppercase leading-[0.98] tracking-tight"
              lines={[
                { segments: [{ text: t.experience.headingDark, className: 'text-[#0F0F0F]' }] },
                { segments: [{ text: t.experience.headingWhite, className: 'text-white' }] },
              ]}
            />
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 md:grid-rows-2 gap-4">
            {/* Left tall card */}
            <div
              data-cursor="view"
              onClick={() => onNavigate('/thuong-hieu')}
              className="bento-item group relative md:row-span-2 rounded-[10px] overflow-hidden min-h-[360px] md:h-[476px] bg-[#141414] cursor-pointer shadow-lg"
            >
              <ResilientImage
                src={content.media.expCard1 || MEDIA_ASSETS.heroBg}
                fallbackSrc={MEDIA_ASSETS.heroBg}
                alt={content.mediaAlts.expCard1 || t.experience.card1Title}
                className="w-full h-full object-cover grayscale-[30%] group-hover:grayscale-0 transition-all duration-500 ease-out group-hover:scale-[1.08]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/15 group-hover:from-black/95 transition-colors duration-300" />

              <div className="absolute top-4 left-4 bg-white rounded-[6px] px-2.5 py-1.5 shadow-md">
                <img
                  src={content.media.logo || MEDIA_ASSETS.logo}
                  alt="Halmaek Badge"
                  className="h-7 w-auto object-contain"
                  referrerPolicy="no-referrer"
                />
              </div>

              <div className="absolute inset-x-0 bottom-0 p-5 flex items-end justify-between gap-4">
                <div className="transition-transform duration-300 group-hover:-translate-y-1">
                  <h3 className="font-display font-bold text-[15px] text-white">
                    {t.experience.card1Title}
                  </h3>
                  <p className="text-[12px] text-white/75 mt-0.5">{t.experience.card1Desc}</p>
                </div>
                <span className="w-8 h-8 rounded-full bg-[#E60012] text-white group-hover:bg-white group-hover:text-[#E60012] group-hover:rotate-90 flex items-center justify-center shrink-0 transition-all duration-300">
                  <Plus className="w-4 h-4" />
                </span>
              </div>
            </div>

            {/* Top-middle card */}
            <div
              data-cursor="view"
              onClick={() => onNavigate('/menu')}
              className="bento-item group relative rounded-[10px] overflow-hidden min-h-[228px] bg-[#141414] cursor-pointer shadow-lg"
            >
              <ResilientImage
                src={content.media.expCard2 || MEDIA_ASSETS.spicyNoodles}
                fallbackSrc={MEDIA_ASSETS.spicyNoodles}
                alt={content.mediaAlts.expCard2 || t.experience.card2Title}
                className="w-full h-full object-cover grayscale-[30%] group-hover:grayscale-0 transition-all duration-500 ease-out group-hover:scale-[1.08]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent group-hover:from-black/95 transition-colors duration-300" />

              <div className="absolute inset-x-0 bottom-0 p-5 flex items-end justify-between gap-3">
                <h3 className="font-display font-bold text-[15px] text-white transition-transform duration-300 group-hover:-translate-y-1">
                  {t.experience.card2Title}
                </h3>
                <span className="w-8 h-8 rounded-full bg-[#E60012] text-white group-hover:bg-white group-hover:text-[#E60012] group-hover:rotate-90 flex items-center justify-center shrink-0 transition-all duration-300">
                  <Plus className="w-4 h-4" />
                </span>
              </div>
            </div>

            {/* Top-right card */}
            <div
              data-cursor="view"
              onClick={() => onNavigate('/menu')}
              className="bento-item group relative rounded-[10px] overflow-hidden min-h-[228px] bg-[#141414] cursor-pointer shadow-lg"
            >
              <ResilientImage
                src={content.media.expCard3 || MEDIA_ASSETS.crispyChicken}
                fallbackSrc={MEDIA_ASSETS.crispyChicken}
                alt={content.mediaAlts.expCard3 || t.experience.card3Title}
                className="w-full h-full object-cover grayscale-[30%] group-hover:grayscale-0 transition-all duration-500 ease-out group-hover:scale-[1.08]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent group-hover:from-black/95 transition-colors duration-300" />

              <div className="absolute inset-x-0 bottom-0 p-5 flex items-end justify-between gap-3">
                <h3 className="font-display font-bold text-[15px] text-white transition-transform duration-300 group-hover:-translate-y-1">
                  {t.experience.card3Title}
                </h3>
                <span className="w-8 h-8 rounded-full bg-[#E60012] text-white group-hover:bg-white group-hover:text-[#E60012] group-hover:rotate-90 flex items-center justify-center shrink-0 transition-all duration-300">
                  <Plus className="w-4 h-4" />
                </span>
              </div>
            </div>

            {/* Bottom-wide card */}
            <div
              data-cursor="view"
              onClick={() => onOpenBooking()}
              className="bento-item group relative md:col-span-2 rounded-[10px] overflow-hidden min-h-[228px] bg-[#141414] cursor-pointer shadow-lg"
            >
              <ResilientImage
                src={content.media.expCard4 || MEDIA_ASSETS.pubInterior}
                fallbackSrc={MEDIA_ASSETS.pubInterior}
                alt={content.mediaAlts.expCard4 || t.experience.card4Title}
                className="w-full h-full object-cover grayscale-[30%] group-hover:grayscale-0 transition-all duration-500 ease-out group-hover:scale-[1.08]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent group-hover:from-black/95 transition-colors duration-300" />

              <div className="absolute inset-x-0 bottom-0 p-5 flex items-end justify-between gap-4">
                <div className="transition-transform duration-300 group-hover:-translate-y-1">
                  <h3 className="font-display font-bold text-[15px] text-white">
                    {t.experience.card4Title}
                  </h3>
                  <p className="text-[12px] text-white/75 mt-0.5">{t.experience.card4Desc}</p>
                </div>
                <span className="w-8 h-8 rounded-full bg-[#E60012] text-white group-hover:bg-white group-hover:text-[#E60012] group-hover:rotate-90 flex items-center justify-center shrink-0 transition-all duration-300">
                  <Plus className="w-4 h-4" />
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. KHÁCH HÀNG NÓI GÌ */}
      <section
        id="truyen-thong"
        onMouseMove={handlePhoneAreaMouseMove}
        onMouseLeave={handlePhoneAreaMouseLeave}
        className="bg-noise-black py-16 md:py-24 px-4 overflow-hidden"
      >
        <div className="max-w-[1200px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div>
              <div className="flex items-center gap-2.5 text-[11px] font-bold tracking-[0.2em] uppercase text-[#E60012] mb-2">
                <span className="inline-block w-5 h-[2px] bg-[#E60012]" />
                <span>{t.testimonials.eyebrow}</span>
              </div>
              <MotionTitle
                as="h2"
                className="font-black text-[clamp(1.75rem,3.3vw,2.65rem)] uppercase leading-[1.08] tracking-tight text-balance"
                lines={[
                  {
                    segments: [
                      { text: `${t.testimonials.headingStart} ` },
                      { text: `${t.testimonials.headingRed}`, emphasis: true, handUnderline: true },
                      { text: ` ${t.testimonials.headingEnd}` },
                    ],
                  },
                ]}
              />
              <p className="mt-3 text-[13px] text-[#B8B8B8] leading-relaxed max-w-[440px]">
                <RichText text={t.testimonials.description} />
              </p>
            </div>

            <div className="space-y-4">
              {content.testimonials.map((item) => (
                <div
                  key={item.id}
                  className="frost-card bg-[#161616]/85 rounded-[10px] p-5 shadow-md"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full overflow-hidden border border-white/20 bg-[#252525] shrink-0">
                        <ResilientImage
                          src={item.avatar}
                          fallbackSrc={MEDIA_ASSETS.heroBg}
                          alt={item.author[language]}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <p className="text-[13px] font-bold text-white">
                          {item.author[language]}
                        </p>
                        <p className="text-[11px] text-[#9A9A9A]">{item.role[language]}</p>
                      </div>
                    </div>
                    <Quote className="w-5 h-5 text-[#E60012] shrink-0" />
                  </div>
                  <p className="mt-3 text-[13px] text-white/90 leading-relaxed">
                    {item.quote[language]}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Right column: Tilted iPhone Mockup + Vertical red HALMAEK text */}
          <div className="lg:col-span-6 relative flex items-center justify-center lg:justify-end pr-8 sm:pr-14">
            <div
              ref={phoneRef}
              className="relative w-[270px] sm:w-[295px] bg-[#0B0B0B] rounded-[38px] border-[6px] border-[#262626] shadow-[0_30px_70px_rgba(0,0,0,0.8)] p-3 transition-transform duration-300 ease-out"
              style={{ transform: 'rotate(6deg)' }}
            >
              <div className="mx-auto w-20 h-4 bg-black rounded-full mb-2.5 flex items-center justify-end px-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#1C2A4A]" />
              </div>

              <div className="bg-[#0F0F0F] rounded-[24px] overflow-hidden text-white p-3.5 text-[10px]">
                <div className="flex items-center justify-between mb-3">
                  <span className="font-bold text-[12px]">halmaek_vn</span>
                  <a
                    href={content.settings.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[9px] text-[#E60012] font-bold hover:underline"
                  >
                    Instagram ↗
                  </a>
                </div>

                <div className="flex items-center gap-3 mb-2.5">
                  <div className="w-12 h-12 rounded-full bg-white p-1 border-2 border-[#E60012] shrink-0 flex items-center justify-center overflow-hidden">
                    <img
                      src={content.media.logo || MEDIA_ASSETS.logo}
                      alt="halmaek_vn"
                      className="w-full h-auto object-contain"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="flex-1 grid grid-cols-3 text-center tabular-nums">
                    <div>
                      <div className="font-bold text-[12px]">9</div>
                      <div className="text-[8.5px] text-white/60">{t.testimonials.igPostsLabel}</div>
                    </div>
                    <div>
                      <div className="font-bold text-[12px]">132</div>
                      <div className="text-[8.5px] text-white/60">
                        {t.testimonials.igFollowersLabel}
                      </div>
                    </div>
                    <div>
                      <div className="font-bold text-[12px]">6</div>
                      <div className="text-[8.5px] text-white/60">
                        {t.testimonials.igFollowingLabel}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-0.5 text-[9px] leading-snug mb-3">
                  <p className="font-bold">{t.testimonials.igBioLine1}</p>
                  <p className="text-white/75">{t.testimonials.igBioLine2}</p>
                  <p className="text-white/60">{t.footer.addressValue}</p>
                </div>

                <div className="grid grid-cols-3 gap-1.5 mb-3">
                  <a
                    href={content.settings.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-[#3897F0] text-white font-bold text-center py-1 rounded-[4px] text-[9px]"
                  >
                    {t.testimonials.igFollowBtn}
                  </a>
                  <button
                    type="button"
                    onClick={() => onOpenBooking()}
                    className="bg-[#262626] text-white font-semibold py-1 rounded-[4px] text-[9px] cursor-pointer"
                  >
                    {t.testimonials.igMessageBtn}
                  </button>
                  <a
                    href={`tel:${content.settings.hotline1.replace(/\s+/g, '')}`}
                    className="bg-[#262626] text-white font-semibold text-center py-1 rounded-[4px] text-[9px]"
                  >
                    {t.testimonials.igContactBtn}
                  </a>
                </div>

                <div className="grid grid-cols-3 gap-1">
                  {[
                    content.media.signatureMugs || MEDIA_ASSETS.signatureMugs,
                    content.media.storyCard1 || MEDIA_ASSETS.spicyNoodles,
                    content.media.storyCard2 || MEDIA_ASSETS.braisedSeafood,
                    content.media.storyCard3 || MEDIA_ASSETS.crispyChicken,
                    content.media.heroBg || MEDIA_ASSETS.heroBg,
                    content.media.expCard4 || MEDIA_ASSETS.pubInterior,
                  ].map((img, i) => (
                    <a
                      key={i}
                      href={content.settings.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="aspect-square bg-[#1A1A1A] overflow-hidden block"
                    >
                      <ResilientImage
                        src={img}
                        alt={`Halmaek IG Post ${i + 1}`}
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                      />
                    </a>
                  ))}
                </div>
              </div>
            </div>

            <div
              aria-hidden="true"
              className="vertical-halmaek-text pointer-events-none select-none absolute right-0 sm:right-1 top-1/2 -translate-y-1/2"
              style={{ writingMode: 'vertical-rl', transform: 'translateY(-50%) rotate(180deg)' }}
            >
              <span className="font-display font-black text-[54px] sm:text-[68px] tracking-tight leading-none text-[#E60012]">
                HALMAEK
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 7. CTA BANNER */}
      <CtaBanner onNavigate={onNavigate} onOpenBooking={() => onOpenBooking()} />

      {/* 8. TIN TỨC & CÂU CHUYỆN */}
      <section id="tin-tuc" className="bg-noise-black py-16 md:py-24 px-4">
        <div className="max-w-[1200px] mx-auto">
          <div className="text-center max-w-[600px] mx-auto">
            <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#E60012]">
              {t.news.eyebrow}
            </p>
            <MotionTitle
              as="h2"
              className="mt-2 font-black text-[clamp(1.75rem,3.3vw,2.65rem)] uppercase tracking-tight"
              lines={[
                {
                  segments: [
                    { text: `${t.news.headingWhite} ` },
                    { text: t.news.headingRed, emphasis: true, handUnderline: true },
                  ],
                },
              ]}
            />
            <p className="mt-2.5 text-[13px] text-[#B8B8B8]">{t.news.subtitle}</p>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            {content.news.map((story) => (
              <article
                key={story.id}
                onClick={() => {
                  if (story.link && story.link.startsWith('http')) {
                    window.open(story.link, '_blank', 'noopener,noreferrer');
                  } else {
                    setActiveStory(story);
                  }
                }}
                data-cursor="view"
                className="news-card-item group cursor-pointer flex flex-col"
              >
                <div className="aspect-[16/10] rounded-[8px] overflow-hidden bg-[#181818] border border-white/10">
                  <ResilientImage
                    src={story.image}
                    fallbackSrc={MEDIA_ASSETS.spicyNoodles}
                    alt={story.titles[language]}
                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
                    style={{ objectPosition: story.objectPos || 'center center' }}
                  />
                </div>
                <h3 className="mt-4 font-display font-extrabold text-[14px] sm:text-[15px] uppercase leading-snug text-white group-hover:text-[#E60012] transition-colors">
                  {story.titles[language]}
                </h3>
                <div className="mt-2.5 inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#B8B8B8] group-hover:text-white transition-colors">
                  <span>{t.news.readMore}</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 9. ĐỐI TÁC THƯƠNG HIỆU */}
      <section className="bg-[#0A0A0A] py-14 md:py-18 px-4 border-t border-white/10">
        <div className="max-w-[1200px] mx-auto text-center">
          <MotionTitle
            as="h2"
            className="font-black text-[clamp(1.65rem,3vw,2.4rem)] uppercase tracking-tight"
            lines={[
              {
                segments: [
                  { text: `${t.partners.headingWhite} ` },
                  { text: t.partners.headingRed, emphasis: true },
                ],
              },
            ]}
          />
          <p className="mt-2.5 text-[12.5px] sm:text-[13px] text-[#B8B8B8] max-w-[460px] mx-auto leading-relaxed">
            {t.partners.description}
          </p>

          <div className="awards-row mt-8 flex flex-wrap items-center justify-center gap-5 sm:gap-7">
            {content.awards.map((award) => (
              <div
                key={award.id}
                className="award-badge-item flex flex-col items-center gap-1.5 w-[96px]"
              >
                {award.image ? (
                  <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-[#E60012] shadow-lg bg-[#141414]">
                    <ResilientImage
                      src={award.image}
                      alt={award.label}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <div
                    className={`w-16 h-16 rounded-full flex flex-col items-center justify-center border-2 shadow-lg ${
                      award.tone === 'crimson'
                        ? 'bg-[#E60012]/15 border-[#E60012] text-white'
                        : award.tone === 'gold'
                        ? 'bg-amber-500/15 border-amber-400 text-amber-200'
                        : award.tone === 'amber'
                        ? 'bg-yellow-500/15 border-yellow-500 text-yellow-100'
                        : 'bg-slate-400/15 border-slate-300 text-slate-100'
                    }`}
                  >
                    <Award className="w-5 h-5 mb-0.5" />
                    <span className="font-display font-black text-[8.5px] leading-none tabular-nums">
                      {award.year}
                    </span>
                  </div>
                )}
                <div className="text-[10px] font-bold text-white/90 tabular-nums leading-tight">
                  {award.year}
                </div>
                <div className="text-[9px] text-[#8E8E8E] leading-tight line-clamp-1">
                  {award.sub}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 10. NEWSLETTER BAR */}
      <NewsletterBar />

      {/* 11. FOOTER */}
      <Footer onNavigate={onNavigate} onOpenBooking={() => onOpenBooking()} />

      {/* Video Lightbox Modal */}
      <AnimatePresence>
        {videoModalOpen && (
          <div
            className="fixed inset-0 z-[85] flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              className="relative w-full max-w-[680px] bg-[#121212] border border-white/15 rounded-[12px] overflow-hidden shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setVideoModalOpen(false)}
                className="absolute top-3 right-3 z-20 w-9 h-9 rounded-full bg-black/70 hover:bg-[#E60012] text-white flex items-center justify-center transition-colors cursor-pointer"
                aria-label={t.videoModal.close}
              >
                <X className="w-4 h-4" />
              </button>

              <div className="relative aspect-video bg-black overflow-hidden">
                <ResilientImage
                  src={content.media.signatureMugs || MEDIA_ASSETS.signatureMugs}
                  alt={t.videoModal.title}
                  className="w-full h-full object-cover animate-pulse"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />
                <div className="absolute bottom-5 left-6 right-6">
                  <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#E60012]">
                    {t.videoModal.subtitle}
                  </span>
                  <h3 className="font-display font-black text-2xl uppercase text-white mt-1">
                    {t.videoModal.title}
                  </h3>
                </div>
              </div>

              <div className="p-6 space-y-3 text-[13px] text-[#D0D0D0]">
                <p>{t.videoModal.step1}</p>
                <p>{t.videoModal.step2}</p>
                <p>{t.videoModal.step3}</p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* News Story Reader Modal */}
      <AnimatePresence>
        {activeStory && (
          <div
            className="fixed inset-0 z-[85] flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
          >
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.96 }}
              className="relative w-full max-w-[620px] max-h-[85vh] overflow-y-auto bg-[#121212] border border-white/15 rounded-[12px] shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setActiveStory(null)}
                className="sticky top-3 float-right mr-3 mt-3 z-20 w-9 h-9 rounded-full bg-black/75 hover:bg-[#E60012] text-white flex items-center justify-center transition-colors cursor-pointer"
                aria-label={t.news.closeModal}
              >
                <X className="w-4 h-4" />
              </button>

              <div className="aspect-[16/9] w-full overflow-hidden">
                <ResilientImage
                  src={activeStory.image}
                  alt={activeStory.titles[language]}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="p-6 sm:p-8 space-y-4">
                <div className="text-[11px] font-bold tracking-widest uppercase text-[#E60012] tabular-nums">
                  {t.news.eyebrow} · {activeStory.date}
                </div>
                <h3 className="font-display font-black text-xl sm:text-2xl uppercase text-white leading-snug">
                  {activeStory.titles[language]}
                </h3>
                <div className="space-y-3 text-[14px] text-[#CCCCCC] leading-relaxed">
                  {activeStory.bodies[language].map((para, i) => (
                    <p key={i}>
                      <RichText text={para} />
                    </p>
                  ))}
                </div>
                <div className="pt-3 border-t border-white/10 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setActiveStory(null)}
                    className="bg-[#E60012] hover:bg-[#B3000F] text-white font-display font-bold text-xs uppercase px-5 py-2.5 rounded-[5px] cursor-pointer"
                  >
                    {t.news.closeModal}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
