import React, { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';

export const CustomCursor: React.FC = () => {
  const { language } = useLanguage();
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [cursorMode, setCursorMode] = useState<
    'default' | 'pointer' | 'view' | 'drag' | 'select' | 'play' | 'pause'
  >('default');
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!isFinePointer || reduced) return;

    setEnabled(true);
    document.body.classList.add('has-custom-cursor');

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let rafId: number;
    let activeMagneticEl: HTMLElement | null = null;

    const handleMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      setVisible(true);

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
      }

      const target = e.target as HTMLElement | null;
      if (target) {
        if (target.closest('[data-cursor="pause"]')) {
          setCursorMode('pause');
        } else if (target.closest('[data-cursor="play"]')) {
          setCursorMode('play');
        } else if (target.closest('[data-cursor="select"]')) {
          setCursorMode('select');
        } else if (target.closest('[data-cursor="drag"]')) {
          setCursorMode('drag');
        } else if (target.closest('[data-cursor="view"]')) {
          setCursorMode('view');
        } else if (target.closest('a, button, input, select, textarea, [role="button"]')) {
          setCursorMode('pointer');
        } else {
          setCursorMode('default');
        }

        // Subtle magnetic pull on interactive buttons within 60px
        const btn = target.closest('button[data-magnetic], a[data-magnetic]') as HTMLElement | null;
        if (activeMagneticEl && activeMagneticEl !== btn) {
          activeMagneticEl.style.transform = '';
          activeMagneticEl = null;
        }
        if (btn) {
          const rect = btn.getBoundingClientRect();
          const cx = rect.left + rect.width / 2;
          const cy = rect.top + rect.height / 2;
          const dx = mouseX - cx;
          const dy = mouseY - cy;
          const dist = Math.hypot(dx, dy);
          if (dist < 60) {
            btn.style.transform = `translate3d(${dx * 0.2}px, ${dy * 0.2}px, 0)`;
            activeMagneticEl = btn;
          }
        }
      }
    };

    const handleMouseLeave = () => {
      setVisible(false);
      if (activeMagneticEl) {
        activeMagneticEl.style.transform = '';
        activeMagneticEl = null;
      }
    };

    const render = () => {
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      }
      rafId = requestAnimationFrame(render);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);
    rafId = requestAnimationFrame(render);

    return () => {
      document.body.classList.remove('has-custom-cursor');
      if (activeMagneticEl) {
        activeMagneticEl.style.transform = '';
        activeMagneticEl = null;
      }
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      cancelAnimationFrame(rafId);
    };
  }, []);

  if (!enabled || !visible) return null;

  const viewLabel = language === 'VN' ? 'XEM' : language === 'KR' ? '보기' : 'VIEW';
  const dragLabel = language === 'VN' ? 'KÉO' : language === 'KR' ? '드래그' : 'DRAG';
  const selectLabel = language === 'VN' ? 'CHỌN' : language === 'KR' ? '선택' : 'SELECT';
  const playLabel = 'PLAY';
  const pauseLabel = 'PAUSE';
  const badgeActive =
    cursorMode === 'view' ||
    cursorMode === 'drag' ||
    cursorMode === 'select' ||
    cursorMode === 'play' ||
    cursorMode === 'pause';

  return (
    <div className="pointer-events-none fixed inset-0 z-[90] overflow-hidden" aria-hidden="true">
      <div
        ref={dotRef}
        className={`fixed top-0 left-0 -ml-1.5 -mt-1.5 w-3 h-3 rounded-full bg-[#E60012] transition-opacity duration-150 ${
          badgeActive ? 'opacity-0' : 'opacity-100'
        }`}
      />
      <div
        ref={ringRef}
        className={`fixed top-0 left-0 flex items-center justify-center rounded-full border transition-[width,height,margin,background-color,border-color] duration-200 ${
          badgeActive
            ? '-ml-8 -mt-8 w-16 h-16 bg-[#E60012]/90 border-[#E60012] text-white shadow-lg'
            : cursorMode === 'pointer'
            ? '-ml-5 -mt-5 w-10 h-10 border-[#E60012] bg-[#E60012]/15'
            : '-ml-4 -mt-4 w-8 h-8 border-[#E60012]/60 bg-transparent'
        }`}
      >
        {cursorMode === 'view' && (
          <span className="font-display font-black text-[10px] tracking-[0.14em] uppercase">
            {viewLabel}
          </span>
        )}
        {cursorMode === 'drag' && (
          <span className="font-display font-black text-[10px] tracking-[0.14em] uppercase">
            {dragLabel}
          </span>
        )}
        {cursorMode === 'select' && (
          <span className="font-display font-black text-[10px] tracking-[0.14em] uppercase">
            {selectLabel}
          </span>
        )}
        {cursorMode === 'play' && (
          <span className="font-display font-black text-[10px] tracking-[0.14em] uppercase">
            {playLabel}
          </span>
        )}
        {cursorMode === 'pause' && (
          <span className="font-display font-black text-[10px] tracking-[0.14em] uppercase">
            {pauseLabel}
          </span>
        )}
      </div>
    </div>
  );
};
