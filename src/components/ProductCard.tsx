import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Check, Star } from 'lucide-react';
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
  const [customImgLoaded, setCustomImgLoaded] = useState(false);
  const { addToCart, formatINR } = useStore();

  useEffect(() => {
    setCustomImgFailed(false);
    setCustomImgLoaded(false);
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

  const discountPct =
    currentVariant.originalPrice > currentVariant.price
      ? Math.round(
          ((currentVariant.originalPrice - currentVariant.price) / currentVariant.originalPrice) *
            100
        )
      : 0;

  const displayRating = Number(perfume.rating || 4.9).toFixed(1);
  const displayReviews = perfume.reviewCount ?? 84;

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
      ? 'Best Seller'
      : perfume.homepageBadge === 'Royal Pick'
      ? 'Royal Pick'
      : perfume.homepageBadge === 'New Arrival'
      ? 'New Arrival'
      : isAttar
      ? 'Pure Attar'
      : perfume.isBestseller
      ? 'Best Seller'
      : perfume.isFeatured
      ? 'Signature'
      : 'Extrait';

  return (
    <motion.article
      initial={{ opacity: 0, y: 12, scale: 0.99 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: '-20px' }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="group h-full bg-white border border-[#E6DCB8] hover:border-[#C5A059] rounded-xl overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-0.5 luxury-shadow"
    >
      {/* Product Image Stage */}
      <Link
        to={`/product/${perfume.slug}`}
        className="block relative aspect-square w-full bg-[#F8F5EE] overflow-hidden border-b border-[#E6DCB8]/60 shrink-0"
      >
        {customImages.length > 0 && !customImgFailed ? (
          <div className="relative w-full h-full overflow-hidden bg-[#F5EFE2]">
            {!customImgLoaded && (
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-[#EFE8D5] animate-pulse"
              />
            )}
            <img
              src={customImages[0]}
              alt={perfume.name}
              width={400}
              height={400}
              loading="lazy"
              decoding="async"
              onLoad={() => setCustomImgLoaded(true)}
              onError={() => setCustomImgFailed(true)}
              className={`w-full h-full object-cover group-hover:scale-[1.04] transition-all duration-500 ease-out ${
                customImgLoaded ? 'opacity-100' : 'opacity-0'
              }`}
            />
            {customImages.length > 1 && (
              <span className="absolute bottom-2 right-2 z-20 px-1.5 py-0.5 rounded bg-[#1A1513]/80 text-[#F3E5AB] text-[9px] font-mono-tabular font-semibold border border-[#C5A059]/60">
                +{customImages.length - 1}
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
            hideBottomBadges
            className="w-full h-full group-hover:scale-[1.03] transition-transform duration-700 ease-out"
          />
        )}

        {/* Top-Left Edition Badge Pill */}
        <span className="absolute top-2.5 left-2.5 z-20 rounded-full text-[9px] sm:text-[10px] font-bold tracking-wider uppercase text-[#1A1513] bg-gradient-to-r from-[#F8F5EE] via-[#EFE3C2] to-[#E5CE90] px-2.5 py-0.5 border border-[#C5A059] shadow-xs">
          {primaryBadgeLabel}
        </span>
      </Link>

      {/* Compact Card Body */}
      <div className="p-3 sm:p-4 flex flex-col flex-1">
        {/* Compact Metadata Row: Category Left | Rating & Reviews Right */}
        <div className="flex items-center justify-between gap-1.5 text-[10px] sm:text-[11px] text-[#524E48]">
          <span className="font-semibold uppercase tracking-wider text-[#9A752C] truncate min-w-0">
            {isAttar ? 'Attar' : 'Perfume'} · {subCatLabel}
          </span>
          <span className="inline-flex items-center gap-0.5 font-mono-tabular font-semibold text-[#1A1513] shrink-0">
            <Star className="w-3 h-3 fill-[#C5A059] text-[#C5A059]" />
            <span>{displayRating}</span>
            <span className="text-[#524E48]/75 font-normal">({displayReviews})</span>
          </span>
        </div>

        {/* 2-Line Clamped Product Title for Uniform Card Height */}
        <Link to={`/product/${perfume.slug}`} className="block mt-1.5">
          <h3 className="font-serif-luxury text-sm sm:text-base font-bold text-[#1A1513] group-hover:text-[#9A752C] transition-colors leading-snug line-clamp-2 min-h-[2.75rem]">
            {perfume.name}
          </h3>
        </Link>

        {/* Compact Size Variant Switcher */}
        <div className="mt-2 flex items-center gap-1 p-0.5 bg-[#F8F5EE] rounded-md border border-[#E6DCB8]">
          {perfume.variants.slice(0, 3).map((v) => {
            const isSelected = currentVariant.size === v.size;
            return (
              <button
                key={v.size}
                type="button"
                onClick={() => setSelectedSize(v.size)}
                className={`flex-1 py-1 px-1 text-[10px] sm:text-[11px] font-mono-tabular rounded transition-all duration-150 cursor-pointer whitespace-nowrap text-center ${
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

        {/* Bottom Aligned Price Row + Full-Width ADD TO CART CTA */}
        <div className="mt-auto pt-3 space-y-2.5">
          {/* Compact Single-Line Price, MRP & Discount % */}
          <div className="flex items-center justify-between gap-1.5 min-w-0">
            <div className="flex items-baseline gap-1.5 min-w-0 overflow-hidden">
              <span className="text-sm sm:text-base font-mono-tabular font-bold text-[#1A1513] whitespace-nowrap shrink-0">
                {formatINR(currentVariant.price)}
              </span>
              {currentVariant.originalPrice > currentVariant.price && (
                <span className="text-[10px] sm:text-xs font-mono-tabular text-[#524E48]/75 line-through whitespace-nowrap shrink-0">
                  {formatINR(currentVariant.originalPrice)}
                </span>
              )}
            </div>
            {discountPct > 0 && (
              <span className="text-[9px] sm:text-[10px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded whitespace-nowrap shrink-0">
                {discountPct}% OFF
              </span>
            )}
          </div>

          {/* Full-Width Sleek ADD TO CART Button */}
          <button
            type="button"
            disabled={!isAvailable}
            onClick={handleQuickAdd}
            className={`w-full h-9 sm:h-10 rounded-md text-[11px] sm:text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all whitespace-nowrap ${
              !isAvailable
                ? 'bg-stone-200 text-stone-500 cursor-not-allowed'
                : justAdded
                ? 'bg-emerald-700 text-white cursor-pointer'
                : 'gold-foil-btn text-white cursor-pointer'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="w-3.5 h-3.5 shrink-0" />
                <span>Added to Bag</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
                <span>{isAvailable ? 'ADD TO CART' : 'SOLD OUT'}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </motion.article>
  );
});
