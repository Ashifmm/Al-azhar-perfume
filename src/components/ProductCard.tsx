import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Check } from 'lucide-react';
import { Perfume, BottleSize } from '../types/perfume';
import { useStore } from '../context/StoreContext';
import { LuxuryImage } from './LuxuryImage';

interface ProductCardProps {
  perfume: Perfume;
}

export const ProductCard: React.FC<ProductCardProps> = ({ perfume }) => {
  const [selectedSize, setSelectedSize] = useState<BottleSize>('50ml');
  const [justAdded, setJustAdded] = useState(false);
  const { addToCart, formatINR } = useStore();

  const currentVariant =
    perfume.variants.find((v) => v.size === selectedSize) ||
    perfume.variants[1] ||
    perfume.variants[0];

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(perfume, selectedSize, 1, true);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1400);
  };

  const primaryBadgeLabel = perfume.isBestseller
    ? 'Bestseller'
    : perfume.concentration === 'Pure Dehn Al Oudh'
    ? 'Pure Attar / Oudh'
    : 'Pure Attar / EDP';

  return (
    <article className="group bg-white border border-[#E6DCB8] hover:border-[#C5A059] rounded-lg overflow-hidden flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 luxury-shadow">
      <div>
        {/* Product Image: 70% visual lead on warm champagne backdrop */}
        <Link
          to={`/product/${perfume.slug}`}
          className="block relative aspect-[4/3] w-full bg-[#F8F5EE] overflow-hidden border-b border-[#E6DCB8]/60"
        >
          <LuxuryImage
            src={perfume.images[0]}
            alt={perfume.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />

          {/* Gold-foil style badge on image corner */}
          <span className="absolute top-3 left-3 text-[11px] font-semibold tracking-wider uppercase text-[#1A1513] bg-gradient-to-r from-[#F8F5EE] via-[#EFE3C2] to-[#E5CE90] px-2.5 py-1 border border-[#C5A059] shadow-2xs">
            {primaryBadgeLabel}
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

          {/* Interactive Size Variant Switcher (30ml, 50ml, 100ml) */}
          <div className="mt-4 flex items-center gap-1.5 p-1 bg-[#F8F5EE] rounded border border-[#E6DCB8]">
            {perfume.variants.map((v) => (
              <button
                key={v.size}
                type="button"
                onClick={() => setSelectedSize(v.size)}
                className={`flex-1 py-1 text-xs font-mono-tabular rounded transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  selectedSize === v.size
                    ? 'bg-white text-[#1A1513] border border-[#C5A059] font-semibold shadow-2xs'
                    : 'text-[#524E48] hover:text-[#1A1513]'
                }`}
              >
                {v.size}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Instant Price, Stock Display & Add to Bag Footer */}
      <div className="px-5 pb-5 pt-3 flex items-center justify-between gap-3 border-t border-[#E6DCB8]/60 bg-[#FAF9F6]/60">
        <div>
          <div className="flex items-baseline gap-2">
            <span className="text-base font-mono-tabular font-bold text-[#1A1513]">
              {formatINR(currentVariant.price)}
            </span>
            {currentVariant.originalPrice > currentVariant.price && (
              <span className="text-xs font-mono-tabular text-[#524E48] line-through">
                {formatINR(currentVariant.originalPrice)}
              </span>
            )}
          </div>
          <span className="text-[11px] font-mono-tabular text-emerald-800 font-medium block">
            In Stock ({currentVariant.stockQuantity} left) · {currentVariant.size}
          </span>
        </div>

        <button
          type="button"
          onClick={handleQuickAdd}
          className={`px-4 py-2 rounded text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            justAdded
              ? 'bg-emerald-700 text-white'
              : 'bg-[#C5A059] hover:bg-[#B38E46] text-white luxury-shadow'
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
    </article>
  );
};
