import React, { useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Check } from 'lucide-react';
import { motion } from 'motion/react';
import { Perfume, BottleSize } from '../types/perfume';
import { useStore } from '../context/StoreContext';
import { LuxuryImage } from './LuxuryImage';

interface ProductCardProps {
  perfume: Perfume;
}

export const ProductCard: React.FC<ProductCardProps> = React.memo(({ perfume }) => {
  const [selectedSize, setSelectedSize] = useState<BottleSize>('50ml');
  const [justAdded, setJustAdded] = useState(false);
  const { addToCart, formatINR } = useStore();

  const currentVariant =
    perfume.variants.find((v) => v.size === selectedSize) ||
    perfume.variants[1] ||
    perfume.variants[0];

  const handleQuickAdd = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      addToCart(perfume, selectedSize, 1, true);
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 1400);
    },
    [addToCart, perfume, selectedSize]
  );

  const primaryBadgeLabel = perfume.isBestseller
    ? 'Bestseller'
    : perfume.concentration === 'Pure Dehn Al Oudh'
    ? 'Pure Attar / Oudh'
    : 'Pure Attar / EDP';

  return (
    <motion.article
      initial={{ opacity: 0, y: 16, scale: 0.99 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: '-30px' }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="group bg-white border border-[#E6DCB8] hover:border-[#C5A059] rounded-lg overflow-hidden flex flex-col justify-between transition-all duration-300 hover:-translate-y-0.5 luxury-shadow"
    >
      <div>
        {/* Product Flacon Image with Brand Watermark Plaque */}
        <Link
          to={`/product/${perfume.slug}`}
          className="block relative aspect-[4/3] w-full bg-[#F8F5EE] overflow-hidden border-b border-[#E6DCB8]/60"
        >
          <LuxuryImage
            src={perfume.images[0]}
            alt={perfume.name}
            sizes="(max-width: 640px) 92vw, (max-width: 1024px) 45vw, 380px"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
          />

          {/* Top-Left Gold-Foil Edition Badge */}
          <span className="absolute top-3 left-3 z-10 text-[10.5px] font-semibold tracking-wider uppercase text-[#1A1513] bg-gradient-to-r from-[#F8F5EE] via-[#EFE3C2] to-[#E5CE90] px-2.5 py-1 border border-[#C5A059] shadow-2xs">
            {primaryBadgeLabel}
          </span>

          {/* Luxury Brand Watermark Plaque ("AL AZHAR PERFUMES") */}
          <span className="pointer-events-none absolute bottom-2.5 right-2.5 z-10 px-2.5 py-1 rounded-xs backdrop-blur-sm bg-white/70 border border-[#C5A059]/85 text-[9.5px] sm:text-[10px] font-serif-luxury font-bold tracking-[0.16em] uppercase text-[#1A1513] shadow-2xs whitespace-nowrap">
            AL AZHAR PERFUMES
          </span>
        </Link>

        {/* Card Content */}
        <div className="p-5">
          {/* Unboxed Metadata with typographic separators */}
          <div className="flex items-center gap-1.5 text-xs text-[#524E48] truncate">
            <span>{perfume.family}</span>
            <span aria-hidden="true">·</span>
            <span>{perfume.concentration}</span>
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

          {/* Smooth Interactive Size Variant Switcher (30ml, 50ml, 100ml) */}
          <div className="mt-4 flex items-center gap-1.5 p-1 bg-[#F8F5EE] rounded border border-[#E6DCB8]">
            {perfume.variants.map((v) => {
              const isSelected = selectedSize === v.size;
              return (
                <button
                  key={v.size}
                  type="button"
                  onClick={() => setSelectedSize(v.size)}
                  className={`flex-1 py-1.5 text-xs font-mono-tabular rounded transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0 ${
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

      {/* Fixed-Height Price, Stock Display & Add to Bag Footer (Zero Layout Jump) */}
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
          <span className="text-[11px] font-mono-tabular text-emerald-800 font-medium block truncate">
            In Stock ({currentVariant.stockQuantity} left) · {currentVariant.size}
          </span>
        </div>

        <button
          type="button"
          onClick={handleQuickAdd}
          className={`px-4 py-2 rounded text-xs font-semibold flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0 cursor-pointer ${
            justAdded
              ? 'bg-emerald-700 text-white'
              : 'gold-foil-btn text-white'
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
              <span>Add to Bag</span>
            </>
          )}
        </button>
      </div>
    </motion.article>
  );
});
