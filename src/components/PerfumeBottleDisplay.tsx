import React from 'react';
import { BottleSize, MainCategory, SubCategory } from '../types/perfume';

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
 * - Small flacon: <= 25ml
 * - Medium flacon: 26ml – 79ml
 * - Large flacon: >= 80ml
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
  _rawSize?: BottleSize | number | string,
  _mainCategory: MainCategory = 'Perfume'
): string {
  return '';
}

/**
 * Clean typographic luxury fallback emblem shown ONLY when a product has no uploaded
 * Supabase image yet or an uploaded image fails to load. Never renders hardcoded
 * default/seed bottle photographs.
 */
export const PerfumeBottleDisplay: React.FC<PerfumeBottleDisplayProps> = ({
  perfumeName,
  sizeMl = 50,
  sizeLabel,
  mainCategory = 'Perfume',
  subCategory,
  className = '',
  compact = false,
  showWatermark = true,
  hideBottomBadges = false
}) => {
  const isAttar = mainCategory === 'Attar';
  const displaySizeText = formatCustomSizeLabel(sizeMl, sizeLabel);
  const cleanName = (perfumeName || 'AL AZHAR').trim();
  const initials = cleanName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('');

  return (
    <div
      className={`relative w-full h-full overflow-hidden select-none flex items-center justify-center bg-gradient-to-br from-[#FAF6EE] via-[#F3EBDC] to-[#EAE0CA] ${className}`}
      aria-label={`AL AZHAR PERFUMES - ${cleanName} (${displaySizeText})`}
    >
      {/* Subtle architectural gold frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-2 border border-[#C5A059]/35 rounded-lg"
      />

      {/* Minimalist luxury typographic crest */}
      {compact ? (
        <div className="relative z-10 flex flex-col items-center justify-center text-center px-2">
          <span className="font-serif-luxury text-base sm:text-lg font-bold tracking-[0.14em] text-[#9A752C]">
            {initials || 'AA'}
          </span>
          <span className="mt-0.5 text-[8px] font-semibold uppercase tracking-[0.2em] text-[#7A591E]/80 line-clamp-1 max-w-[90%]">
            {isAttar ? 'Attar' : 'Parfum'}
          </span>
        </div>
      ) : (
        <div className="relative z-10 w-[82%] max-w-[220px] px-3 py-4 rounded-md bg-[#1A1513]/[0.94] border border-[#C5A059]/75 shadow-[0_12px_28px_-10px_rgba(26,21,19,0.45)] flex flex-col items-center text-center">
          <div className="w-full border border-[#C5A059]/35 rounded-xs px-2.5 py-3 flex flex-col items-center justify-between gap-2">
            <div className="w-full flex flex-col items-center">
              <span className="font-serif-luxury text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.22em] text-[#E6C77A] leading-none">
                AL AZHAR
              </span>
              <span className="text-[7px] uppercase tracking-[0.28em] text-[#C5A059]/90 leading-none mt-1">
                PERFUMES
              </span>
              <div className="w-10 h-px bg-gradient-to-r from-transparent via-[#C5A059]/75 to-transparent mt-2" />
            </div>

            <div className="py-1 w-full">
              <p className="font-serif-luxury text-xs sm:text-sm font-semibold text-[#FFFDF9] tracking-wide leading-snug line-clamp-2">
                {cleanName}
              </p>
              {subCategory && (
                <p className="mt-1 text-[8px] uppercase tracking-[0.16em] text-[#D4B572]/85 truncate">
                  {subCategory}
                </p>
              )}
            </div>

            <div className="w-full flex flex-col items-center">
              <div className="w-8 h-px bg-[#C5A059]/45 mb-1.5" />
              <span className="text-[7.5px] uppercase tracking-[0.16em] text-[#D4B572] font-medium leading-none">
                {isAttar ? 'Pure Royal Attar' : 'Extrait De Parfum'}
              </span>
              <span className="font-mono-tabular text-[8px] uppercase tracking-[0.14em] text-[#F5EFE6]/80 leading-none mt-1">
                {displaySizeText}
              </span>
            </div>
          </div>
        </div>
      )}

      {showWatermark && !compact && !hideBottomBadges && (
        <>
          <div className="absolute bottom-2.5 left-2.5 pointer-events-none z-10">
            <span className="inline-flex items-center px-2 py-0.5 rounded-[2px] text-[10px] font-mono-tabular font-semibold uppercase tracking-[0.14em] bg-[#14110E]/80 text-[#E6C77A] border border-[#C5A059]/45">
              {displaySizeText} {isAttar ? 'Attar' : 'Flacon'}
            </span>
          </div>
          <div className="absolute bottom-2.5 right-2.5 pointer-events-none z-10">
            <span className="inline-flex items-center px-2 py-0.5 rounded-[2px] text-[9px] font-semibold uppercase tracking-[0.18em] bg-[#14110E]/75 text-[#FAF7F2]/90 border border-[#C5A059]/35">
              AL AZHAR PERFUMES
            </span>
          </div>
        </>
      )}
    </div>
  );
};

export default PerfumeBottleDisplay;
