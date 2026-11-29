import React, { useEffect, useState } from 'react';
import brandLogo from '../assets/images/file_00000000c25c72069f91852668cddd92.png';

let cachedTransparentLogoUrl: string | null = null;
let pendingPromise: Promise<string> | null = null;

function processLogoTransparency(src: string): Promise<string> {
  if (cachedTransparentLogoUrl) {
    return Promise.resolve(cachedTransparentLogoUrl);
  }
  if (pendingPromise) {
    return pendingPromise;
  }

  pendingPromise = new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        const width = img.naturalWidth || 512;
        const height = img.naturalHeight || 512;
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(src);
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        const imageData = ctx.getImageData(0, 0, width, height);
        const data = imageData.data;

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];

          // Perceived luminance & warm gold dominance
          const maxChannel = Math.max(r, g, b);
          const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
          const goldWarmth = Math.max(0, r - b * 0.65);

          const signal = Math.max(luminance, maxChannel * 0.85, goldWarmth);

          if (signal <= 20) {
            // Pure black background -> completely transparent
            data[i + 3] = 0;
          } else if (signal < 72) {
            // Smooth feathered anti-aliased transition edge
            const normalized = (signal - 20) / (72 - 20);
            const smoothAlpha = normalized * normalized * (3 - 2 * normalized);
            data[i + 3] = Math.round(smoothAlpha * 255);
            // Slightly enrich dark edge pixels toward warm bronze/gold so no black fringe remains
            data[i] = Math.min(255, Math.round(r * 1.18 + 24));
            data[i + 1] = Math.min(255, Math.round(g * 1.12 + 16));
            data[i + 2] = Math.min(255, Math.round(b * 0.9));
          } else {
            // Bright metallic gold crest pixels -> full opacity & subtle luster boost
            data[i + 3] = 255;
            data[i] = Math.min(255, Math.round(r * 1.05));
            data[i + 1] = Math.min(255, Math.round(g * 1.03));
          }
        }

        ctx.putImageData(imageData, 0, 0);
        const resultUrl = canvas.toDataURL('image/png');
        cachedTransparentLogoUrl = resultUrl;
        resolve(resultUrl);
      } catch {
        resolve(src);
      }
    };
    img.onerror = () => resolve(src);
    img.src = src;
  });

  return pendingPromise;
}

interface BrandCrestProps {
  alt?: string;
  className?: string;
  imgClassName?: string;
  floating?: boolean;
  showHalo?: boolean;
  priority?: boolean;
}

export const BrandCrest: React.FC<BrandCrestProps> = React.memo(
  ({
    alt = 'AL AZHAR PERFUMES Official Crest',
    className = 'w-12 h-12',
    imgClassName = 'w-full h-full object-contain',
    floating = false,
    showHalo = false,
    priority = false
  }) => {
    const [processedSrc, setProcessedSrc] = useState<string | null>(cachedTransparentLogoUrl);

    useEffect(() => {
      if (cachedTransparentLogoUrl) return;
      let mounted = true;
      let idleId: number | null = null;
      let timerId: ReturnType<typeof setTimeout> | null = null;

      const run = () => {
        processLogoTransparency(brandLogo).then((url) => {
          if (mounted) setProcessedSrc(url);
        });
      };

      const w = window as Window & {
        requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
        cancelIdleCallback?: (id: number) => void;
      };

      if (typeof w.requestIdleCallback === 'function') {
        idleId = w.requestIdleCallback(run, { timeout: 300 });
      } else {
        timerId = setTimeout(run, 40);
      }

      return () => {
        mounted = false;
        if (idleId !== null && typeof w.cancelIdleCallback === 'function') {
          w.cancelIdleCallback(idleId);
        }
        if (timerId !== null) {
          clearTimeout(timerId);
        }
      };
    }, []);

    return (
      <div
        className={`relative inline-flex items-center justify-center select-none ${
          floating ? 'animate-crest-float' : ''
        } ${className}`}
      >
        {showHalo && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-6 rounded-full animate-ambient-breathe"
            style={{
              background:
                'radial-gradient(circle, rgba(212,175,55,0.24) 0%, rgba(197,160,89,0.10) 45%, transparent 72%)'
            }}
          />
        )}
        <img
          src={processedSrc || brandLogo}
          alt={alt}
          fetchPriority={priority ? 'high' : 'auto'}
          decoding="async"
          className={`${imgClassName} drop-shadow-[0_8px_22px_rgba(180,136,45,0.28)] transition-opacity duration-300`}
          style={
            !processedSrc
              ? {
                  WebkitMaskImage:
                    'radial-gradient(circle, rgba(0,0,0,1) 52%, rgba(0,0,0,0) 72%)',
                  maskImage: 'radial-gradient(circle, rgba(0,0,0,1) 52%, rgba(0,0,0,0) 72%)'
                }
              : undefined
          }
        />
      </div>
    );
  }
);
