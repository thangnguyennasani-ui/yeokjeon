import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage } from '../context/LanguageContext';
import { useContent } from '../context/ContentContext';
import { MEDIA_ASSETS } from '../data/brandData';
import { ResilientImage } from './ResilientImage';

interface EntrancePopupProps {
  onOpenBooking: () => void;
}

const DISMISS_KEY = 'halmaek_popup_dismissed_until';

export const EntrancePopup: React.FC<EntrancePopupProps> = ({ onOpenBooking }) => {
  const { t } = useLanguage();
  const { content } = useContent();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!content.settings.popupEnabled) {
      setOpen(false);
      return;
    }
    try {
      const dismissedUntil = Number(localStorage.getItem(DISMISS_KEY) || '0');
      if (Date.now() < dismissedUntil) {
        return;
      }
    } catch {
      // ignore
    }

    const timer = setTimeout(() => {
      setOpen(true);
    }, 10500);

    return () => clearTimeout(timer);
  }, [content.settings.popupEnabled]);

  const handleDismissToday = () => {
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now() + 24 * 60 * 60 * 1000));
    } catch {
      // ignore
    }
    setOpen(false);
  };

  const handleActionClick = () => {
    setOpen(false);
    const link = content.settings.popupLink?.trim();
    if (link) {
      if (link.startsWith('http') || link.startsWith('tel:')) {
        window.open(link, '_blank', 'noopener,noreferrer');
      } else {
        onOpenBooking();
      }
      return;
    }
    onOpenBooking();
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={t.popup.title}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 20 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-[440px] bg-[#121212] border border-white/15 rounded-[12px] overflow-hidden shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-black/60 hover:bg-[#E60012] text-white flex items-center justify-center transition-colors cursor-pointer"
              aria-label={t.popup.close}
            >
              <X className="w-4 h-4" />
            </button>

            <div className="relative h-56 overflow-hidden">
              <ResilientImage
                src={content.media.popupImage || MEDIA_ASSETS.signatureMugs}
                fallbackSrc={MEDIA_ASSETS.signatureMugs}
                alt={content.mediaAlts.popupImage || 'Bia Tuyết Halmaek -2°C'}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#121212] via-transparent to-black/30" />
            </div>

            <div className="px-6 pb-5 pt-2 text-center">
              <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#E60012]">
                {t.popup.eyebrow}
              </p>
              <h3 className="font-display font-black text-xl uppercase text-white mt-1 text-balance">
                {t.popup.title}
              </h3>
              <p className="text-[12px] text-[#B8B8B8] mt-2 leading-relaxed">
                {t.popup.subtitle}
              </p>

              <button
                type="button"
                onClick={handleActionClick}
                className="mt-4 w-full bg-[#E60012] hover:bg-[#B3000F] text-white font-display font-bold text-[12px] uppercase tracking-wider py-3 rounded-[6px] transition-colors cursor-pointer"
              >
                {t.popup.cta}
              </button>

              <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-[#B8B8B8]">
                <button
                  type="button"
                  onClick={handleDismissToday}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  {t.popup.dismissToday}
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="hover:text-white transition-colors font-semibold cursor-pointer"
                >
                  {t.popup.close}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
