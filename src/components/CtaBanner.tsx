import { HangulWordmark } from './HangulWordmark';
import React, { useRef, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { MotionTitle } from './MotionTitle';
import { RichText } from './RichText';

interface CtaBannerProps {
  onNavigate: (to: string) => void;
  onOpenBooking: () => void;
}

const MagneticButton: React.FC<{
  children: React.ReactNode;
  onClick: () => void;
  className: string;
}> = ({ children, onClick, className }) => {
  const ref = useRef<HTMLButtonElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left - rect.width / 2) * 0.22;
    const y = (e.clientY - rect.top - rect.height / 2) * 0.22;
    setOffset({ x, y });
  };

  return (
    <button
      ref={ref}
      type="button"
      data-magnetic
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setOffset({ x: 0, y: 0 })}
      style={{
        transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
      }}
      className={`transition-transform duration-200 ease-out cursor-pointer ${className}`}
    >
      {children}
    </button>
  );
};

export const CtaBanner: React.FC<CtaBannerProps> = ({ onNavigate, onOpenBooking }) => {
  const { t } = useLanguage();

  return (
    <section
      className="relative w-full overflow-hidden py-16 md:py-20 px-4"
      style={{
        background:
          'linear-gradient(135deg, #690009 0%, #B3000F 38%, #E60012 70%, #8A000C 100%)',
      }}
    >
      {/* Giant faded Korean background text with parallax */}
      <div
        aria-hidden="true"
        className="cta-bg-korean pointer-events-none absolute inset-x-0 -bottom-4 flex justify-center items-end select-none overflow-hidden"
      >
        <HangulWordmark
          variant="solid"
          className="w-[min(94vw,1240px)] h-auto text-white/[0.11] translate-y-[6%]"
        />
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.12),transparent_48%)]"
      />

      <div className="relative z-10 max-w-[1200px] mx-auto text-center">
        <p className="text-[11px] font-bold tracking-[0.22em] uppercase text-white/85 mb-2">
          {t.cta.eyebrow}
        </p>

        <MotionTitle
          as="h2"
          lines={[{ segments: [{ text: t.cta.heading }] }]}
          className="font-black text-[clamp(1.75rem,3.4vw,2.75rem)] uppercase tracking-tight text-white mb-2.5 text-balance"
        />

        <p className="text-[13px] md:text-[14px] text-white/90 max-w-[540px] mx-auto mb-7">
          <RichText text={t.cta.description} emClassName="not-italic text-white underline" />
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <MagneticButton
            onClick={() => onNavigate('/menu')}
            className="bg-white hover:bg-neutral-100 text-[#111111] font-display font-black text-[12px] tracking-[0.06em] uppercase px-7 py-2.5 rounded-[4px] shadow-md whitespace-nowrap"
          >
            {t.cta.menuBtn}
          </MagneticButton>

          <MagneticButton
            onClick={onOpenBooking}
            className="bg-[#0D0D0D] hover:bg-black text-white font-display font-black text-[12px] tracking-[0.06em] uppercase px-7 py-2.5 rounded-[4px] shadow-md whitespace-nowrap"
          >
            {t.cta.bookBtn}
          </MagneticButton>
        </div>
      </div>
    </section>
  );
};
