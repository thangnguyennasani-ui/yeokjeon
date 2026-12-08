import React, { useState, useEffect, useRef } from 'react';
import { Globe, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage } from '../context/LanguageContext';
import { useContent } from '../context/ContentContext';
import { Language } from '../i18n/translations';
import { MEDIA_ASSETS } from '../data/brandData';

interface HeaderProps {
  onNavigate: (to: string) => void;
  onOpenBooking: () => void;
  currentPath: string;
}

export const Header: React.FC<HeaderProps> = ({ onNavigate, onOpenBooking, currentPath }) => {
  const { language, setLanguage, t } = useLanguage();
  const { content } = useContent();
  const [visible, setVisible] = useState(true);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isScrollUp, setIsScrollUp] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);
  const [langOpen, setLangOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const lastScrollY = useRef(0);
  const langDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      const currentY = window.scrollY;
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      setScrollPct(docH > 0 ? Math.min(100, Math.max(0, (currentY / docH) * 100)) : 0);
      setIsScrolled(currentY > 10);

      if (currentY <= 80) {
        setVisible(true);
        setIsScrollUp(false);
      } else if (currentY > lastScrollY.current + 6) {
        setVisible(false);
        setIsScrollUp(false);
        setLangOpen(false);
      } else if (currentY < lastScrollY.current - 6) {
        setVisible(true);
        setIsScrollUp(true);
      }
      lastScrollY.current = currentY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (langDropdownRef.current && !langDropdownRef.current.contains(e.target as Node)) {
        setLangOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLinkClick = (to: string) => {
    setMobileMenuOpen(false);
    onNavigate(to);
  };

  const languages: { code: Language; label: string }[] = [
    { code: 'VN', label: 'VN · Tiếng Việt' },
    { code: 'EN', label: 'EN · English' },
    { code: 'CN', label: 'CN · 简体中文' },
  ];

  const navItems = [
    { label: t.nav.brand, to: '/thuong-hieu', match: '/thuong-hieu' },
    { label: t.nav.menu, to: '/menu', match: '/menu' },
    { label: t.nav.media, to: '/#truyen-thong', match: '/#truyen-thong' },
    { label: t.nav.blog, to: '/#tin-tuc', match: '/#tin-tuc' },
  ];

  return (
    <>
      {/* Top 2px Red Scroll Progress Bar */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-[2px] z-[65] pointer-events-none bg-transparent"
      >
        <div
          className="h-full bg-[#E60012] transition-[width] duration-75 ease-out"
          style={{ width: `${scrollPct}%` }}
        />
      </div>

      <header
        className={`fixed top-4 left-0 right-0 z-50 px-4 pointer-events-none transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isScrolled ? 'is-scrolled' : ''
        } ${isScrollUp ? 'is-scroll-up' : ''}`}
        style={{ transform: visible ? 'translate3d(0, 0, 0)' : 'translate3d(0, -120%, 0)' }}
      >
        <div
          className={`mx-auto max-w-[1200px] bg-white/95 backdrop-blur-md border border-[#CDE8FF]/45 text-[#111111] rounded-[8px] px-4 md:px-6 h-[62px] flex items-center justify-between gap-4 pointer-events-auto transition-shadow duration-300 ${
            isScrolled
              ? 'shadow-[0_14px_40px_rgba(0,0,0,0.45)]'
              : 'shadow-[0_8px_24px_rgba(0,0,0,0.22)]'
          }`}
        >
          {/* Left: Official Logo */}
          <button
            type="button"
            onClick={() => handleLinkClick('/')}
            className="flex items-center shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E60012] rounded cursor-pointer"
            aria-label="Halmaek Bia Bà Ngoại Home"
          >
            <img
              src={content.media.logo || MEDIA_ASSETS.logo}
              alt={content.mediaAlts.logo || 'Yeokjeon Halmaek Bia Bà Ngoại Logo'}
              className="h-10 md:h-11 w-auto object-contain"
              referrerPolicy="no-referrer"
            />
          </button>

          {/* Center: Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-8" aria-label="Primary Navigation">
            {navItems.map((item) => {
              const isActive = currentPath === item.match;
              return (
                <button
                  key={item.to}
                  type="button"
                  onClick={() => handleLinkClick(item.to)}
                  className={`relative text-[12px] font-bold tracking-[0.06em] uppercase whitespace-nowrap shrink-0 py-1 transition-colors duration-200 cursor-pointer ${
                    isActive ? 'text-[#E60012]' : 'text-[#1A1A1A] hover:text-[#E60012]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute left-0 right-0 -bottom-0.5 h-[2px] bg-[#E60012]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right: Booking Button + Language Switcher */}
          <div className="flex items-center gap-2.5 md:gap-3 shrink-0">
            <button
              type="button"
              data-magnetic
              onClick={onOpenBooking}
              className="group relative overflow-hidden hidden sm:inline-flex items-center justify-center bg-[#E60012] text-white text-[12px] font-bold px-4 py-2 rounded-[5px] whitespace-nowrap shrink-0 transition-transform duration-200 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
            >
              <span className="absolute inset-0 bg-[#B3000F] -translate-x-full group-hover:translate-x-0 transition-transform duration-300 ease-out" />
              <span className="relative z-10">{t.nav.bookNow}</span>
            </button>

            {/* Language Switcher */}
            <div className="relative" ref={langDropdownRef}>
              <button
                type="button"
                onClick={() => setLangOpen((prev) => !prev)}
                className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#1A1A1A] hover:text-[#E60012] px-2.5 py-2 rounded-[5px] border border-black/10 hover:border-[#E60012]/30 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                aria-expanded={langOpen}
                aria-haspopup="listbox"
              >
                <Globe className="w-3.5 h-3.5 text-[#333333]" />
                <span>{language}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    langOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              <AnimatePresence>
                {langOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.96 }}
                    transition={{ duration: 0.16 }}
                    className="absolute right-0 mt-2 w-40 bg-white rounded-[8px] shadow-[0_14px_34px_rgba(0,0,0,0.3)] border border-black/10 overflow-hidden py-1 z-50"
                    role="listbox"
                  >
                    {languages.map((lang) => (
                      <button
                        key={lang.code}
                        type="button"
                        onClick={() => {
                          setLanguage(lang.code);
                          setLangOpen(false);
                        }}
                        className={`w-full text-left px-3.5 py-2 text-[12px] font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                          language === lang.code
                            ? 'bg-[#E60012]/10 text-[#E60012]'
                            : 'text-[#1A1A1A] hover:bg-neutral-100'
                        }`}
                        role="option"
                        aria-selected={language === lang.code}
                      >
                        <span>{lang.label}</span>
                        {language === lang.code && (
                          <span className="w-1.5 h-1.5 rounded-full bg-[#E60012]" />
                        )}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Morphing Hamburger -> X Mobile Trigger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="lg:hidden inline-flex flex-col items-center justify-center w-10 h-10 rounded-[6px] text-[#111111] hover:bg-neutral-100 transition-colors gap-1.5 cursor-pointer"
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
            >
              <span
                className={`w-5 h-[2px] bg-[#111111] transition-transform duration-300 ${
                  mobileMenuOpen ? 'translate-y-[4px] rotate-45' : ''
                }`}
              />
              <span
                className={`w-5 h-[2px] bg-[#111111] transition-transform duration-300 ${
                  mobileMenuOpen ? '-translate-y-[4px] -rotate-45' : ''
                }`}
              />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Full-Screen Red Overlay Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: '-100%' }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: '-100%' }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-[70] bg-[#E60012] text-white flex flex-col justify-between p-6"
          >
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => handleLinkClick('/')}
                className="bg-white rounded-[8px] px-3 py-1.5"
              >
                <img
                  src={content.media.logo || MEDIA_ASSETS.logo}
                  alt="Halmaek Logo"
                  className="h-9 w-auto object-contain"
                  referrerPolicy="no-referrer"
                />
              </button>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="w-11 h-11 rounded-full bg-black/20 hover:bg-black/35 flex flex-col items-center justify-center transition-colors"
                aria-label="Close menu"
              >
                <span className="w-5 h-[2px] bg-white rotate-45 translate-y-[1px]" />
                <span className="w-5 h-[2px] bg-white -rotate-45 -translate-y-[1px]" />
              </button>
            </div>

            <nav className="flex flex-col gap-5 my-auto" aria-label="Mobile Navigation">
              {navItems.map((item, idx) => (
                <div key={item.to} className="overflow-hidden">
                  <motion.button
                    type="button"
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 + idx * 0.06, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    onClick={() => handleLinkClick(item.to)}
                    className="text-left font-display font-black text-3xl sm:text-4xl uppercase tracking-tight hover:text-black transition-colors"
                  >
                    {item.label}
                  </motion.button>
                </div>
              ))}
            </nav>

            <div className="space-y-4 border-t border-white/20 pt-5">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenBooking();
                }}
                className="w-full bg-white text-[#E60012] font-display font-extrabold uppercase text-sm py-3.5 rounded-[6px] shadow-lg"
              >
                {t.nav.bookNow}
              </button>
              <div className="flex items-center justify-between text-xs font-semibold text-white/85">
                <span>{t.footer.addressValue}</span>
                <span>{content.settings.hotline1}</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
