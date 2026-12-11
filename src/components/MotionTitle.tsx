import React, { useEffect, useRef, useState } from 'react';

export interface TitleSegment {
  text: string;
  emphasis?: boolean;
  className?: string;
  handUnderline?: boolean;
}

export interface MotionTitleLine {
  segments: TitleSegment[];
  className?: string;
}

interface MotionTitleProps {
  as?: 'h1' | 'h2' | 'h3';
  lines: MotionTitleLine[];
  className?: string;
  /** Optional delay before triggering when immediate=true (e.g. after preloader) */
  immediate?: boolean;
  delayMs?: number;
  emClassName?: string;
}

/**
 * Character-by-character title reveal ("motion-title").
 * Splits lines into characters inside overflow-hidden masks with 50ms stagger (capped at ~1s)
 * and easing cubic-bezier(0.22, 1, 0.36, 1). Preserves full aria-label accessibility.
 */
export const MotionTitle: React.FC<MotionTitleProps> = ({
  as = 'h2',
  lines,
  className = '',
  immediate = false,
  delayMs = 0,
  emClassName = 'not-italic text-[#E60012]',
}) => {
  const ref = useRef<HTMLHeadingElement>(null);
  const [played, setPlayed] = useState(false);

  const fullText = lines
    .map((line) => line.segments.map((s) => s.text).join(''))
    .join(' ');

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setPlayed(true);
      return;
    }

    if (immediate) {
      const t = setTimeout(() => setPlayed(true), delayMs);
      return () => clearTimeout(t);
    }

    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setPlayed(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.18 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [immediate, delayMs]);

  // Count total visible chars to cap stagger at ~1000ms for long titles
  const totalChars = lines.reduce(
    (acc, line) => acc + line.segments.reduce((sAcc, seg) => sAcc + Array.from(seg.text).length, 0),
    0
  );
  const stepMs = totalChars > 20 ? Math.max(18, Math.floor(1000 / totalChars)) : 50;

  let charCounter = 0;

  const Tag = as;

  return (
    <Tag
      ref={ref}
      aria-label={fullText}
      className={`motion-title font-display ${played ? 'is-played' : ''} ${className}`}
    >
      {lines.map((line, lIdx) => (
        <span
          key={lIdx}
          aria-hidden="true"
          className={`motion-title-line block overflow-hidden ${line.className || ''}`}
        >
          {line.segments.map((seg, sIdx) => {
            // Split into words + whitespace: each word is an unbreakable inline-block (so a word is never
            // cut in the middle on small screens) while the spaces between words remain real, wrappable spaces.
            const tokens = seg.text.split(/(\s+)/).filter((tk) => tk !== '');
            const content = tokens.map((tk, tIdx) => {
              if (/^\s+$/.test(tk)) {
                charCounter += Array.from(tk).length;
                return ' ';
              }
              return (
                <span key={tIdx} className="motion-title-word">
                  {Array.from(tk).map((ch, cIdx) => {
                    const idx = charCounter++;
                    const delay = Math.min(idx * stepMs, 1000);
                    return (
                      <span
                        key={cIdx}
                        className="motion-title-char"
                        style={{ transitionDelay: `${delay}ms` }}
                      >
                        {ch}
                      </span>
                    );
                  })}
                </span>
              );
            });

            if (seg.emphasis) {
              return (
                <em
                  key={sIdx}
                  className={`relative ${emClassName} ${seg.className || ''}`}
                >
                  {content}
                </em>
              );
            }

            return (
              <span key={sIdx} className={seg.className || ''}>
                {content}
              </span>
            );
          })}
        </span>
      ))}
    </Tag>
  );
};
