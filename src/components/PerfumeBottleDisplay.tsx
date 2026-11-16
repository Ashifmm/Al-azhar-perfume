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
  sizeMl?: 20 | 50 | 100 | BottleSize | number | string;
  className?: string;
  priority?: boolean;
  compact?: boolean;
  showWatermark?: boolean;
}

export function normalizeBottleSizeMl(
  rawSize?: 20 | 50 | 100 | BottleSize | number | string
): 20 | 50 | 100 {
  if (rawSize === 20 || rawSize === '20ml' || rawSize === '20') return 20;
  if (rawSize === 100 || rawSize === '100ml' || rawSize === '100') return 100;
  if (typeof rawSize === 'string') {
    const parsed = parseInt(rawSize.replace(/\D/g, ''), 10);
    if (parsed === 20) return 20;
    if (parsed === 100) return 100;
  }
  return 50;
}

export function getBottleImageForSize(
  rawSize?: 20 | 50 | 100 | BottleSize | number | string
): string {
  const sizeNum = normalizeBottleSizeMl(rawSize);
  if (sizeNum === 20) return bottle20mlAsset;
  if (sizeNum === 100) return bottle100mlAsset;
  return bottle50mlAsset;
}

/**
 * Dynamic Bottle + Sticker Label Renderer Component
 * Renders the 20ml, 50ml, or 100ml luxury flacon and realistically overlays
 * the official AL AZHAR PERFUMES sticker with dynamic typography for any of the 83 perfumes.
 */
export const PerfumeBottleDisplay: React.FC<PerfumeBottleDisplayProps> = React.memo(
  ({
    perfumeName,
    sizeMl = 50,
    className = '',
    priority = false,
    compact = false,
    showWatermark = false
  }) => {
    const sizeNum = normalizeBottleSizeMl(sizeMl);
    const bottleSrc = getBottleImageForSize(sizeNum);
    const formattedName = (perfumeName || 'MUSK ROYALE').trim().toUpperCase();

    // Calibrated sticker geometry per bottle silhouette so the label sits naturally
    // on the flat front glass surface of each bottle (20ml slim, 50ml square frosted, 100ml wide crystal)
    const stickerPositionStyle: React.CSSProperties =
      sizeNum === 20
        ? {
            left: '49.2%',
            top: '59.5%',
            width: '26.5%',
            aspectRatio: '169 / 260',
            transform: 'translate(-50%, -50%) rotate(-0.4deg)'
          }
        : sizeNum === 100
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
      sizeNum === 20
        ? 'object-cover object-[50%_54%] scale-[1.04]'
        : sizeNum === 100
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
        {/* Base Bottle Photograph (20ml, 50ml, or 100ml) */}
        <img
          src={bottleSrc}
          alt={`${perfumeName} — ${sizeNum}ml Flacon`}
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
            {/* Official Sticker Asset (Provides Gold Hairline Frame + 3D Gold 'ALA' Bottle Crest + 'AL AZHAR PERFUMES') */}
            <img
              src={labelStickerAsset}
              alt=""
              aria-hidden="true"
              className="w-full h-full object-fill brightness-[0.98] contrast-[1.06]"
            />

            {/* Seamless Matte Charcoal-Obsidian Print Plate covering static 'Musk Royale' while preserving the outer gold border */}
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

              {/* Bottom Micro Text: EXTRAIT DE PARFUM • {sizeMl}ML */}
              <div className="w-full pb-[2%] flex flex-col items-center">
                <span
                  className="font-mono-tabular font-semibold uppercase text-[#E2C178] tracking-[0.09em] leading-none whitespace-nowrap"
                  style={{ fontSize: '5.2cqi' }}
                >
                  EXTRAIT DE PARFUM • {sizeNum}ML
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
            {sizeNum}ml Flacon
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
