import React from 'react';
import { BottleSize } from '../types/perfume';
import bottle20mlAsset from '../assets/bottles/bottle-20ml.png';
import bottle50mlAsset from '../assets/bottles/bottle-50ml.png';
import bottle100mlAsset from '../assets/bottles/bottle-100ml.png';
import labelStickerAsset from '../assets/bottles/label-sticker.png';

export {
  bottle20mlAsset,
  bottle50mlAsset,
  bottle100mlAsset,
  labelStickerAsset
};

export interface PerfumeBottleDisplayProps {
  perfumeName: string;
  sizeMl?: BottleSize | number | string;
  sizeLabel?: string;
  mainCategory?: 'Perfume' | 'Attar';
  className?: string;
  priority?: boolean;
  compact?: boolean;
  showWatermark?: boolean;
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
 * Maps any numeric ml volume to one of the 3 physical flacon silhouettes:
 * - Small flacon (20ml image): <= 25ml (e.g., 3ml, 6ml, 12ml, 20ml)
 * - Medium flacon (50ml image): 26ml – 79ml (e.g., 30ml, 50ml)
 * - Large flacon (100ml image): >= 80ml (e.g., 100ml, 150ml, 250ml)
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
  rawSize?: BottleSize | number | string
): string {
  const silhouette = normalizeBottleSizeMl(rawSize);
  if (silhouette === 20) return bottle20mlAsset;
  if (silhouette === 100) return bottle100mlAsset;
  return bottle50mlAsset;
}

/**
 * Dynamic Bottle + Sticker Label Renderer Component
 * Parses the numeric ml value from the selected variant label
 * (e.g., 3ml, 6ml, 12ml, 20ml -> small flacon; 30ml, 50ml -> medium flacon; 100ml+ -> large flacon)
 * and renders the exact custom size label on the bottle sticker and badge.
 */
export const PerfumeBottleDisplay: React.FC<PerfumeBottleDisplayProps> = React.memo(
  ({
    perfumeName,
    sizeMl = '50ml',
    sizeLabel,
    mainCategory = 'Perfume',
    className = '',
    priority = false,
    compact = false,
    showWatermark = false
  }) => {
    const silhouette = normalizeBottleSizeMl(sizeLabel || sizeMl);
    const bottleSrc = getBottleImageForSize(silhouette);
    const displaySize = formatCustomSizeLabel(sizeMl, sizeLabel);
    const formattedName = (perfumeName || 'MUSK ROYALE').trim().toUpperCase();
    const isAttar = mainCategory === 'Attar';

    // Calibrated sticker geometry per bottle silhouette so the label sits naturally
    // on the flat front glass surface of each bottle (small slim, medium square frosted, large wide crystal)
    const stickerPositionStyle: React.CSSProperties =
      silhouette === 20
        ? {
            left: '49.2%',
            top: '59.5%',
            width: '26.5%',
            aspectRatio: '169 / 260',
            transform: 'translate(-50%, -50%) rotate(-0.4deg)'
          }
        : silhouette === 100
        ? {
            left: '48.2%',
            top: '41.5%',
            width: '31.5%',
            aspectRatio: '169 / 260',
            transform: 'translate(-50%, -50%) rotate(-1.2deg)'
          }
        : {
            left: '49.5%',
            top: '49.5%',
            width: '35%',
            aspectRatio: '169 / 260',
            transform: 'translate(-50%, -50%) rotate(-0.3deg)'
          };

    // Slight zoom/crop tuning per bottle photo so the bottle fills 4:3 cards & galleries gracefully
    const bottleImageClass =
      silhouette === 20
        ? 'object-cover object-[50%_54%] scale-[1.04]'
        : silhouette === 100
        ? 'object-cover object-[49%_42%] scale-[1.06]'
        : 'object-cover object-[50%_46%] scale-[1.03]';

    // Auto-scale title font inside the sticker based on character count
    const nameLen = formattedName.length;
    const titleFontSizeCqi =
      nameLen > 18 ? '9.2cqi' : nameLen > 14 ? '10.6cqi' : nameLen > 10 ? '12.2cqi' : '13.8cqi';

    return (
      <div
        className={`relative w-full h-full overflow-hidden bg-[#F4EFE4] select-none @container ${className}`}
      >
        {/* Base Bottle Photograph (Small, Medium, or Large Flacon) */}
        <img
          src={bottleSrc}
          alt={`${perfumeName} — ${displaySize} ${isAttar ? 'Attar Roll-On' : 'Flacon'}`}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          className={`w-full h-full transition-all duration-500 ease-out ${bottleImageClass}`}
        />

        {/* Subtle Luxury Studio Vignette & Warm Gold Ambient Rim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1A1513]/28 via-transparent to-[#FAF9F6]/10"
        />

        {/* Realistic Overlaid Brand Sticker Label on the Bottle's Front Glass Face */}
        <div
          style={stickerPositionStyle}
          className="pointer-events-none absolute z-10 rounded-[2px] overflow-hidden shadow-[0_6px_16px_rgba(0,0,0,0.48),0_1px_3px_rgba(0,0,0,0.35)]"
        >
          {/* Container-query wrapper for the sticker itself so text scales strictly with the sticker width */}
          <div className="relative w-full h-full @container">
            {/* Official Sticker Asset */}
            <img
              src={labelStickerAsset}
              alt=""
              aria-hidden="true"
              className="w-full h-full object-fill brightness-[0.98] contrast-[1.06]"
            />

            {/* Seamless Matte Charcoal-Obsidian Print Plate covering static 'Musk Royale' */}
            <div
              className="absolute flex flex-col items-center justify-between text-center px-[4%]"
              style={{
                top: '52.5%',
                bottom: '6.2%',
                left: '8.5%',
                right: '8.5%',
                background:
                  'linear-gradient(180deg, #252429 0%, #1F1E23 48%, #212025 100%)'
              }}
            >
              {/* Subtle Top Gold Micro-Header / Divider under the ALA Emblem */}
              <div className="w-full flex flex-col items-center pt-[2%]">
                <span
                  className="font-serif-luxury font-semibold uppercase text-[#DFB968]/90 tracking-[0.14em] leading-none truncate max-w-full"
                  style={{ fontSize: '4.8cqi' }}
                >
                  AL AZHAR PERFUMES
                </span>
                <span className="w-[55%] h-[0.5px] bg-gradient-to-r from-transparent via-[#C5A059]/75 to-transparent mt-[2%]" />
              </div>

              {/* Dynamic Perfume Name (Centered Bold Luxury Serif, Auto-Fitted) */}
              <div className="w-full flex-1 flex items-center justify-center px-[2%] my-auto overflow-hidden">
                <span
                  className="font-serif-luxury font-bold uppercase text-[#FAF8F2] tracking-[0.05em] leading-[1.06] text-balance break-words line-clamp-2 drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]"
                  style={{ fontSize: titleFontSizeCqi }}
                >
                  {formattedName}
                </span>
              </div>

              {/* Bottom Micro Text: EXTRAIT DE PARFUM / PURE ROYAL ATTAR • {displaySize} */}
              <div className="w-full pb-[2%] flex flex-col items-center">
                <span
                  className="font-mono-tabular font-semibold uppercase text-[#E2C178] tracking-[0.08em] leading-none truncate max-w-full"
                  style={{ fontSize: '5.1cqi' }}
                >
                  {isAttar ? 'PURE ROYAL ATTAR' : 'EXTRAIT DE PARFUM'} • {displaySize.toUpperCase()}
                </span>
              </div>
            </div>

            {/* Realistic Glass Specular Highlight & Subtle Curvature Sheen Across the Label */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(118deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.03) 34%, rgba(0,0,0,0.08) 68%, rgba(212,175,55,0.10) 100%)'
              }}
            />
          </div>
        </div>

        {/* Optional Bottom-Left Flacon Size Pill Badge (Hidden in compact thumbnails) */}
        {!compact && (
          <span className="pointer-events-none absolute bottom-2.5 left-2.5 z-10 px-2 py-0.5 rounded-xs backdrop-blur-xs bg-[#1A1513]/80 border border-[#C5A059]/80 text-[10px] font-mono-tabular font-semibold tracking-wider uppercase text-[#F3E5AB] shadow-2xs">
            {displaySize} {isAttar ? 'Roll-On' : 'Flacon'}
          </span>
        )}

        {/* Optional Bottom-Right Brand Watermark Plaque */}
        {showWatermark && !compact && (
          <span className="pointer-events-none absolute bottom-2.5 right-2.5 z-10 px-2.5 py-1 rounded-xs backdrop-blur-sm bg-white/75 border border-[#C5A059]/85 text-[9.5px] sm:text-[10px] font-serif-luxury font-bold tracking-[0.16em] uppercase text-[#1A1513] shadow-2xs whitespace-nowrap">
            AL AZHAR PERFUMES
          </span>
        )}
      </div>
    );
  }
);
