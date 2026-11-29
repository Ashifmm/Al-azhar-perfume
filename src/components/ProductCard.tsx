import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Check } from 'lucide-react';
import { motion } from 'motion/react';
import { Perfume, BottleSize } from '../types/perfume';
import { getCustomUploadedImages } from '../data/storeDefaults';
import { useStore } from '../context/StoreContext';
import { PerfumeBottleDisplay } from './PerfumeBottleDisplay';

interface ProductCardProps {
  perfume: Perfume;
}

export const ProductCard: React.FC<ProductCardProps> = React.memo(({ perfume }) => {
  const isAttar = perfume.mainCategory === 'Attar';
  const subCatLabel = perfume.subCategory || perfume.family;
  const customImages = getCustomUploadedImages(perfume);

  const getInitialSize = (): BottleSize => {
    if (!perfume.variants || perfume.variants.length === 0) return isAttar ? '6ml' : '50ml';
    if (isAttar) {
      const has6ml = perfume.variants.find((v) => v.size.toLowerCase() === '6ml');
      if (has6ml) return has6ml.size;
    } else {
      const has50ml = perfume.variants.find((v) => v.size.toLowerCase() === '50ml');
      if (has50ml) return has50ml.size;
    }
    return perfume.variants[0].size;
  };

  const [selectedSize, setSelectedSize] = useState<BottleSize>(getInitialSize);
  const [justAdded, setJustAdded] = useState(false);
  const [customImgFailed, setCustomImgFailed] = useState(false);
  const { addToCart, formatINR } = useStore();

  useEffect(() => {
    setCustomImgFailed(false);
  }, [customImages[0]]);

  // Keep selectedSize synced if the admin updates this perfume's variants dynamically
  useEffect(() => {
    if (perfume.variants && perfume.variants.length > 0) {
      const stillExists = perfume.variants.some((v) => v.size === selectedSize);
      if (!stillExists) {
        setSelectedSize(perfume.variants[0].size);
      }
    }
  }, [perfume.variants, selectedSize]);

  const currentVariant =
    perfume.variants.find((v) => v.size === selectedSize) ||
    perfume.variants[0] || {
      size: isAttar ? '6ml' : '50ml',
      sizeMl: isAttar ? 6 : 50,
      price: isAttar ? 599 : 999,
      originalPrice: isAttar ? 799 : 1399,
      stockQuantity: 25,
      sku: isAttar ? 'AZ-ATR-06' : 'AZ-050',
      inStock: true,
      concentrationLabel: isAttar ? '6ml · Pure Royal Attar' : '50ml · Extrait de Parfum'
    };

  const isAvailable = currentVariant.inStock !== false && currentVariant.stockQuantity > 0;

  const handleQuickAdd = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (!isAvailable) return;
      addToCart(perfume, currentVariant.size, 1, true);
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 1400);
    },
    [addToCart, perfume, currentVariant.size, isAvailable]
  );

  const primaryBadgeLabel =
    perfume.homepageBadge === 'Bestseller'
      ? '★ Bestseller'
      : perfume.homepageBadge === 'Royal Pick'
      ? '✦ Royal Pick'
      : perfume.homepageBadge === 'New Arrival'
      ? 'New Arrival'
      : isAttar
      ? 'Pure Royal Attar'
      : perfume.isBestseller
      ? '★ Bestseller'
      : perfume.isFeatured
      ? 'Royal Edition'
      : 'Extrait de Parfum';

  return (
    <motion.article
      initial={{ opacity: 0, y: 16, scale: 0.99 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: '-30px' }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="group bg-white border border-[#E6DCB8] hover:border-[#C5A059] rounded-lg overflow-hidden flex flex-col justify-between transition-all duration-300 hover:-translate-y-0.5 luxury-shadow"
    >
      <div>
        {/* Product Image Stage: Shows real uploaded photo if present, otherwise falls back to PerfumeBottleDisplay */}
        <Link
          to={`/product/${perfume.slug}`}
          className="block relative aspect-[4/3] w-full bg-[#F8F5EE] overflow-hidden border-b border-[#E6DCB8]/60"
        >
          {customImages.length > 0 && !customImgFailed ? (
            <div className="relative w-full h-full overflow-hidden bg-[#FAF7F2]">
              <img
                src={customImages[0]}
                alt={perfume.name}
                width={400}
                height={300}
                loading="lazy"
                decoding="async"
                onError={() => setCustomImgFailed(true)}
                className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-700 ease-out"
              />
              {customImages.length > 1 && (
                <span className="absolute bottom-2.5 right-2.5 z-20 px-2 py-0.5 rounded bg-[#1A1513]/80 text-[#F3E5AB] text-[10px] font-mono-tabular font-semibold border border-[#C5A059]/60">
                  +{customImages.length - 1} Photos
                </span>
              )}
            </div>
          ) : (
            <PerfumeBottleDisplay
              perfumeName={perfume.name}
              sizeMl={currentVariant.sizeMl || currentVariant.size}
              sizeLabel={currentVariant.size}
              mainCategory={perfume.mainCategory}
              subCategory={subCatLabel}
              productId={perfume.id}
              keyNotes={perfume.keyNotes}
              showWatermark
              className="w-full h-full group-hover:scale-[1.03] transition-transform duration-700 ease-out"
            />
          )}

          {/* Top-Left Gold-Foil Edition Badge */}
          <span className="absolute top-3 left-3 z-20 text-[10.5px] font-semibold tracking-wider uppercase text-[#1A1513] bg-gradient-to-r from-[#F8F5EE] via-[#EFE3C2] to-[#E5CE90] px-2.5 py-1 border border-[#C5A059] shadow-2xs">
            {primaryBadgeLabel}
          </span>
        </Link>

        {/* Card Content */}
        <div className="p-5">
          {/* Unboxed Metadata with typographic separators */}
          <div className="flex items-center gap-1.5 text-xs text-[#524E48] truncate">
            <span className="font-semibold text-[#9A752C]">
              {isAttar ? 'Attar' : 'Perfume'}
            </span>
            <span aria-hidden="true">·</span>
            <span>{subCatLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{perfume.longevity}</span>
          </div>

          <Link to={`/product/${perfume.slug}`} className="block mt-1.5">
            <h3 className="font-serif-luxury text-xl font-bold text-[#1A1513] group-hover:text-[#9A752C] transition-colors truncate">
              {perfume.name}
            </h3>
            <p className="text-xs text-[#524E48] mt-0.5 line-clamp-1">
              {perfume.subtitle}
            </p>
          </Link>

          {/* Key Notes inline unboxed text */}
          <p className="text-[11px] font-medium text-[#9A752C] mt-2.5 truncate">
            Notes: {perfume.keyNotes.join(' · ')}
          </p>

          {/* Dynamic Size Variant Switcher — Renders ONLY sizes configured for this perfume */}
          <div className="mt-4 flex flex-wrap items-center gap-1.5 p-1 bg-[#F8F5EE] rounded border border-[#E6DCB8]">
            {perfume.variants.map((v) => {
              const isSelected = currentVariant.size === v.size;
              return (
                <button
                  key={v.size}
                  type="button"
                  onClick={() => setSelectedSize(v.size)}
                  className={`flex-1 min-w-[54px] py-1.5 px-2 text-xs font-mono-tabular rounded transition-all duration-200 cursor-pointer whitespace-nowrap ${
                    isSelected
                      ? 'bg-white text-[#1A1513] border border-[#C5A059] font-semibold shadow-2xs'
                      : 'text-[#524E48] hover:text-[#1A1513] border border-transparent'
                  }`}
                >
                  {v.size}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Fixed-Height Price, Stock Display & Add to Bag Footer */}
      <div className="px-5 pb-5 pt-3 min-h-[68px] flex items-center justify-between gap-3 border-t border-[#E6DCB8]/60 bg-[#FAF9F6]/60">
        <div className="min-w-0">
          <div className="flex items-baseline gap-2">
            <span className="text-base font-mono-tabular font-bold text-[#1A1513] transition-all duration-150">
              {formatINR(currentVariant.price)}
            </span>
            {currentVariant.originalPrice > currentVariant.price && (
              <span className="text-xs font-mono-tabular text-[#524E48] line-through">
                {formatINR(currentVariant.originalPrice)}
              </span>
            )}
          </div>
          {isAvailable ? (
            <span className="text-[11px] font-mono-tabular text-emerald-800 font-medium block truncate">
              In Stock ({currentVariant.stockQuantity} left) · {currentVariant.size}
            </span>
          ) : (
            <span className="text-[11px] font-mono-tabular text-red-700 font-medium block truncate">
              Out of Stock · {currentVariant.size}
            </span>
          )}
        </div>

        <button
          type="button"
          disabled={!isAvailable}
          onClick={handleQuickAdd}
          className={`px-4 py-2 rounded text-xs font-semibold flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0 ${
            !isAvailable
              ? 'bg-stone-200 text-stone-500 cursor-not-allowed'
              : justAdded
              ? 'bg-emerald-700 text-white cursor-pointer'
              : 'gold-foil-btn text-white cursor-pointer'
          }`}
        >
          {justAdded ? (
            <>
              <Check className="w-3.5 h-3.5" />
              <span>Added</span>
            </>
          ) : (
            <>
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>{isAvailable ? 'Add to Bag' : 'Sold Out'}</span>
            </>
          )}
        </button>
      </div>
    </motion.article>
  );
});
