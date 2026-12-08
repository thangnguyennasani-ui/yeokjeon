import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useContent } from '../context/ContentContext';
import { MEDIA_ASSETS } from '../data/brandData';

interface PageTransitionProps {
  phase: 'idle' | 'entering' | 'exiting';
}

/**
 * Red full-screen panel wipes in from bottom, logo flashes in center, wipes out to top (0.8s total).
 */
export const PageTransition: React.FC<PageTransitionProps> = ({ phase }) => {
  const { content } = useContent();

  return (
    <AnimatePresence>
      {phase !== 'idle' && (
        <motion.div
          initial={{ y: '100%' }}
          animate={{ y: phase === 'entering' ? '0%' : '-100%' }}
          exit={{ y: '-100%' }}
          transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[95] bg-[#E60012] flex items-center justify-center pointer-events-none"
          aria-hidden="true"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.86 }}
            animate={{ opacity: phase === 'entering' ? 1 : 0, scale: phase === 'entering' ? 1 : 1.05 }}
            transition={{ duration: 0.22 }}
            className="bg-white rounded-[10px] px-5 py-3 shadow-2xl"
          >
            <img
              src={content.media.logo || MEDIA_ASSETS.logo}
              alt=""
              className="h-11 w-auto object-contain"
              referrerPolicy="no-referrer"
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
