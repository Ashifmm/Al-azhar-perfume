import React, { useState, useEffect } from 'react';
import {
  resolvePerfumeImageUrl,
  getUnsplashFallbackByUrl,
  UNSPLASH_PERFUME_FLACONS
} from '../data/perfumes';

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

function buildUnsplashSrcSet(url: string): string | undefined {
  if (!url.includes('images.unsplash.com')) return undefined;
  const baseUrl = url.split('?')[0];
  return [
    `${baseUrl}?auto=format&fit=crop&w=420&q=78 420w`,
    `${baseUrl}?auto=format&fit=crop&w=760&q=80 760w`,
    `${baseUrl}?auto=format&fit=crop&w=1100&q=84 1100w`
  ].join(', ');
}

export const LuxuryImage: React.FC<LuxuryImageProps> = React.memo(
  ({
    src,
    alt,
    className = 'w-full h-full object-cover',
    fallbackLabel,
    priority = false,
    sizes = '(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 380px',
    showBrandPlaque = false,
    plaquePosition = 'bottom-right'
  }) => {
    const resolvedPrimary = resolvePerfumeImageUrl(src);
    const unsplashBackup = getUnsplashFallbackByUrl(src);

    const [activeSrc, setActiveSrc] = useState<string>(resolvedPrimary || unsplashBackup);
    const [triedBackup, setTriedBackup] = useState<boolean>(false);
    const [hasFinalError, setHasFinalError] = useState<boolean>(false);
    const [isLoaded, setIsLoaded] = useState<boolean>(priority);

    useEffect(() => {
      const nextPrimary = resolvePerfumeImageUrl(src);
      setActiveSrc(nextPrimary || getUnsplashFallbackByUrl(src));
      setTriedBackup(false);
      setHasFinalError(false);
    }, [src]);

    const handleImageError = () => {
      if (!triedBackup) {
        setTriedBackup(true);
        setActiveSrc(unsplashBackup || UNSPLASH_PERFUME_FLACONS.sultan);
      } else if (activeSrc !== UNSPLASH_PERFUME_FLACONS.sultan) {
        setActiveSrc(UNSPLASH_PERFUME_FLACONS.sultan);
      } else {
        setHasFinalError(true);
      }
    };

    const plaquePositionClasses =
      plaquePosition === 'bottom-left'
        ? 'bottom-2.5 left-2.5'
        : plaquePosition === 'top-right'
        ? 'top-2.5 right-2.5'
        : 'bottom-2.5 right-2.5';

    const srcSet = buildUnsplashSrcSet(activeSrc);

    return (
      <div className="relative w-full h-full overflow-hidden bg-[#F8F5EE]">
        {!hasFinalError ? (
          <img
            src={activeSrc}
            srcSet={srcSet}
            sizes={srcSet ? sizes : undefined}
            alt={alt}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            fetchPriority={priority ? 'high' : 'auto'}
            referrerPolicy="no-referrer"
            onLoad={() => setIsLoaded(true)}
            onError={handleImageError}
            className={`${className} transition-opacity duration-300 ${
              isLoaded ? 'opacity-100' : 'opacity-90'
            }`}
          />
        ) : (
          <div
            className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#FAF9F6] via-[#F8F5EE] to-[#EFE9DA] text-[#9A752C] p-6 text-center ${className}`}
            role="img"
            aria-label={alt}
          >
            <span className="font-serif-luxury text-sm font-semibold tracking-wider text-[#1A1513]">
              {fallbackLabel || alt}
            </span>
            <span className="text-[10px] tracking-[0.18em] uppercase text-[#9A752C] mt-1">
              AL AZHAR PERFUMES
            </span>
          </div>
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
