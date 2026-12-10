import React from 'react';

interface HangulWordmarkProps {
  variant?: 'solid' | 'outline';
  strokeWidth?: number;
  className?: string;
}

export const HangulWordmark: React.FC<HangulWordmarkProps> = ({
  variant = 'solid',
  strokeWidth = 2,
  className = '',
}) => {
  const isOutline = variant === 'outline';

  return (
    <svg
      viewBox="0 0 1200 180"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <text
        x="50%"
        y="54%"
        dominantBaseline="middle"
        textAnchor="middle"
        fill={isOutline ? 'none' : 'currentColor'}
        stroke={isOutline ? 'currentColor' : 'none'}
        strokeWidth={isOutline ? strokeWidth : 0}
        strokeLinejoin="round"
        style={{
          fontFamily: '"Noto Sans KR", "Be Vietnam Pro", sans-serif',
          fontWeight: 900,
          fontSize: '108px',
          letterSpacing: '0.08em',
        }}
      >
        역전할머니맥주
      </text>
    </svg>
  );
};
