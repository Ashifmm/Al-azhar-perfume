import React from 'react';
import { BottleSize } from '../types/perfume';
import studioFlacon20mlAsset from '../assets/images/studio_flacon_20ml_1794852134615.jpg';
import studioFlacon50mlAsset from '../assets/images/studio_flacon_50ml_1794852134460.jpg';
import studioFlacon100mlAsset from '../assets/images/studio_flacon_100ml_1794852134337.jpg';
import studioFlaconAttarAsset from '../assets/images/studio_flacon_attar_1794852134060.jpg';

export {
  studioFlacon20mlAsset as bottle20mlAsset,
  studioFlacon50mlAsset as bottle50mlAsset,
  studioFlacon100mlAsset as bottle100mlAsset,
  studioFlaconAttarAsset as bottleAttarAsset,
  studioFlacon50mlAsset as labelStickerAsset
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
  mainCategory: 'Perfume' | 'Attar' = 'Perfume'
): string {
  if (mainCategory === 'Attar') {
    return studioFlaconAttarAsset;
  }
  const silhouette = normalizeBottleSizeMl(rawSize);
  if (silhouette === 20) return studioFlacon20mlAsset;
  if (silhouette === 100) return studioFlacon100mlAsset;
  return studioFlacon50mlAsset;
}

/**
 * Ultra-Luxury Studio Bottle + Integrated Gold & Black Crest Label Renderer
 * Renders every Perfume (20ml, 50ml, 100ml+) and Attar (3ml, 6ml, 12ml+) on
 * studio-lit crystal flacons with a crisp, vector-sharp "AL AZHAR PERFUMES — [PRODUCT NAME]"
 * gold-and-obsidian crest plaque integrated directly onto the front glass face.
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
    const isAttar = mainCategory === 'Attar';
    const silhouette = normalizeBottleSizeMl(sizeLabel || sizeMl);
    const bottleSrc = getBottleImageForSize(sizeLabel || sizeMl, mainCategory);
    const displaySize = formatCustomSizeLabel(sizeMl, sizeLabel);
    const formattedName = (perfumeName || 'IMPERIAL OUD').trim().toUpperCase();

    // Precision-calibrated label geometry for each of the 4 studio flacons
    const plaquePositionStyle: React.CSSProperties = isAttar
      ? {
          left: '49.8%',
          top: '60.5%',
          width: '21.5%',
          height: '25.5%',
          transform: 'translate(-50%, -50%)'
        }
      : silhouette === 20
      ? {
          left: '49.8%',
          top: '57.5%',
          width: '19.5%',
          height: '26.5%',
          transform: 'translate(-50%, -50%)'
        }
      : silhouette === 100
      ? {
          left: '50%',
          top: '57.5%',
          width: '23%',
          height: '25.5%',
          transform: 'translate(-50%, -50%)'
        }
      : {
          left: '50%',
          top: '55.5%',
          width: '24.5%',
          height: '26.5%',
          transform: 'translate(-50%, -50%)'
        };

    // Subtle framing per studio image so the bottle sits centered in 1:1 avatars and 4:3 cards
    const bottleImageClass = isAttar
      ? 'object-cover object-[50%_48%] scale-[1.03]'
      : silhouette === 20
      ? 'object-cover object-[50%_52%] scale-[1.04]'
      : silhouette === 100
      ? 'object-cover object-[50%_48%] scale-[1.03]'
      : 'object-cover object-[50%_48%] scale-[1.02]';

    const nameLen = formattedName.length;
    const titleFontSizeCqi =
      nameLen > 18 ? '9.0cqi' : nameLen > 14 ? '10.4cqi' : nameLen > 10 ? '11.8cqi' : '13.4cqi';

    return (
      <div
        className={`relative w-full h-full overflow-hidden bg-[#FAF7F2] select-none @container ${className}`}
      >
        {/* Studio-Lit Crystal Flacon Asset */}
        <img
          src={bottleSrc}
          alt={`${perfumeName} — ${displaySize} ${isAttar ? 'Attar Roll-On' : 'Flacon'}`}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          referrerPolicy="no-referrer"
          className={`w-full h-full transition-transform duration-500 ease-out ${bottleImageClass}`}
        />

        {/* Clean Brushed Gold Collar Plate on 20ml Travel Flacon */}
        {!isAttar && silhouette === 20 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute z-10 rounded-[1px]"
            style={{
              left: '49.8%',
              top: '35.2%',
              width: '14.4%',
              height: '4.1%',
              transform: 'translate(-50%, -50%)',
              background:
                'linear-gradient(90deg, #8B6928 0%, #D4AF37 28%, #FFF1BE 50%, #C5A059 74%, #7A5A1E 100%)',
              boxShadow: 'inset 0 1px 1px rgba(255,255,255,0.45), 0 1px 2px rgba(0,0,0,0.25)'
            }}
          />
        )}

        {/* Subtle Warm Studio Rim Vignette */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1A1513]/18 via-transparent to-[#FAF7F2]/10"
        />

        {/* Crisp Vector-Sharp Gold & Obsidian Luxury Crest Label Integrated Onto Front Glass */}
        <div
          style={plaquePositionStyle}
          className="pointer-events-none absolute z-10 rounded-[2px] overflow-hidden shadow-[0_6px_16px_rgba(20,14,8,0.45),0_1px_3px_rgba(0,0,0,0.35)]"
        >
          <div
            className="relative w-full h-full @container flex flex-col items-center justify-between text-center p-[5%]"
            style={{
              background:
                'linear-gradient(165deg, #1F1C1A 0%, #141210 52%, #1C1917 100%)',
              border: '1px solid rgba(212, 175, 55, 0.85)'
            }}
          >
            {/* Inner Metallic Gold Hairline Filigree Frame */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-[4.5%] border border-[#C5A059]/60 rounded-[1px]"
            />

            {/* Top Section: Engraved Gold Monogram Crest + AL AZHAR PERFUMES */}
            <div className="relative z-10 w-full flex flex-col items-center pt-[3%]">
              {/* Royal Flacon / Crown Monogram Emblem */}
              <svg
                viewBox="0 0 64 42"
                className="w-[30%] h-auto mb-[2%] drop-shadow-[0_1px_1px_rgba(0,0,0,0.8)]"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="azGoldPlaqueGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#F5E1A4" />
                    <stop offset="50%" stopColor="#D4AF37" />
                    <stop offset="100%" stopColor="#9A752C" />
                  </linearGradient>
                </defs>
                {/* Flacon Cap & Frame */}
                <rect x="24" y="2" width="16" height="5" rx="1" fill="url(#azGoldPlaqueGrad)" />
                <rect x="27" y="7" width="10" height="3" fill="url(#azGoldPlaqueGrad)" />
                <rect
                  x="16"
                  y="11"
                  width="32"
                  height="26"
                  rx="1.5"
                  fill="none"
                  stroke="url(#azGoldPlaqueGrad)"
                  strokeWidth="2.2"
                />
                {/* ALA Monogram */}
                <text
                  x="32"
                  y="29"
                  textAnchor="middle"
                  fill="url(#azGoldPlaqueGrad)"
                  fontFamily="Cormorant Garamond, Georgia, serif"
                  fontWeight="700"
                  fontSize="15"
                  letterSpacing="1"
                >
                  ALA
                </text>
              </svg>

              <span
                className="font-serif-luxury font-bold uppercase text-[#E5C478] tracking-[0.14em] leading-none truncate max-w-full"
                style={{ fontSize: '6.2cqi' }}
              >
                AL AZHAR
              </span>
              <span
                className="font-serif-luxury font-semibold uppercase text-[#C5A059] tracking-[0.22em] leading-none truncate max-w-full mt-[1.5%]"
                style={{ fontSize: '4.4cqi' }}
              >
                PERFUMES
              </span>
              <span className="w-[62%] h-[0.5px] bg-gradient-to-r from-transparent via-[#D4AF37]/80 to-transparent mt-[3%]" />
            </div>

            {/* Center Section: Dynamic Product Name */}
            <div className="relative z-10 w-full flex-1 flex items-center justify-center px-[4%] my-auto overflow-hidden">
              <span
                className="font-serif-luxury font-bold uppercase text-[#FAF7F2] tracking-[0.05em] leading-[1.06] text-balance break-words line-clamp-2 drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]"
                style={{ fontSize: titleFontSizeCqi }}
              >
                {formattedName}
              </span>
            </div>

            {/* Bottom Section: Concentration & Volume */}
            <div className="relative z-10 w-full pb-[2.5%] flex flex-col items-center">
              <span className="w-[50%] h-[0.5px] bg-gradient-to-r from-transparent via-[#C5A059]/55 to-transparent mb-[2.5%]" />
              <span
                className="font-mono-tabular font-semibold uppercase text-[#E2C178] tracking-[0.07em] leading-none truncate max-w-full"
                style={{ fontSize: '4.8cqi' }}
              >
                {isAttar ? 'PURE ATTAR' : 'EXTRAIT'} • {displaySize.toUpperCase()}
              </span>
            </div>

            {/* Realistic Glass Specular Highlight Across Plaque */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(120deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.03) 36%, rgba(0,0,0,0.08) 68%, rgba(212,175,55,0.12) 100%)'
              }}
            />
          </div>
        </div>

        {/* Bottom-Left Flacon Size Badge (Hidden in compact / circular avatars) */}
        {!compact && (
          <span className="pointer-events-none absolute bottom-2.5 left-2.5 z-10 px-2.5 py-0.5 rounded-xs backdrop-blur-xs bg-[#1A1513]/85 border border-[#C5A059]/85 text-[10px] font-mono-tabular font-semibold tracking-wider uppercase text-[#F3E5AB] shadow-2xs">
            {displaySize} {isAttar ? 'Roll-On' : 'Flacon'}
          </span>
        )}

        {/* Optional Bottom-Right Brand Watermark Plaque */}
        {showWatermark && !compact && (
          <span className="pointer-events-none absolute bottom-2.5 right-2.5 z-10 px-2.5 py-1 rounded-xs backdrop-blur-sm bg-white/80 border border-[#C5A059]/85 text-[9.5px] sm:text-[10px] font-serif-luxury font-bold tracking-[0.16em] uppercase text-[#1A1513] shadow-2xs whitespace-nowrap">
            AL AZHAR PERFUMES
          </span>
        )}
      </div>
    );
  }
);
