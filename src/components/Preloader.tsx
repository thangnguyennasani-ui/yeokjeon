import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useContent } from '../context/ContentContext';
import { MEDIA_ASSETS } from '../data/brandData';

interface PreloaderProps {
  onComplete?: () => void;
}

export const Preloader: React.FC<PreloaderProps> = ({ onComplete }) => {
  const { content } = useContent();
  const [phase, setPhase] = useState<'loading' | 'splitting' | 'done'>(() => {
    if (typeof window !== 'undefined') {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) return 'done';
    }
    return 'loading';
  });
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (phase === 'done') {
      onComplete?.();
      return;
    }
    if (phase !== 'loading') return;

    const start = performance.now();
    const duration = 900;

    let rafId: number;
    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(pct);
      if (elapsed < duration) {
        rafId = requestAnimationFrame(tick);
      } else {
        setPhase('splitting');
        setTimeout(() => {
          setPhase('done');
          onComplete?.();
        }, 650);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [phase, onComplete]);

  if (phase === 'done') return null;

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-[100] pointer-events-none overflow-hidden"
        aria-hidden="true"
      >
        {/* Left curtain panel */}
        <motion.div
          initial={{ x: '0%' }}
          animate={{ x: phase === 'splitting' ? '-100%' : '0%' }}
          transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-y-0 left-0 w-1/2 bg-[#0A0A0A]"
        />
        {/* Right curtain panel */}
        <motion.div
          initial={{ x: '0%' }}
          animate={{ x: phase === 'splitting' ? '100%' : '0%' }}
          transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-y-0 right-0 w-1/2 bg-[#0A0A0A]"
        />

        {/* Center Logo + Percent Counter */}
        <motion.div
          animate={{
            opacity: phase === 'splitting' ? 0 : 1,
            scale: phase === 'splitting' ? 0.94 : 1,
          }}
          transition={{ duration: 0.25 }}
          className="relative z-10 h-full flex flex-col items-center justify-center px-6"
        >
          <div className="animate-grandma-wink bg-white rounded-[10px] px-5 py-3 shadow-2xl mb-6">
            <img
              src={content.media.logo || MEDIA_ASSETS.logo}
              alt="Halmaek Logo"
              className="h-12 w-auto object-contain"
              referrerPolicy="no-referrer"
            />
          </div>

          <div className="w-52 h-[3px] bg-white/15 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#E60012] transition-all duration-75 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="mt-2.5 font-display font-extrabold text-[12px] tracking-[0.2em] text-white/80 tabular-nums">
            {progress}%
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
