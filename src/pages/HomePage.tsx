import { HangulWordmark } from '../components/HangulWordmark';
import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Play,
  Quote,
  Sparkles,
  Star,
  Award,
  X,
} from 'lucide-react';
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
import { ExperienceVideoPlayer } from '../components/ExperienceVideoPlayer';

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
  const [activeAwardIdx, setActiveAwardIdx] = useState<number | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [tempDisplay, setTempDisplay] = useState('20°C');
  const [pourFilled, setPourFilled] = useState(false);
  const touchStartXRef = useRef<number | null>(null);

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

      // Story highlight pill slide-up & 1056 count-up
      gsap.from('.story-highlight-pill', {
        y: 20,
        opacity: 0,
        duration: 0.65,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.story-highlight-pill',
          start: 'top 86%',
          once: true,
        },
      });

      document.querySelectorAll<HTMLElement>('.story-count-up').forEach((el) => {
        const target = Number(el.dataset.target || '1056');
        const obj = { val: 0 };
        gsap.to(obj, {
          val: target,
          duration: 1.35,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true,
          },
          onUpdate: () => {
            el.textContent = String(Math.round(obj.val));
          },
        });
      });

      // Testimonials 5-star staggered pop-in
      gsap.from('.testimonial-hero-star', {
        scale: 0.4,
        opacity: 0,
        duration: 0.45,
        stagger: 0.08,
        ease: 'back.out(2)',
        scrollTrigger: {
          trigger: '.testimonial-stars-row',
          start: 'top 86%',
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

      if (document.querySelector('.awards-row')) {
        gsap.from('.award-badge-item', {
          y: 28,
          opacity: 0,
          duration: 0.65,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.awards-row',
            start: 'top 84%',
            once: true,
          },
        });
      }

      // Brand stats (1000+ / 1056): count-up when scrolled into view
      gsap.utils.toArray<HTMLElement>('.achievement-stat-num').forEach((el) => {
        const target = Number(el.dataset.target || '0');
        const suffix = el.dataset.suffix || '';
        const counter = { v: 0 };
        gsap.to(counter, {
          v: target,
          duration: 1.8,
          ease: 'power2.out',
          scrollTrigger: { trigger: el, start: 'top 90%', once: true },
          onStart: () => {
            el.textContent = `0${suffix}`;
          },
          onUpdate: () => {
            el.textContent = `${Math.round(counter.v)}${suffix}`;
          },
        });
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

  // Certificate Lightbox keyboard Escape + ArrowLeft/ArrowRight navigation
  useEffect(() => {
    if (!videoModalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setVideoModalOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [videoModalOpen]);

  const awardsCount = content.awards.length;
  useEffect(() => {
    if (activeAwardIdx === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveAwardIdx(null);
      } else if (e.key === 'ArrowLeft') {
        setActiveAwardIdx((prev) => (prev === null ? null : (prev - 1 + awardsCount) % awardsCount));
      } else if (e.key === 'ArrowRight') {
        setActiveAwardIdx((prev) => (prev === null ? null : (prev + 1) % awardsCount));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeAwardIdx, awardsCount]);

  const marqueeSet = [...t.marquee, ...t.marquee, ...t.marquee];
  const bestMenuDishes = content.dishes.filter((d) => !d.hidden && d.isBest).slice(0, 6);
  const activeAward = activeAwardIdx !== null ? content.awards[activeAwardIdx] || null : null;

  const renderStoreHighlight = (rawText: string) => {
    const match = rawText.match(/(1[,.\s]?056)/);
    if (!match) return <span>{rawText}</span>;
    const token = match[1];
    const idx = rawText.indexOf(token);
    const before = rawText.slice(0, idx);
    const after = rawText.slice(idx + token.length);
    return (
      <span>
        {before}
        <span className="story-count-up font-black tabular-nums text-white" data-target="1056">
          1056
        </span>
        {after}
      </span>
    );
  };

  // Normalise the admin-provided Bia Tuyết video URL (Vimeo player / Vimeo page / YouTube / direct file)
  const signatureVideo = (() => {
    const raw = (content.settings.signatureVideoUrl || '').trim();
    if (!raw) return { kind: 'embed' as const, src: '' };
    if (/\.(mp4|webm|ogg)(\?|$)/i.test(raw)) return { kind: 'file' as const, src: raw };
    const vimeo = raw.match(/vimeo\.com\/(?:video\/)?(\d+)/i);
    if (vimeo && !/player\.vimeo\.com/i.test(raw)) {
      return {
        kind: 'embed' as const,
        src: `https://player.vimeo.com/video/${vimeo[1]}?quality=1080p&autopause=0&playsinline=1&autoplay=1&loop=1&muted=1&background=1`,
      };
    }
    const yt = raw.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/i);
    if (yt) {
      return {
        kind: 'embed' as const,
        src: `https://www.youtube-nocookie.com/embed/${yt[1]}?autoplay=1&mute=1&rel=0&playsinline=1`,
      };
    }
    return { kind: 'embed' as const, src: raw };
  })();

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
        id="story"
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
          <HangulWordmark
            variant="outline"
            strokeWidth={4}
            className="w-[min(92vw,1080px)] h-auto text-white opacity-[0.22]"
          />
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
                  className: 'pt-1 pb-1',
                  segments: [{ text: t.story.headingRed, className: 'text-white' }],
                },
              ]}
            />
            <p className="mt-3 max-w-[680px] mx-auto text-[13px] sm:text-[14px] text-[#C8C8C8] leading-relaxed">
              <RichText text={t.story.description} />
            </p>

          </div>

          <div className="story-cards-grid mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Card 1: Solid Red MENU HALMAEK card */}
            <div className="story-card-item bg-[#D90012] rounded-[10px] p-6 flex flex-col justify-between min-h-[400px] lg:h-[430px] shadow-[0_14px_34px_rgba(230,0,18,0.22)]">
              <div>
                <p className="text-[10px] font-bold tracking-[0.18em] uppercase text-white/85">
                  {t.story.menuCardEyebrow}
                </p>
                <h3 className="mt-3 font-display font-black text-[clamp(2.6rem,4.4vw,3.55rem)] leading-[0.98] tracking-tight uppercase text-white whitespace-pre-line">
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
                className="story-card-item group relative rounded-[10px] overflow-hidden min-h-[400px] lg:h-[430px] bg-[#141414] cursor-pointer"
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
                  { text: t.signature.headingBottomRed, emphasis: true },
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

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 items-stretch">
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
                </div>
              </div>

              {/* Right Column: full-bleed media (image / GIF) + live 20°C -> -2°C counter overlay */}
              <div className="lg:col-span-7 relative self-stretch min-h-[330px] sm:min-h-[380px] lg:min-h-[420px]">
                {/* Media fills the whole column edge-to-edge (no inner frame). Upload a .gif in /admin for an animated version. */}
                <div
                  onMouseMove={handleMugMouseMove}
                  onMouseEnter={handleMugMouseEnter}
                  onMouseLeave={handleMugMouseLeave}
                  className="signature-mugs-parallax absolute inset-0 overflow-hidden"
                >
                  <div
                    ref={mugTiltRef}
                    className="animate-float-idle absolute inset-[-3%] transition-transform duration-200 ease-out"
                  >
                    <ResilientImage
                      src={content.media.signatureMugs || MEDIA_ASSETS.signatureMugs}
                      fallbackSrc={MEDIA_ASSETS.signatureMugs}
                      alt={
                        content.mediaAlts.signatureMugs ||
                        'Hai ly Bia Tuyết -2°C Halmaek với bọt đá mịn'
                      }
                      loading="eager"
                      className="w-full h-full object-cover object-[70%_center]"
                    />
                    <div
                      ref={mugGlareRef}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-200"
                    />
                  </div>
                </div>

                <div className="relative z-10 h-full flex items-end sm:items-center p-6 pb-7 lg:pl-8">
                  <div className="text-left shrink-0">
                    <div className="font-display font-black italic text-[clamp(2.4rem,4.4vw,3.6rem)] leading-[0.95] text-white drop-shadow-[0_4px_16px_rgba(0,0,0,0.35)]">
                      <span className="block">
                        {t.signature.badgeTitle.replace('-2°C', '').trim()}
                      </span>
                      <span className="block tabular-nums">{tempDisplay}</span>
                    </div>
                    <p className="mt-2 text-[10px] font-bold tracking-[0.14em] uppercase text-white/95 bg-black/25 inline-block px-2.5 py-1 rounded-[3px]">
                      {t.signature.badgeSub}
                    </p>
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

          <ExperienceVideoPlayer
            video={content.experienceVideo}
            placeholderLabel={t.experience.videoPlaceholder}
            language={language}
          />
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
                      { text: `${t.testimonials.headingRed}`, emphasis: true },
                      { text: ` ${t.testimonials.headingEnd}` },
                    ],
                  },
                ]}
              />

              {/* 5 Gold Stars + Shine Sweep */}
              <div
                aria-label="5/5"
                className="testimonial-stars-row relative inline-flex items-center gap-3 mt-3.5 px-3.5 py-2 rounded-full bg-[#191408] border border-[#FFC83D]/30 overflow-hidden"
              >
                <span
                  aria-hidden="true"
                  className="star-shine-bar pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-transparent via-white/35 to-transparent"
                />
                <div className="relative z-10 flex items-center gap-1">
                  {[0, 1, 2, 3, 4].map((starIdx) => (
                    <Star
                      key={starIdx}
                      className="testimonial-hero-star w-4 h-4 sm:w-[18px] sm:h-[18px] fill-[#FFC83D] text-[#FFC83D] drop-shadow-[0_0_8px_rgba(255,200,61,0.4)]"
                    />
                  ))}
                </div>
                <span className="relative z-10 text-[11px] sm:text-xs font-bold tracking-wide text-[#FFE699]">
                  {t.testimonials.ratingCaption}
                </span>
              </div>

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
                  <div className="mt-2.5 flex items-center gap-1" aria-label="5/5">
                    {[0, 1, 2, 3, 4].map((idx) => (
                      <Star key={idx} className="w-3.5 h-3.5 fill-[#FFC83D] text-[#FFC83D]" />
                    ))}
                  </div>
                  <p className="mt-2.5 text-[13px] text-white/90 leading-relaxed">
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
                    content.experienceVideo?.posterUrl || MEDIA_ASSETS.pubInterior,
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
                    { text: t.news.headingRed, emphasis: true },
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

      {/* 9. THÀNH TỰU THƯƠNG HIỆU (4 portrait 3:4 certificates + interactive Lightbox) */}
      <section className="bg-[#0A0A0A] py-16 md:py-22 px-4 border-t border-white/10">
        <div className="max-w-[1200px] mx-auto text-center">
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

          {/* Brand stats (as in the design): 1000+ stores worldwide | store No. 1056 */}
          <div className="achievement-stats mt-10 md:mt-12 flex flex-col md:flex-row items-stretch justify-center gap-10 md:gap-0">
            <div className="achievement-stat md:px-16 lg:px-24 text-center">
              <div
                className="achievement-stat-num font-display font-black text-[#E60012] tabular-nums leading-none text-[clamp(3.6rem,8vw,6.2rem)]"
                data-target="1000"
                data-suffix="+"
              >
                {t.achievements.stat1Value}
              </div>
              <p className="mt-3 font-display font-bold text-[13px] md:text-[14px] uppercase tracking-[0.06em] text-white">
                {t.achievements.stat1Label}
              </p>
            </div>

            <div aria-hidden="true" className="hidden md:block w-px bg-white/20" />

            <div className="achievement-stat md:px-16 lg:px-24 text-center">
              <div
                className="achievement-stat-num font-display font-black text-[#E60012] tabular-nums leading-none text-[clamp(3.6rem,8vw,6.2rem)]"
                data-target="1056"
                data-suffix=""
              >
                {t.achievements.stat2Value}
              </div>
              <p className="mt-3 font-display font-bold text-[13px] md:text-[14px] uppercase tracking-[0.06em] text-white">
                {t.achievements.stat2Label}
              </p>
              <p className="mt-1.5 text-[12px] text-[#9A9A9A]">{t.achievements.stat2Sub}</p>
            </div>
          </div>

          {content.settings.showCertificates && (
          <div className="awards-row mt-10 flex md:grid md:grid-cols-4 gap-6 overflow-x-auto md:overflow-visible snap-x snap-mandatory pb-3 md:pb-0">
            {content.awards.map((award, idx) => {
              const titleText = award.title?.[language] || award.label;
              const captionText = award.caption?.[language] || award.sub;
              return (
                <button
                  key={award.id}
                  type="button"
                  data-cursor="view"
                  onClick={() => setActiveAwardIdx(idx)}
                  className="award-badge-item cert-card-tilt group snap-center shrink-0 w-[235px] sm:w-[250px] md:w-auto flex flex-col text-left bg-[#141414] border border-white/12 hover:border-[#E60012]/65 rounded-[6px] overflow-hidden shadow-[0_14px_34px_rgba(0,0,0,0.45)] hover:shadow-[0_24px_48px_rgba(230,0,18,0.2)] cursor-pointer"
                >
                  <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#1B1B1B]">
                    {award.image ? (
                      <ResilientImage
                        src={award.image}
                        alt={titleText}
                        className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#1C140D] to-[#111]">
                        <Award className="w-12 h-12 text-[#FFC83D] mb-2" />
                        <span className="font-display font-black text-xl text-white tabular-nums">
                          {award.year}
                        </span>
                      </div>
                    )}
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity" />
                    <span className="absolute top-3 right-3 px-2.5 py-0.5 rounded-[4px] bg-black/75 border border-white/15 text-[11px] font-bold text-[#FFC83D] tabular-nums">
                      {award.year}
                    </span>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-display font-bold text-[13.5px] sm:text-[14px] text-white group-hover:text-[#FF8A93] transition-colors line-clamp-2 leading-snug">
                        {titleText}
                      </h3>
                      <p className="mt-1 text-[11.5px] text-[#9E9E9E] line-clamp-2 leading-relaxed">
                        {captionText}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
          )}
        </div>
      </section>

      {/* 10. NEWSLETTER BAR */}
      <NewsletterBar />

      {/* 11. FOOTER */}
      <Footer onNavigate={onNavigate} onOpenBooking={() => onOpenBooking()} />

      {/* Video Lightbox Modal – Bia Tuyết video (Vimeo / YouTube / MP4, editable in /admin > Cài đặt) */}
      <AnimatePresence>
        {videoModalOpen && (
          <div
            className="fixed inset-0 z-[85] flex items-center justify-center p-3 sm:p-6 bg-black/90 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-label={t.signature.watchVideo}
            onClick={() => setVideoModalOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-[1040px] bg-black border border-white/15 rounded-[12px] overflow-hidden shadow-2xl"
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
                {signatureVideo.kind === 'file' ? (
                  <video
                    src={signatureVideo.src}
                    className="absolute inset-0 w-full h-full object-contain"
                    autoPlay
                    loop
                    muted
                    playsInline
                    controls
                  />
                ) : (
                  <iframe
                    src={signatureVideo.src}
                    title={t.signature.watchVideo}
                    className="absolute inset-0 w-full h-full border-0"
                    allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
                    allowFullScreen
                  />
                )}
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

      {/* Certificate Lightbox Modal */}
      <AnimatePresence>
        {activeAward && activeAwardIdx !== null && (
          <div
            onClick={() => setActiveAwardIdx(null)}
            onTouchStart={(e) => {
              touchStartXRef.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              const startX = touchStartXRef.current;
              const endX = e.changedTouches[0]?.clientX ?? null;
              if (startX !== null && endX !== null) {
                const dx = endX - startX;
                if (dx > 45) {
                  setActiveAwardIdx((activeAwardIdx - 1 + awardsCount) % awardsCount);
                } else if (dx < -45) {
                  setActiveAwardIdx((activeAwardIdx + 1) % awardsCount);
                }
              }
              touchStartXRef.current = null;
            }}
            className="fixed inset-0 z-[90] flex items-center justify-center p-4 sm:p-6 bg-black/90 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
          >
            <motion.div
              key={activeAward.id}
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.22 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-[540px] bg-[#121212] border border-white/15 rounded-[12px] overflow-hidden shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setActiveAwardIdx(null)}
                aria-label="Close"
                className="absolute top-3.5 right-3.5 z-30 w-9 h-9 rounded-full bg-black/75 hover:bg-[#E60012] text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              {awardsCount > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveAwardIdx((activeAwardIdx - 1 + awardsCount) % awardsCount)
                    }
                    aria-label="Previous"
                    className="absolute left-3 top-[42%] -translate-y-1/2 z-30 w-10 h-10 rounded-full bg-black/75 hover:bg-[#E60012] border border-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveAwardIdx((activeAwardIdx + 1) % awardsCount)}
                    aria-label="Next"
                    className="absolute right-3 top-[42%] -translate-y-1/2 z-30 w-10 h-10 rounded-full bg-black/75 hover:bg-[#E60012] border border-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}

              <div className="bg-[#0B0B0B] flex items-center justify-center p-4 sm:p-6">
                {activeAward.image ? (
                  <ResilientImage
                    src={activeAward.image}
                    alt={activeAward.title?.[language] || activeAward.label}
                    className="max-h-[65vh] w-auto object-contain rounded-[6px] shadow-xl"
                  />
                ) : (
                  <div className="aspect-[3/4] w-[260px] flex flex-col items-center justify-center bg-[#181818] rounded-[6px]">
                    <Award className="w-16 h-16 text-[#FFC83D] mb-2" />
                    <span className="font-display font-black text-2xl text-white">
                      {activeAward.year}
                    </span>
                  </div>
                )}
              </div>

              <div className="px-6 py-4 border-t border-white/10 bg-[#121212] flex items-start justify-between gap-4">
                <div>
                  <span className="inline-block text-[11px] font-bold text-[#FFC83D] uppercase tracking-widest tabular-nums">
                    {activeAward.year} · {activeAwardIdx + 1} / {awardsCount}
                  </span>
                  <h3 className="mt-1 font-display font-bold text-base sm:text-lg text-white">
                    {activeAward.title?.[language] || activeAward.label}
                  </h3>
                  <p className="mt-1 text-xs sm:text-[13px] text-[#B8B8B8]">
                    {activeAward.caption?.[language] || activeAward.sub}
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
