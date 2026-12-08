import React, { useEffect, useState } from 'react';

interface ResilientImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  fallbackSrc?: string;
  fallbackLabel?: string;
}

export const ResilientImage: React.FC<ResilientImageProps> = ({
  src,
  alt,
  fallbackSrc,
  fallbackLabel,
  className = '',
  loading = 'lazy',
  ...rest
}) => {
  const [currentSrc, setCurrentSrc] = useState(src);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setCurrentSrc(src);
    setHasError(false);
  }, [src]);

  const handleError = () => {
    if (fallbackSrc && currentSrc !== fallbackSrc) {
      setCurrentSrc(fallbackSrc);
      return;
    }
    setHasError(true);
  };

  if (hasError || !currentSrc) {
    return (
      <div
        className={`flex items-center justify-center bg-gradient-to-br from-[#1A080A] via-[#121212] to-[#0A0A0A] text-white/70 p-4 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <div className="flex flex-col items-center gap-2">
          <span className="w-8 h-8 rounded-full bg-[#E60012]/20 border border-[#E60012]/40 flex items-center justify-center text-[#E60012] font-display font-black text-xs">
            H
          </span>
          <span className="text-xs font-medium tracking-wide uppercase">
            {fallbackLabel || alt}
          </span>
        </div>
      </div>
    );
  }

  return (
    <img
      src={currentSrc}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={handleError}
      className={className}
      {...rest}
    />
  );
};
