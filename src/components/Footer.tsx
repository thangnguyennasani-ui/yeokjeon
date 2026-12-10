import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MapPin, Phone, Mail, ExternalLink } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useContent } from '../context/ContentContext';
import { MEDIA_ASSETS } from '../data/brandData';

gsap.registerPlugin(ScrollTrigger);

interface FooterProps {
  onNavigate: (to: string) => void;
  onOpenBooking: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, onOpenBooking }) => {
  const { t } = useLanguage();
  const { content } = useContent();
  const footerRef = useRef<HTMLElement>(null);
  const watermarkRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLButtonElement>(null);
  const [winked, setWinked] = useState(false);

  useEffect(() => {
    const el = logoRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setWinked(true);
          io.disconnect();
        }
      },
      { threshold: 0.4 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !footerRef.current || !watermarkRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        watermarkRef.current,
        { y: 18 },
        {
          y: -18,
          ease: 'none',
          scrollTrigger: {
            trigger: footerRef.current,
            start: 'top bottom',
            end: 'bottom bottom',
            scrub: true,
          },
        }
      );
    }, footerRef);
    return () => ctx.revert();
  }, []);

  const bubbles = [
    { left: '8%', size: 6, dur: '4.2s', delay: '0s' },
    { left: '19%', size: 9, dur: '5.1s', delay: '0.8s' },
    { left: '33%', size: 5, dur: '3.8s', delay: '1.4s' },
    { left: '48%', size: 8, dur: '4.7s', delay: '0.4s' },
    { left: '64%', size: 6, dur: '5.4s', delay: '1.9s' },
    { left: '78%', size: 10, dur: '4.5s', delay: '0.6s' },
    { left: '91%', size: 5, dur: '3.9s', delay: '1.1s' },
  ];

  const tel1 = content.settings.hotline1.replace(/\s+/g, '');
  const tel2 = content.settings.hotline2.replace(/\s+/g, '');

  return (
    <footer
      ref={footerRef}
      className="relative bg-[#070707] text-white pt-14 pb-8 border-t border-white/10 overflow-hidden"
    >
      {/* Beer-foam rising bubbles near top edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 inset-x-0 h-24 overflow-hidden"
      >
        {bubbles.map((b, i) => (
          <span
            key={i}
            className="animate-bubble-rise absolute bottom-0 rounded-full bg-white/15 border border-white/25"
            style={
              {
                left: b.left,
                width: `${b.size}px`,
                height: `${b.size}px`,
                '--bubble-dur': b.dur,
                '--bubble-delay': b.delay,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      {/* Subtle decorative SINCE 1982 watermark texture */}
      <div
        ref={watermarkRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-10 sm:bottom-12 flex justify-center px-3 opacity-[0.045] select-none will-change-transform"
      >
        <div className="font-display font-black text-[clamp(3rem,11.5vw,8.5rem)] tracking-[0.14em] uppercase whitespace-nowrap leading-none text-center">
          {t.footer.watermark || 'SINCE 1982'}
        </div>
      </div>

      <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-white/10">
          {/* Column 1: Logo (with grandma wink bounce) + Tagline */}
          <div className="md:col-span-5 space-y-5">
            <button
              ref={logoRef}
              type="button"
              onClick={() => onNavigate('/')}
              className={`inline-flex focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E60012] cursor-pointer ${
                winked ? 'animate-grandma-wink' : ''
              }`}
            >
              <img
                src={content.media.logoFooter || MEDIA_ASSETS.logoFooter}
                alt={content.mediaAlts.logoFooter || 'Yeokjeon Halmaek Bia Bà Ngoại Logo'}
                className="h-16 w-auto object-contain"
                referrerPolicy="no-referrer"
              />
            </button>

            <p className="text-[13px] leading-relaxed text-[#B8B8B8] max-w-[330px]">
              {t.footer.tagline}
            </p>

            <div className="pt-2 space-y-2 text-[12px] text-[#B8B8B8]">
              <p className="font-display font-bold text-white tracking-wide uppercase">
                {t.footer.contactTitle}
              </p>
              <div className="flex items-start gap-2">
                <Phone className="w-3.5 h-3.5 text-[#E60012] mt-0.5 shrink-0" />
                <span>
                  {t.footer.hotlineLabel}:{' '}
                  <a
                    href={`tel:${tel1}`}
                    className="text-white hover:text-[#E60012] font-semibold tabular-nums"
                  >
                    {content.settings.hotline1}
                  </a>{' '}
                  /{' '}
                  <a
                    href={`tel:${tel2}`}
                    className="text-white hover:text-[#E60012] font-semibold tabular-nums"
                  >
                    {content.settings.hotline2}
                  </a>
                </span>
              </div>
              <div className="flex items-start gap-2">
                <Mail className="w-3.5 h-3.5 text-[#E60012] mt-0.5 shrink-0" />
                <span>
                  {t.footer.emailLabel}:{' '}
                  <a
                    href={`mailto:${content.settings.email}`}
                    className="text-white hover:text-[#E60012] transition-colors"
                  >
                    {content.settings.email}
                  </a>
                </span>
              </div>
              <div className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#E60012] mt-0.5 shrink-0" />
                <div>
                  <span>
                    {t.footer.addressLabel}: {t.footer.addressValue}
                  </span>
                  <div className="mt-1">
                    <a
                      href={content.settings.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#E60012] hover:underline font-semibold"
                    >
                      <span>{t.footer.viewMap}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Column 2: Về chúng tôi */}
          <div className="md:col-span-3 space-y-4">
            <h3 className="text-[14px] font-bold text-white">{t.footer.aboutTitle}</h3>
            <ul className="space-y-2.5 text-[13px] text-[#B8B8B8]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/thuong-hieu')}
                  className="hover:text-white transition-colors text-left cursor-pointer"
                >
                  {t.footer.aboutLinks.story}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/#bia-tuyet')}
                  className="hover:text-white transition-colors text-left cursor-pointer"
                >
                  {t.footer.aboutLinks.iceBeer}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/#trai-nghiem')}
                  className="hover:text-white transition-colors text-left cursor-pointer"
                >
                  {t.footer.aboutLinks.experience}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/#tin-tuc')}
                  className="hover:text-white transition-colors text-left cursor-pointer"
                >
                  {t.footer.aboutLinks.news}
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Dịch vụ + Social icons */}
          <div className="md:col-span-4 space-y-4">
            <h3 className="text-[14px] font-bold text-white">{t.footer.servicesTitle}</h3>
            <ul className="space-y-2.5 text-[13px] text-[#B8B8B8]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/menu')}
                  className="hover:text-white transition-colors text-left cursor-pointer"
                >
                  {t.footer.serviceLinks.menu}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/dat-ban')}
                  className="hover:text-white transition-colors text-left cursor-pointer"
                >
                  {t.footer.serviceLinks.booking}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('/#tin-tuc')}
                  className="hover:text-white transition-colors text-left cursor-pointer"
                >
                  {t.footer.serviceLinks.notices}
                </button>
              </li>
            </ul>

            <div className="flex items-center gap-2.5 pt-2">
              <a
                href={content.settings.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook Halmaek Vietnam"
                className="w-8 h-8 rounded-full bg-[#E60012] hover:bg-[#B3000F] flex items-center justify-center text-white transition-transform duration-200 hover:-translate-y-0.5"
              >
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
                </svg>
              </a>

              <a
                href={content.settings.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube Halmaek"
                className="w-8 h-8 rounded-full bg-[#E60012] hover:bg-[#B3000F] flex items-center justify-center text-white transition-transform duration-200 hover:-translate-y-0.5"
              >
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M21.58 7.19a2.75 2.75 0 0 0-1.94-1.94C17.93 4.78 12 4.78 12 4.78s-5.93 0-7.64.47a2.75 2.75 0 0 0-1.94 1.94C2 8.9 2 12 2 12s0 3.1.42 4.81a2.75 2.75 0 0 0 1.94 1.94c1.71.47 7.64.47 7.64.47s5.93 0 7.64-.47a2.75 2.75 0 0 0 1.94-1.94C22 15.1 22 12 22 12s0-3.1-.42-4.81zM10 15.1V8.9l5.2 3.1L10 15.1z" />
                </svg>
              </a>

              <a
                href={content.settings.zaloUrl}
                aria-label="Zalo Halmaek Booking"
                className="w-8 h-8 rounded-full bg-[#E60012] hover:bg-[#B3000F] flex items-center justify-center text-white text-[9px] font-black tracking-tight transition-transform duration-200 hover:-translate-y-0.5"
              >
                Zalo
              </a>

              <a
                href={content.settings.tiktokUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TikTok Halmaek Vietnam"
                className="w-8 h-8 rounded-full bg-[#E60012] hover:bg-[#B3000F] flex items-center justify-center text-white transition-transform duration-200 hover:-translate-y-0.5"
              >
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M16.6 5.82s.51.5 0 0A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48z" />
                </svg>
              </a>

              <a
                href={content.settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram Halmaek Vietnam"
                className="w-8 h-8 rounded-full bg-[#E60012] hover:bg-[#B3000F] flex items-center justify-center text-white transition-transform duration-200 hover:-translate-y-0.5"
              >
                <svg className="w-3.5 h-3.5 fill-none stroke-current" strokeWidth="2" viewBox="0 0 24 24">
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                </svg>
              </a>
            </div>
          </div>
        </div>

        <div className="pt-6 text-center text-[11px] text-[#8E8E8E]">
          {t.footer.copyright}
        </div>
      </div>
    </footer>
  );
};
