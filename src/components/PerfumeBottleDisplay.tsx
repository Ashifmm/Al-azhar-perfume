import React, { useState, useEffect } from 'react';
import { BottleSize, MainCategory, SubCategory } from '../types/perfume';
import studioFlacon20mlAsset from '../assets/images/studio_flacon_20ml_1794852134615.jpg';
import studioFlacon50mlAsset from '../assets/images/studio_flacon_50ml_1794852134460.jpg';
import studioFlacon100mlAsset from '../assets/images/studio_flacon_100ml_1794852134337.jpg';
import studioFlaconAttarAsset from '../assets/images/studio_flacon_attar_1794852134060.jpg';

export interface PerfumeBottleDisplayProps {
  perfumeName: string;
  sizeMl?: BottleSize | number | string;
  sizeLabel?: string;
  mainCategory?: MainCategory;
  subCategory?: SubCategory | string;
  productId?: string;
  keyNotes?: string[];
  className?: string;
  priority?: boolean;
  compact?: boolean;
  showWatermark?: boolean;
  hideBottomBadges?: boolean;
}

/**
 * Extracts the numeric ml value from any custom size string or number
 * (e.g., "3ml" -> 3, "6ml" -> 6, "12ml" -> 12, "20ml" -> 20, "30ml" -> 30, "50ml" -> 50, "100ml" -> 100, "250ml" -> 250).
 */
export function parseNumericMlFromLabel(rawSize?: BottleSize | number | string): number {
  if (typeof rawSize === 'number' && !Number.isNaN(rawSize) && rawSize > 0) {
    return Math.round(rawSize);
  }
  if (typeof rawSize === 'string') {
    const match = rawSize.match(/(\d+(?:\.\d+)?)/);
    if (match) {
      const parsed = Math.round(parseFloat(match[1]));
      if (parsed > 0) return parsed;
    }
  }
  return 50;
}

/**
 * Maps any numeric ml volume to one of the 3 physical perfume flacon silhouettes:
 * - Small flacon (20ml studio flacon): <= 25ml (e.g., 10ml, 15ml, 20ml)
 * - Medium flacon (50ml studio flacon): 26ml – 79ml (e.g., 30ml, 50ml)
 * - Large flacon (100ml studio flacon): >= 80ml (e.g., 100ml, 150ml, 250ml)
 */
export function normalizeBottleSizeMl(
  rawSize?: BottleSize | number | string
): 20 | 50 | 100 {
  const numericMl = parseNumericMlFromLabel(rawSize);
  if (numericMl <= 25) return 20;
  if (numericMl >= 80) return 100;
  return 50;
}

export function formatCustomSizeLabel(
  sizeMl?: BottleSize | number | string,
  explicitLabel?: string
): string {
  if (explicitLabel && explicitLabel.trim()) {
    const clean = explicitLabel.trim();
    return /^\d+$/.test(clean) ? `${clean}ml` : clean;
  }
  if (typeof sizeMl === 'string' && sizeMl.trim()) {
    const clean = sizeMl.trim();
    return /^\d+$/.test(clean) ? `${clean}ml` : clean;
  }
  if (typeof sizeMl === 'number' && !Number.isNaN(sizeMl) && sizeMl > 0) {
    return `${Math.round(sizeMl)}ml`;
  }
  return '50ml';
}

export function getBottleImageForSize(
  rawSize?: BottleSize | number | string,
  mainCategory: MainCategory = 'Perfume'
): string {
  if (mainCategory === 'Attar') {
    return studioFlaconAttarAsset || '/images/studio-flacon-attar.jpg';
  }
  const silhouette = normalizeBottleSizeMl(rawSize);
  if (silhouette === 20) {
    return studioFlacon20mlAsset || '/images/studio-flacon-20ml.jpg';
  }
  if (silhouette === 100) {
    return studioFlacon100mlAsset || '/images/studio-flacon-100ml.jpg';
  }
  return studioFlacon50mlAsset || '/images/studio-flacon-50ml.jpg';
}

function getPublicBackupImageForSize(
  rawSize?: BottleSize | number | string,
  mainCategory: MainCategory = 'Perfume'
): string {
  if (mainCategory === 'Attar') {
    return '/images/studio-flacon-attar.jpg';
  }
  const silhouette = normalizeBottleSizeMl(rawSize);
  if (silhouette === 20) return '/images/studio-flacon-20ml.jpg';
  if (silhouette === 100) return '/images/studio-flacon-100ml.jpg';
  return '/images/studio-flacon-50ml.jpg';
}

// Positioned directly over the glass flacon center for each studio photograph
const LABEL_OVERLAY_CONFIG: Record<
  'ATTAR' | 20 | 50 | 100,
  {
    top: string;
    width: string;
    aspectRatio: string;
  }
> = {
  ATTAR: {
    top: '56%',
    width: '32%',
    aspectRatio: '1 / 1.15'
  },
  20: {
    top: '55%',
    width: '28%',
    aspectRatio: '1 / 1.32'
  },
  50: {
    top: '53%',
    width: '36%',
    aspectRatio: '1 / 1.12'
  },
  100: {
    top: '56%',
    width: '34%',
    aspectRatio: '1 / 1.16'
  }
};

export const PerfumeBottleDisplay: React.FC<PerfumeBottleDisplayProps> = ({
  perfumeName,
  sizeMl = 50,
  sizeLabel,
  mainCategory = 'Perfume',
  className = '',
  priority = false,
  compact = false,
  showWatermark = true,
  hideBottomBadges = false
}) => {
  const isAttar = mainCategory === 'Attar';
  const normalizedSilhouette = normalizeBottleSizeMl(sizeMl);
  const displaySizeText = formatCustomSizeLabel(sizeMl, sizeLabel);

  const primarySrc = getBottleImageForSize(sizeMl, mainCategory);
  const backupPublicSrc = getPublicBackupImageForSize(sizeMl, mainCategory);

  const [imgSrc, setImgSrc] = useState<string>(primarySrc);

  useEffect(() => {
    setImgSrc(getBottleImageForSize(sizeMl, mainCategory));
  }, [sizeMl, mainCategory]);

  const labelConfig = isAttar
    ? LABEL_OVERLAY_CONFIG.ATTAR
    : LABEL_OVERLAY_CONFIG[normalizedSilhouette];

  // Cleanly format the perfume name for the luxury bottle plaque
  const cleanName = perfumeName.trim();
  const isLongName = cleanName.length > 16;

  return (
    <div
      className={`relative overflow-hidden select-none bg-[#1B1510] ${className}`}
      aria-label={`AL AZHAR PERFUMES - ${cleanName} (${displaySizeText})`}
    >
      {/* Photorealistic Studio Flacon / Attar Photograph */}
      <img
        src={imgSrc}
        alt={`AL AZHAR PERFUMES - ${cleanName} ${displaySizeText}`}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'auto'}
        decoding="async"
        onError={() => {
          if (imgSrc !== backupPublicSrc) {
            setImgSrc(backupPublicSrc);
          }
        }}
        className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
      />

      {/* Subtle Warm Studio Vignette to blend the custom plaque onto the crystal glass */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(27,21,16,0.02) 45%, rgba(18,14,10,0.34) 100%)'
        }}
      />

      {/* Centered Custom Luxury Brand & Perfume Name Plaque on Bottle Front */}
      {!compact && (
        <div
          className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none flex flex-col items-center justify-between text-center rounded-[2px] transition-all duration-500"
          style={{
            top: labelConfig.top,
            width: labelConfig.width,
            aspectRatio: labelConfig.aspectRatio,
            background:
              'linear-gradient(155deg, rgba(16, 13, 11, 0.92) 0%, rgba(28, 23, 19, 0.95) 55%, rgba(12, 10, 8, 0.94) 100%)',
            border: '1px solid rgba(197, 160, 89, 0.78)',
            boxShadow:
              '0 10px 24px -6px rgba(0, 0, 0, 0.65), inset 0 0 0 1.5px rgba(197, 160, 89, 0.22)',
            padding: normalizedSilhouette === 20 || isAttar ? '5% 4%' : '6% 5%'
          }}
        >
          {/* Inner Metallic Gold Hairline Frame */}
          <div className="w-full h-full border border-[#C5A059]/40 flex flex-col items-center justify-between px-1 py-1">
            {/* Top Brand Header */}
            <div className="w-full flex flex-col items-center">
              <span
                className="font-serif-luxury font-bold uppercase tracking-[0.16em] text-[#E6C77A] leading-none"
                style={{
                  fontSize: 'clamp(5.5px, 0.62vw, 8.5px)'
                }}
              >
                AL AZHAR
              </span>
              <span
                className="uppercase tracking-[0.24em] text-[#C5A059]/90 leading-none mt-[2px]"
                style={{
                  fontSize: 'clamp(4px, 0.45vw, 6.5px)'
                }}
              >
                PERFUMES
              </span>
              <div className="w-3/5 h-[0.5px] bg-gradient-to-r from-transparent via-[#C5A059]/70 to-transparent mt-1" />
            </div>

            {/* Center Dynamic Perfume Title */}
            <div className="my-auto px-0.5 flex items-center justify-center w-full">
              <span
                className="font-serif-luxury font-semibold text-[#FFFDF9] tracking-wide text-center break-words line-clamp-2 drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]"
                style={{
                  fontSize: isLongName
                    ? 'clamp(6.5px, 0.78vw, 11px)'
                    : 'clamp(7.5px, 0.92vw, 13px)',
                  lineHeight: 1.15
                }}
              >
                {cleanName}
              </span>
            </div>

            {/* Bottom Concentration & Size */}
            <div className="w-full flex flex-col items-center">
              <div className="w-2/5 h-[0.5px] bg-[#C5A059]/45 mb-0.5" />
              <span
                className="uppercase tracking-[0.14em] text-[#D4B572] font-medium leading-none"
                style={{
                  fontSize: 'clamp(4px, 0.46vw, 6.5px)'
                }}
              >
                {isAttar ? 'Pure Royal Attar' : 'Extrait De Parfum'}
              </span>
              <span
                className="font-mono-tabular uppercase tracking-[0.12em] text-[#F5EFE6]/75 leading-none mt-[2px]"
                style={{
                  fontSize: 'clamp(4px, 0.44vw, 6px)'
                }}
              >
                {displaySizeText}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Subtle Bottom-Left Size Pill & Bottom-Right Brand Mark (hidden when compact or hideBottomBadges) */}
      {showWatermark && !compact && !hideBottomBadges && (
        <>
          <div className="absolute bottom-2.5 left-2.5 pointer-events-none z-10">
            <span className="inline-flex items-center px-2 py-0.5 rounded-[2px] text-[10px] font-mono-tabular font-semibold uppercase tracking-[0.14em] bg-[#14110E]/80 text-[#E6C77A] border border-[#C5A059]/45 backdrop-blur-xs shadow-xs">
              {displaySizeText} {isAttar ? 'Attar' : 'Flacon'}
            </span>
          </div>
          <div className="absolute bottom-2.5 right-2.5 pointer-events-none z-10">
            <span className="inline-flex items-center px-2 py-0.5 rounded-[2px] text-[9px] font-semibold uppercase tracking-[0.18em] bg-[#14110E]/75 text-[#FAF7F2]/90 border border-[#C5A059]/35 backdrop-blur-xs">
              AL AZHAR PERFUMES
            </span>
          </div>
        </>
      )}
    </div>
  );
};

export default PerfumeBottleDisplay;
