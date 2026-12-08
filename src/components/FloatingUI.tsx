import React, { useEffect, useState } from 'react';
import { Phone, CalendarCheck, ArrowUp } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage } from '../context/LanguageContext';
import { useContent } from '../context/ContentContext';

interface FloatingUIProps {
  onOpenBooking: () => void;
  onScrollToTop: () => void;
}

export const FloatingUI: React.FC<FloatingUIProps> = ({ onOpenBooking, onScrollToTop }) => {
  const { t } = useLanguage();
  const { content } = useContent();
  const [showTop, setShowTop] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      setShowTop(y > window.innerHeight * 0.75);
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(docH > 0 ? Math.min(1, Math.max(0, y / docH)) : 0);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const radius = 20;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);
  const tel1 = content.settings.hotline1.replace(/\s+/g, '');

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2.5 pointer-events-none">
      {/* TOP button with circular SVG scroll-progress ring */}
      <AnimatePresence>
        {showTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0.75, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.75, y: 16 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            type="button"
            onClick={onScrollToTop}
            aria-label="Scroll to top"
            className="pointer-events-auto relative w-12 h-12 rounded-full bg-[#141414]/95 hover:bg-[#1D1D1D] text-white shadow-[0_8px_24px_rgba(0,0,0,0.45)] flex flex-col items-center justify-center transition-colors cursor-pointer"
          >
            <svg
              className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none"
              viewBox="0 0 48 48"
              aria-hidden="true"
            >
              <circle
                cx="24"
                cy="24"
                r={radius}
                fill="none"
                stroke="rgba(255,255,255,0.16)"
                strokeWidth="2.5"
              />
              <circle
                cx="24"
                cy="24"
                r={radius}
                fill="none"
                stroke="#E60012"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
              />
            </svg>
            <ArrowUp className="w-3.5 h-3.5 relative z-10" />
            <span className="font-display font-black text-[8px] tracking-wider leading-none mt-0.5 relative z-10">
              {t.floating.topLabel}
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Staggered Booking + Hotline quick bar */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.35 }}
        className="flex items-center gap-2 pointer-events-auto"
      >
        <button
          type="button"
          data-magnetic
          onClick={onOpenBooking}
          className="h-11 px-3.5 rounded-full bg-[#141414]/95 hover:bg-black text-white border border-white/20 shadow-[0_8px_24px_rgba(0,0,0,0.45)] flex items-center gap-2 text-[12px] font-bold transition-transform duration-200 hover:-translate-y-0.5 cursor-pointer"
          aria-label={t.floating.bookingLabel}
        >
          <CalendarCheck className="w-4 h-4 text-[#E60012]" />
          <span className="hidden sm:inline whitespace-nowrap">{t.floating.bookingLabel}</span>
        </button>

        <a
          href={`tel:${tel1}`}
          data-magnetic
          className="h-11 px-4 rounded-full bg-[#E60012] hover:bg-[#B3000F] text-white shadow-[0_10px_28px_rgba(230,0,18,0.45)] flex items-center gap-2 text-[12px] font-bold transition-transform duration-200 hover:-translate-y-0.5 tabular-nums"
        >
          <Phone className="w-3.5 h-3.5 fill-current shrink-0" />
          <span className="whitespace-nowrap">{t.floating.hotlineLabel}</span>
        </a>
      </motion.div>
    </div>
  );
};
