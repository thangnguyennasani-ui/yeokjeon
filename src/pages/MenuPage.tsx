import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Plus, X, Snowflake, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage } from '../context/LanguageContext';
import { useContent } from '../context/ContentContext';
import { DishItem, MEDIA_ASSETS, MenuCategoryKey } from '../data/brandData';
import { ResilientImage } from '../components/ResilientImage';
import { CtaBanner } from '../components/CtaBanner';
import { NewsletterBar } from '../components/NewsletterBar';
import { Footer } from '../components/Footer';
import { MotionTitle } from '../components/MotionTitle';
import { RichText } from '../components/RichText';

gsap.registerPlugin(ScrollTrigger);

interface MenuPageProps {
  onNavigate: (to: string) => void;
  onOpenBooking: (note?: string) => void;
  preloaderDone?: boolean;
}

type FilterTab = 'all' | MenuCategoryKey;

export const MenuPage: React.FC<MenuPageProps> = ({
  onNavigate,
  onOpenBooking,
  preloaderDone = true,
}) => {
  const { language, t } = useLanguage();
  const { content } = useContent();
  const rootRef = useRef<HTMLDivElement>(null);
  const cylinderTrackRef = useRef<HTMLDivElement>(null);
  const stickyProgressRef = useRef<HTMLDivElement>(null);
  const pairingLayerRef = useRef<HTMLDivElement>(null);

  const [activeCategory, setActiveCategory] = useState<FilterTab>('all');
  const [visibleLimit, setVisibleLimit] = useState(12);
  const [selectedDish, setSelectedDish] = useState<DishItem | null>(null);
  const [showQuickBar, setShowQuickBar] = useState(false);

  // 3D cylinder interaction state (auto-rotate + scroll + pointer drag inertia)
  const cylinderState = useRef({
    autoDeg: 0,
    scrollDeg: 0,
    dragDeg: 0,
    velocity: 0,
    isDragging: false,
    hovered: false,
    lastClientX: 0,
  });

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const ctx = gsap.context(() => {
      // Hero marquee subtle scale-in (1.1 -> 1)
      gsap.fromTo(
        '.menu-hero-marquee-wrap',
        { scale: 1.1 },
        { scale: 1, duration: 1.6, ease: 'power3.out' }
      );

      // Pinned / Sticky Stacking Section: Best of the Best cylinder + Pairing Banner slide-up
      const stickyTl = gsap.timeline({
        scrollTrigger: {
          trigger: '.section-sticky-area',
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
        },
      });

      stickyTl
        .to(
          cylinderState.current,
          {
            scrollDeg: 180,
            ease: 'none',
            duration: 1,
          },
          0
        )
        .to(
          stickyProgressRef.current,
          {
            scaleY: 1,
            ease: 'none',
            duration: 1,
          },
          0
        )
        .fromTo(
          pairingLayerRef.current,
          { yPercent: 100, opacity: 0, visibility: 'hidden' },
          { yPercent: 0, opacity: 1, visibility: 'visible', ease: 'power2.out', duration: 0.55 },
          0.42
        );

      // Pairing bg parallax
      gsap.to('.pairing-bg-parallax', {
        yPercent: 14,
        ease: 'none',
        scrollTrigger: {
          trigger: '.section-sticky-area',
          start: 'center top',
          end: 'bottom bottom',
          scrub: true,
        },
      });

      // Patent 4 cards staggered clip-path reveal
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

    // RAF loop for 3D cylinder rotation + inertia
    let rafId = 0;
    const tick = () => {
      const st = cylinderState.current;
      if (!st.isDragging) {
        if (!st.hovered) {
          st.autoDeg -= 0.15; // ~40s per 360deg at 60fps
        }
        st.dragDeg += st.velocity;
        st.velocity *= 0.93;
      }
      if (cylinderTrackRef.current) {
        const totalY = st.autoDeg + st.scrollDeg + st.dragDeg;
        cylinderTrackRef.current.style.transform = `rotateY(${totalY}deg)`;
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      ctx.revert();
      cancelAnimationFrame(rafId);
    };
  }, []);

  // Show floating mini-category quick bar while inside menu grid
  useEffect(() => {
    const onScroll = () => {
      const menuGridEl = document.getElementById('menu-grid-section');
      if (!menuGridEl) return;
      const rect = menuGridEl.getBoundingClientRect();
      setShowQuickBar(rect.top < 120 && rect.bottom > 280);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const categories: { key: FilterTab; label: string }[] = [
    { key: 'all', label: t.menuPage.categories.all },
    { key: 'main', label: t.menuPage.categories.main },
    { key: 'side', label: t.menuPage.categories.side },
    { key: 'dry', label: t.menuPage.categories.dry },
    { key: 'dessert', label: t.menuPage.categories.dessert },
    { key: 'rice', label: t.menuPage.categories.rice },
    { key: 'drinks', label: t.menuPage.categories.drinks },
  ];

  const visibleDishes = content.dishes.filter((item) => !item.hidden);
  const filteredDishes =
    activeCategory === 'all'
      ? visibleDishes
      : visibleDishes.filter((item) => item.category === activeCategory);
  const displayedDishes = filteredDishes.slice(0, visibleLimit);

  const heroPhotos = content.menuConfig.heroPhotos;
  const bestItems = content.menuConfig.bestCarousel;
  const nItems = Math.max(bestItems.length, 5);
  const itemWidth = 240;
  const radius = Math.round(itemWidth / 2 / Math.tan(Math.PI / nItems)) + 28;

  const handleCategorySwitch = (cat: FilterTab) => {
    setActiveCategory(cat);
    setVisibleLimit(12);
    const el = document.getElementById('menu-grid-section');
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY - 90;
      if (window.scrollY > top + 200) {
        window.scrollTo({ top, behavior: 'smooth' });
      }
    }
  };

  const handleCylinderPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    cylinderState.current.isDragging = true;
    cylinderState.current.lastClientX = e.clientX;
    cylinderState.current.velocity = 0;
  };

  const handleCylinderPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!cylinderState.current.isDragging) return;
    const dx = e.clientX - cylinderState.current.lastClientX;
    cylinderState.current.lastClientX = e.clientX;
    cylinderState.current.dragDeg += dx * 0.35;
    cylinderState.current.velocity = dx * 0.25;
  };

  const handleCylinderPointerUp = () => {
    cylinderState.current.isDragging = false;
  };

  return (
    <div ref={rootRef} className="bg-[#0A0A0A] text-white">
      {/* 1. VISUAL HEADER: 100vh full-screen horizontal infinite marquee of 5 large food photos */}
      <section className="menu-hero-section relative w-full h-screen min-h-[640px] max-h-[1080px] flex items-center justify-center overflow-hidden">
        <div className="menu-hero-marquee-wrap absolute inset-0 overflow-hidden will-change-transform">
          <div className="animate-marquee-slow h-full flex items-stretch gap-3">
            {[...heroPhotos, ...heroPhotos].map((photo, idx) => (
              <div
                key={`${photo.id}-${idx}`}
                className="w-[70vw] sm:w-[42vw] h-full shrink-0 overflow-hidden bg-[#141414]"
              >
                <ResilientImage
                  src={photo.url}
                  fallbackSrc={MEDIA_ASSETS.spicyNoodles}
                  alt={photo.alt}
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Dark gradient overlay on top */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-black/75 via-black/55 to-[#0A0A0A]"
        />

        {/* Centered two-line character-revealed title */}
        <div className="relative z-10 max-w-[1060px] mx-auto px-4 text-center pt-10">
          <p className="text-[11px] font-bold tracking-[0.24em] uppercase text-[#E60012] mb-3">
            YEOKJEON HALMAEK · MENU
          </p>
          <MotionTitle
            as="h1"
            immediate={preloaderDone}
            delayMs={120}
            className="font-black text-[clamp(2.15rem,5vw,4.5rem)] uppercase leading-[1.22] tracking-tight flex flex-col gap-2 sm:gap-3.5"
            lines={[
              {
                className: 'pt-2.5 pb-1.5',
                segments: [{ text: t.menuPage.titleTop, className: 'text-white' }],
              },
              {
                className: 'pt-2.5 pb-3.5',
                segments: [
                  { text: `${t.menuPage.titleBottom} `, className: 'text-white' },
                  {
                    text: t.menuPage.titleHighlight,
                    emphasis: true,
                    className: 'italic',
                    handUnderline: true,
                  },
                ],
              },
            ]}
          />
        </div>
      </section>

      {/* 2 & 3. PINNED STICKY STACKING AREA (250vh): 3D Cylinder Carousel + Pairing Banner */}
      <section className="section-sticky-area relative h-[230vh] bg-[#0D0D0D]">
        <div className="sticky top-0 h-screen w-full overflow-hidden flex items-center justify-center">
          {/* Slim red scroll progress line on the left */}
          <div
            aria-hidden="true"
            className="hidden sm:block absolute left-5 top-1/4 bottom-1/4 w-[2px] bg-white/15 z-30"
          >
            <div
              ref={stickyProgressRef}
              className="w-full h-full bg-[#E60012] origin-top"
              style={{ transform: 'scaleY(0)' }}
            />
          </div>

          {/* LAYER 1: BEST OF THE BEST 3D CYLINDER */}
          <div className="relative z-10 w-full max-w-[1200px] mx-auto px-4 flex flex-col items-center">
            <div className="text-center mb-8 sm:mb-12">
              <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#E60012]">
                {t.menuPage.bestEyebrow}
              </p>
              <MotionTitle
                as="h2"
                className="mt-2 font-black text-[clamp(1.85rem,3.6vw,2.9rem)] uppercase tracking-tight text-white"
                lines={[{ segments: [{ text: t.menuPage.bestTitle }] }]}
              />
              <p className="mt-2 text-[13px] sm:text-[14px] text-[#B8B8B8] max-w-[520px] mx-auto">
                {t.menuPage.bestDesc}
              </p>
            </div>

            {/* Desktop 3D Perspective Cylinder */}
            <div
              data-cursor="drag"
              onMouseEnter={() => {
                cylinderState.current.hovered = true;
              }}
              onMouseLeave={() => {
                cylinderState.current.hovered = false;
                handleCylinderPointerUp();
              }}
              onPointerDown={handleCylinderPointerDown}
              onPointerMove={handleCylinderPointerMove}
              onPointerUp={handleCylinderPointerUp}
              className="hidden md:flex relative w-full h-[340px] items-center justify-center select-none cursor-grab active:cursor-grabbing"
              style={{ perspective: '1800px' }}
            >
              {/* Red glow under cylinder */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 w-[520px] h-16 bg-[#E60012]/30 blur-2xl rounded-full"
              />

              <div
                ref={cylinderTrackRef}
                className="relative w-[240px] h-[290px]"
                style={{ transformStyle: 'preserve-3d' }}
              >
                {bestItems.map((item, idx) => {
                  const angle = (idx * 360) / bestItems.length;
                  const linkedDish =
                    visibleDishes.find((d) => d.id === item.dishId) || visibleDishes[0];
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        if (linkedDish) setSelectedDish(linkedDish);
                      }}
                      className="group absolute inset-0 rounded-[16px] overflow-hidden border border-white/15 bg-[#151515] shadow-2xl text-left cursor-pointer"
                      style={{
                        transform: `rotateY(${angle}deg) translateZ(${radius}px)`,
                        backfaceVisibility: 'hidden',
                      }}
                    >
                      <ResilientImage
                        src={item.url}
                        fallbackSrc={MEDIA_ASSETS.spicyNoodles}
                        alt={item.title[language]}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
                      <div className="absolute bottom-3.5 left-3.5 right-3.5">
                        <p className="text-[10px] font-bold text-[#E60012] tracking-wider">
                          {item.krName}
                        </p>
                        <h3 className="font-display font-bold text-[14px] text-white line-clamp-2 mt-0.5">
                          {item.title[language]}
                        </h3>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Mobile fallback swipeable slider */}
            <div className="md:hidden w-full overflow-x-auto flex gap-3.5 pb-4 snap-x snap-mandatory">
              {bestItems.map((item) => {
                const linkedDish =
                  visibleDishes.find((d) => d.id === item.dishId) || visibleDishes[0];
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      if (linkedDish) setSelectedDish(linkedDish);
                    }}
                    className="snap-center shrink-0 w-[220px] aspect-[4/5] rounded-[16px] overflow-hidden border border-white/15 bg-[#151515] relative text-left"
                  >
                    <ResilientImage
                      src={item.url}
                      fallbackSrc={MEDIA_ASSETS.spicyNoodles}
                      alt={item.title[language]}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
                    <div className="absolute bottom-3 left-3 right-3">
                      <p className="text-[10px] font-bold text-[#E60012]">{item.krName}</p>
                      <h3 className="font-display font-bold text-[13px] text-white line-clamp-2">
                        {item.title[language]}
                      </h3>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* LAYER 2: PAIRING BANNER sliding up to cover the pinned section */}
          <div
            ref={pairingLayerRef}
            className="absolute inset-0 z-20 flex items-center justify-center overflow-hidden bg-[#0A0A0A]"
            style={{ visibility: 'hidden', opacity: 0 }}
          >
            <div className="pairing-bg-parallax absolute inset-0 -top-16 -bottom-16">
              <ResilientImage
                src={content.media.pairingBanner || MEDIA_ASSETS.pubInterior}
                fallbackSrc={MEDIA_ASSETS.pubInterior}
                alt={content.mediaAlts.pairingBanner || 'Halmaek Pairing Banner'}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="absolute inset-0 bg-black/72" />
            <div className="relative z-10 max-w-[780px] mx-auto px-4 text-center">
              <MotionTitle
                as="h2"
                className="font-black text-[clamp(1.9rem,3.8vw,3.1rem)] uppercase leading-[1.1] tracking-tight text-white"
                lines={[
                  { segments: [{ text: t.menuPage.pairingTitle1, className: 'text-white' }] },
                  {
                    segments: [
                      { text: t.menuPage.pairingTitle2, emphasis: true, handUnderline: true },
                    ],
                  },
                ]}
              />
              <p className="mt-4 text-[13.5px] sm:text-[15px] text-white/85 max-w-[540px] mx-auto leading-relaxed">
                <RichText text={t.menuPage.pairingDesc} />
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. THỰC ĐƠN HALMAEK with Sticky Category Tabs & Circular Dark-Plate Dish Cards */}
      <section id="menu-grid-section" className="relative py-16 md:py-24 px-4 bg-[#0A0A0A]">
        <div className="max-w-[1200px] mx-auto">
          <div className="text-center mb-8">
            <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#E60012]">
              {t.menuPage.menuEyebrow}
            </p>
            <MotionTitle
              as="h2"
              className="mt-2 font-black text-[clamp(1.85rem,3.5vw,2.85rem)] uppercase tracking-tight"
              lines={[
                {
                  segments: [
                    { text: `${t.menuPage.menuHeadingWhite} ` },
                    { text: t.menuPage.menuHeadingRed, emphasis: true, handUnderline: true },
                  ],
                },
              ]}
            />
          </div>

          <div className="sticky top-[82px] z-30 bg-[#0A0A0A]/92 backdrop-blur-md border-b border-white/10 py-3 mb-10">
            <div className="flex items-center justify-start md:justify-center gap-2 sm:gap-4 overflow-x-auto pb-1">
              {categories.map((cat) => {
                const active = activeCategory === cat.key;
                return (
                  <button
                    key={cat.key}
                    type="button"
                    onClick={() => handleCategorySwitch(cat.key)}
                    className={`relative px-3 py-2 text-[12px] sm:text-[13px] font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active ? 'text-[#E60012]' : 'text-[#999999] hover:text-white'
                    }`}
                  >
                    <span>{cat.label}</span>
                    {active && (
                      <motion.span
                        layoutId="menuTabUnderline"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute left-2 right-2 -bottom-0.5 h-[2.5px] bg-[#E60012] rounded-full"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <motion.div
            layout
            className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 sm:gap-x-6 gap-y-10"
          >
            <AnimatePresence mode="popLayout">
              {displayedDishes.map((dish, idx) => (
                <motion.div
                  layout
                  key={dish.id}
                  initial={{ opacity: 0, scale: 0.95, y: 40 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.92, y: 20 }}
                  transition={{ duration: 0.32, delay: Math.min(idx * 0.05, 0.35) }}
                  onClick={() => setSelectedDish(dish)}
                  data-cursor="view"
                  className="group flex flex-col items-center text-center cursor-pointer"
                >
                  <div className="relative w-[160px] h-[160px] sm:w-[210px] sm:h-[210px] flex items-center justify-center">
                    <div
                      aria-hidden="true"
                      className="absolute inset-2 rounded-full bg-[#E60012]/20 blur-xl opacity-55 group-hover:opacity-95 transition-opacity duration-300"
                    />
                    {/* Steam wisps for hot food dishes */}
                    {dish.category !== 'drinks' && dish.category !== 'dessert' && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-2 inset-x-0 flex justify-center gap-4 z-10"
                      >
                        <span className="steam-wisp-1 opacity-0 w-7 h-10 rounded-full bg-white/30 blur-lg" />
                        <span className="steam-wisp-2 opacity-0 w-8 h-12 rounded-full bg-white/25 blur-lg" />
                      </div>
                    )}

                    <div className="relative w-[144px] h-[144px] sm:w-[188px] sm:h-[188px] rounded-full p-2 sm:p-2.5 bg-gradient-to-br from-[#232323] to-[#0D0D0D] border border-white/15 shadow-[0_14px_34px_rgba(0,0,0,0.65)] transition-transform duration-300 ease-out group-hover:rotate-[8deg] group-hover:scale-[1.06]">
                      <div className="w-full h-full rounded-full overflow-hidden">
                        <ResilientImage
                          src={dish.image}
                          fallbackSrc={MEDIA_ASSETS.spicyNoodles}
                          alt={dish.names[language]}
                          className="w-full h-full object-cover"
                          style={{ objectPosition: dish.objectPos || 'center center' }}
                        />
                      </div>
                    </div>

                    <span className="absolute bottom-2 right-2 sm:bottom-3 sm:right-3 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#E60012] text-white flex items-center justify-center shadow-lg opacity-0 scale-75 group-hover:opacity-100 group-hover:scale-100 transition-all duration-200">
                      <Plus className="w-4 h-4" />
                    </span>
                  </div>

                  <h3 className="mt-3 font-display font-extrabold text-[14px] sm:text-[15px] text-white group-hover:text-[#E60012] group-hover:-translate-y-0.5 transition-all px-2">
                    {dish.names[language]}
                  </h3>
                  <p className="text-[11px] text-[#9A9A9A] mt-0.5">{dish.krName}</p>
                  <p className="text-[13px] font-bold text-[#E60012] mt-1 tabular-nums">
                    {dish.price}
                  </p>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>

          {filteredDishes.length > visibleLimit && (
            <div className="mt-10 text-center">
              <button
                type="button"
                onClick={() => setVisibleLimit((prev) => prev + 12)}
                className="border border-white/25 hover:border-[#E60012] hover:bg-[#E60012] text-white font-display font-bold text-xs uppercase px-7 py-3 rounded-[5px] transition-colors cursor-pointer"
              >
                {language === 'VN' ? 'Xem thêm món' : language === 'CN' ? '查看更多菜品' : 'Load more dishes'}
              </button>
            </div>
          )}
        </div>

        {/* Floating mini-category quick bar */}
        <AnimatePresence>
          {showQuickBar && (
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 24 }}
              className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 hidden md:flex items-center gap-1.5 bg-[#141414]/95 border border-white/15 backdrop-blur-md rounded-full px-3 py-1.5 shadow-[0_12px_32px_rgba(0,0,0,0.7)]"
            >
              {categories.map((cat) => (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => handleCategorySwitch(cat.key)}
                  className={`px-3 py-1 rounded-full text-[11px] font-bold whitespace-nowrap transition-colors cursor-pointer ${
                    activeCategory === cat.key
                      ? 'bg-[#E60012] text-white'
                      : 'text-[#B8B8B8] hover:text-white'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* 5. BIA TUYẾT – KHÁC BIỆT TỪ TỪNG GIỌT (4 patent images row with staggered clip-path reveal + mobile swipe) */}
      <section className="py-16 md:py-24 bg-noise-black border-t border-white/10 overflow-hidden">
        <div className="max-w-[1200px] mx-auto px-4">
          <div className="text-center mb-10">
            <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#E60012] inline-flex items-center gap-1.5">
              <Snowflake className="w-3.5 h-3.5" />
              <span>{t.menuPage.patentEyebrow}</span>
            </p>
            <MotionTitle
              as="h2"
              className="mt-2 font-black text-[clamp(1.75rem,3.4vw,2.75rem)] uppercase tracking-tight text-white"
              lines={[{ segments: [{ text: t.menuPage.patentHeading }] }]}
            />
            <p className="mt-1 text-[13px] font-bold uppercase tracking-wider text-[#E60012]">
              {t.menuPage.patentSub}
            </p>
            <p className="mt-3 text-[13px] sm:text-[14px] text-[#B8B8B8] max-w-[620px] mx-auto leading-relaxed">
              <RichText text={t.menuPage.patentDesc} />
            </p>
          </div>

          <div className="patent-cards-row flex md:grid md:grid-cols-4 gap-4 overflow-x-auto md:overflow-visible snap-x snap-mandatory pb-2">
            {content.menuConfig.patentFeatures.map((card) => (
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

      {/* Dish Detail Modal */}
      <AnimatePresence>
        {selectedDish && (
          <div
            className="fixed inset-0 z-[85] flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.93, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.93, y: 16 }}
              className="relative w-full max-w-[540px] bg-[#121212] border border-white/15 rounded-[12px] overflow-hidden shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setSelectedDish(null)}
                className="absolute top-3.5 right-3.5 z-20 w-9 h-9 rounded-full bg-black/75 hover:bg-[#E60012] text-white flex items-center justify-center transition-colors cursor-pointer"
                aria-label={t.menuPage.dishCloseBtn}
              >
                <X className="w-4 h-4" />
              </button>

              <div className="aspect-[16/10] w-full overflow-hidden bg-[#1A1A1A]">
                <ResilientImage
                  src={selectedDish.image}
                  fallbackSrc={MEDIA_ASSETS.spicyNoodles}
                  alt={selectedDish.names[language]}
                  className="w-full h-full object-cover"
                  style={{ objectPosition: selectedDish.objectPos || 'center center' }}
                />
              </div>

              <div className="p-6 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold tracking-widest uppercase text-[#E60012]">
                    {selectedDish.krName}
                  </span>
                  {selectedDish.isBest && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-300">
                      <Sparkles className="w-3 h-3" />
                      <span>BEST SELLER</span>
                    </span>
                  )}
                </div>

                <h3 className="font-display font-black text-2xl uppercase text-white">
                  {selectedDish.names[language]}
                </h3>

                <p className="text-[14px] text-[#CCCCCC] leading-relaxed">
                  <RichText text={selectedDish.descriptions[language]} />
                </p>

                <div className="pt-2 flex items-baseline justify-between border-t border-white/10">
                  <div>
                    <div className="font-display font-black text-2xl text-[#E60012] tabular-nums">
                      {selectedDish.price}
                    </div>
                    <div className="text-[11px] text-[#8E8E8E]">{t.menuPage.priceNote}</div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      const dishName = selectedDish.names[language];
                      setSelectedDish(null);
                      onOpenBooking(`Món muốn thưởng thức: ${dishName}`);
                    }}
                    className="bg-[#E60012] hover:bg-[#B3000F] text-white font-display font-bold text-[12px] uppercase px-5 py-2.5 rounded-[5px] transition-colors cursor-pointer"
                  >
                    {t.menuPage.dishOrderBtn}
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
