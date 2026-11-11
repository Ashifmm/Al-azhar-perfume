import React, { useState } from 'react';

interface LuxuryImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export const LuxuryImage: React.FC<LuxuryImageProps> = ({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackLabel
}) => {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#FAF9F6] via-[#F8F5EE] to-[#EFE9DA] text-[#9A752C] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <svg
          className="w-12 h-12 mb-3 text-[#C5A059]"
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M32 6L38 14H26L32 6Z"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <rect
            x="27"
            y="14"
            width="10"
            height="6"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path
            d="M20 26C20 22.6863 22.6863 20 26 20H38C41.3137 20 44 22.6863 44 26V50C44 53.3137 41.3137 56 38 56H26C22.6863 56 20 53.3137 20 50V26Z"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <circle cx="32" cy="38" r="6" stroke="currentColor" strokeWidth="1.2" />
        </svg>
        <span className="font-serif-luxury text-sm font-semibold tracking-wider text-[#1A1513]">
          {fallbackLabel || alt}
        </span>
        <span className="text-[11px] text-[#524E48] mt-1">
          AL AZHAR HAUTE PARFUMERIE
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
};
