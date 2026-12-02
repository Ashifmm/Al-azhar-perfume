import React, { useState, useEffect } from 'react';
import { PerfumeBottleDisplay } from './PerfumeBottleDisplay';

interface LuxuryImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  priority?: boolean;
  sizes?: string;
  showBrandPlaque?: boolean;
  plaquePosition?: 'bottom-right' | 'bottom-left' | 'top-right';
}

export const LuxuryImage: React.FC<LuxuryImageProps> = React.memo(
  ({
    src,
    alt,
    className = 'w-full h-full object-cover',
    fallbackLabel,
    priority = false,
    sizes,
    showBrandPlaque = false,
    plaquePosition = 'bottom-right'
  }) => {
    const cleanSrc = typeof src === 'string' ? src.trim() : '';
    const [hasFinalError, setHasFinalError] = useState<boolean>(!cleanSrc);
    const [isLoaded, setIsLoaded] = useState<boolean>(false);

    useEffect(() => {
      setHasFinalError(!cleanSrc);
      setIsLoaded(false);
    }, [cleanSrc]);

    const plaquePositionClasses =
      plaquePosition === 'bottom-left'
        ? 'bottom-2.5 left-2.5'
        : plaquePosition === 'top-right'
        ? 'top-2.5 right-2.5'
        : 'bottom-2.5 right-2.5';

    return (
      <div className="relative w-full h-full overflow-hidden bg-[#F5EFE2]">
        {!hasFinalError && cleanSrc ? (
          <>
            {!isLoaded && (
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-[#EFE8D5] animate-pulse"
              />
            )}
            <img
              src={cleanSrc}
              alt={alt}
              loading={priority ? 'eager' : 'lazy'}
              decoding="async"
              sizes={sizes}
              fetchPriority={priority ? 'high' : 'auto'}
              referrerPolicy="no-referrer"
              onLoad={() => setIsLoaded(true)}
              onError={() => setHasFinalError(true)}
              className={`${className} transition-opacity duration-300 ${
                isLoaded ? 'opacity-100' : 'opacity-0'
              }`}
            />
          </>
        ) : (
          <PerfumeBottleDisplay
            perfumeName={fallbackLabel || alt}
            sizeMl={50}
            hideBottomBadges
            className="w-full h-full"
          />
        )}

        {showBrandPlaque && (
          <span
            className={`pointer-events-none absolute ${plaquePositionClasses} z-10 px-2.5 py-1 rounded-xs backdrop-blur-sm bg-white/75 border border-[#C5A059]/85 text-[9.5px] sm:text-[10px] font-serif-luxury font-bold tracking-[0.16em] uppercase text-[#1A1513] shadow-2xs whitespace-nowrap`}
          >
            AL AZHAR PERFUMES
          </span>
        )}
      </div>
    );
  }
);
