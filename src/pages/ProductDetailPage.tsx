import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  MessageCircle,
  Zap,
  Check,
  Star,
  Plus,
  Minus,
  ShieldCheck,
  Clock,
  Sparkles,
  ArrowLeft
} from 'lucide-react';
import { BottleSize } from '../types/perfume';
import { useStore } from '../context/StoreContext';
import { PerfumeBottleDisplay } from '../components/PerfumeBottleDisplay';
import { ProductCard } from '../components/ProductCard';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { perfumes, storeSettings, addToCart, formatINR, buildWhatsAppProductUrl } = useStore();

  const perfume = perfumes.find((p) => p.slug === slug) || perfumes[0];

  const [selectedSize, setSelectedSize] = useState<BottleSize>('50ml');
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [activePyramidLayer, setActivePyramidLayer] = useState<'ALL' | 'TOP' | 'HEART' | 'BASE'>('ALL');

  useEffect(() => {
    window.scrollTo(0, 0);
    setSelectedSize('50ml');
    setQuantity(1);
  }, [perfume?.id]);

  if (!perfume) return null;

  const currentVariant =
    perfume.variants.find((v) => v.size === selectedSize) ||
    perfume.variants[1] ||
    perfume.variants[0];

  const savingsAmount = Math.max(0, currentVariant.originalPrice - currentVariant.price);
  const savingsPct =
    currentVariant.originalPrice > 0
      ? Math.round((savingsAmount / currentVariant.originalPrice) * 100)
      : 0;

  const handleAddToCart = () => {
    addToCart(perfume, selectedSize, quantity, true);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1600);
  };

  const handleQuickBuy = () => {
    addToCart(perfume, selectedSize, quantity, false);
    navigate('/checkout');
  };

  const relatedPerfumes = perfumes
    .filter(
      (p) =>
        p.id !== perfume.id &&
        (p.family === perfume.family || p.collectionTier === perfume.collectionTier)
    )
    .slice(0, 3);

  const longevityFillPct =
    perfume.longevity === '18+ Hours'
      ? 96
      : perfume.longevity === '12-16 Hours' || perfume.longevity === '14+ Hours'
      ? 88
      : 78;

  const sillageFillPct =
    perfume.sillage === 'Royal Trail' ? 95 : perfume.sillage === 'Commanding' ? 85 : 74;

  const sizeGalleryOptions: { size: BottleSize; label: string; subtitle: string }[] = [
    { size: '20ml', label: '20ml Travel Flacon', subtitle: 'Slim Pocket Crystal' },
    { size: '50ml', label: '50ml Signature', subtitle: 'Frosted Square Flacon' },
    { size: '100ml', label: '100ml Royal Reserve', subtitle: 'Sovereign Decanter' }
  ];

  return (
    <div className="bg-[#FAF9F6] min-h-screen text-[#1A1513] py-8 lg:py-14">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-[#524E48] mb-8">
          <Link to="/shop" className="hover:text-[#9A752C] flex items-center gap-1.5 transition-colors font-medium">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Vault (83 Scents)</span>
          </Link>
          <span>/</span>
          <Link
            to={`/shop?family=${encodeURIComponent(perfume.family)}`}
            className="hover:text-[#9A752C] transition-colors"
          >
            {perfume.family}
          </Link>
          <span>/</span>
          <span className="text-[#1A1513] font-medium truncate">{perfume.name}</span>
        </nav>

        {/* Contiguous Purchase Module */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column: Dynamic Bottle + Custom Label Gallery */}
          <div className="lg:col-span-6 lg:sticky lg:top-24 space-y-4">
            <div className="relative aspect-[4/3] w-full rounded-lg overflow-hidden bg-[#F8F5EE] border border-[#E6DCB8] luxury-shadow">
              <PerfumeBottleDisplay
                perfumeName={perfume.name}
                sizeMl={selectedSize}
                priority
                showWatermark
                className="w-full h-full transition-all duration-300"
              />
              <div className="absolute top-4 left-4 z-20 bg-white/90 backdrop-blur-xs border border-[#C5A059] px-3 py-1 text-xs font-semibold text-[#1A1513]">
                {perfume.arabicTitle}
              </div>
              <div className="absolute top-4 right-4 z-20 bg-[#1A1513]/85 backdrop-blur-xs border border-[#C5A059] px-2.5 py-1 text-[11px] font-mono-tabular text-[#F3E5AB]">
                SKU: {currentVariant.sku}
              </div>
            </div>

            {/* Interactive 20ml / 50ml / 100ml Bottle Preview Strip */}
            <div className="grid grid-cols-3 gap-3">
              {sizeGalleryOptions.map((opt) => {
                const isSelected = selectedSize === opt.size;
                return (
                  <button
                    key={opt.size}
                    type="button"
                    onClick={() => setSelectedSize(opt.size)}
                    className={`group relative rounded-lg overflow-hidden border text-left transition-all cursor-pointer bg-white ${
                      isSelected
                        ? 'border-[#C5A059] ring-2 ring-[#C5A059]/40 shadow-xs'
                        : 'border-[#E6DCB8] opacity-75 hover:opacity-100'
                    }`}
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden">
                      <PerfumeBottleDisplay
                        perfumeName={perfume.name}
                        sizeMl={opt.size}
                        compact
                      />
                    </div>
                    <div className="p-2 bg-[#FAF9F6] border-t border-[#E6DCB8] flex items-center justify-between">
                      <div>
                        <span className="font-mono-tabular text-xs font-bold text-[#1A1513] block leading-tight">
                          {opt.label}
                        </span>
                        <span className="text-[10px] text-[#524E48] block truncate">
                          {opt.subtitle}
                        </span>
                      </div>
                      {isSelected && (
                        <span className="w-2 h-2 rounded-full bg-[#C5A059] shrink-0" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Craftsmanship Provenance Note */}
            <div className="p-4 rounded bg-white border border-[#E6DCB8] flex items-center justify-between text-xs text-[#524E48] luxury-shadow">
              <span>{perfume.craftsmanshipNote}</span>
              <span className="font-mono-tabular font-semibold text-[#9A752C] shrink-0 ml-2">
                {perfume.oilConcentrationPct}% Pure Oil
              </span>
            </div>
          </div>

          {/* Right Column: Contiguous Purchase Module */}
          <div className="lg:col-span-6 bg-white border border-[#E6DCB8] rounded-lg p-6 sm:p-8 space-y-6 luxury-shadow-lg">
            {/* Unboxed Metadata Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#9A752C] font-medium">
              <div className="flex items-center gap-2">
                <span>{perfume.family}</span>
                <span aria-hidden="true">·</span>
                <span>{perfume.concentration}</span>
                <span aria-hidden="true">·</span>
                <span>{perfume.gender}</span>
              </div>
              <div className="flex items-center gap-1 text-[#C5A059] font-mono-tabular">
                <Star className="w-3.5 h-3.5 fill-[#C5A059]" />
                <span className="text-[#1A1513] font-semibold">{perfume.rating}</span>
                <span className="text-[#524E48]">({perfume.reviewCount} Patron Reviews)</span>
              </div>
            </div>

            {/* Title & Subtitle */}
            <div>
              <h1 className="font-serif-luxury text-3xl sm:text-4xl font-bold text-[#1A1513]">
                {perfume.name}
              </h1>
              <p className="text-sm text-[#524E48] mt-1">{perfume.subtitle}</p>
            </div>

            {/* Dynamic Price & Instant SKU Display */}
            <div className="p-4 rounded bg-[#F8F5EE] border border-[#E6DCB8] flex flex-wrap items-baseline justify-between gap-4">
              <div>
                <div className="flex items-baseline gap-3">
                  <span className="text-2xl sm:text-3xl font-mono-tabular font-bold text-[#1A1513]">
                    {formatINR(currentVariant.price)}
                  </span>
                  {currentVariant.originalPrice > currentVariant.price && (
                    <span className="text-sm font-mono-tabular text-[#524E48] line-through">
                      {formatINR(currentVariant.originalPrice)}
                    </span>
                  )}
                  {savingsPct > 0 && (
                    <span className="text-xs font-mono-tabular font-semibold text-emerald-700">
                      Save {savingsPct}% ({formatINR(savingsAmount)})
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#524E48] mt-1">
                  Official Atelier Pricing · Free Express Delivery above{' '}
                  {formatINR(storeSettings.free_shipping_threshold)}
                </p>
              </div>

              <div className="text-right">
                <span className="text-xs font-semibold text-emerald-700 block">
                  In Stock ({currentVariant.stockQuantity} left)
                </span>
                <span className="text-[11px] font-mono-tabular text-[#524E48]">
                  SKU: {currentVariant.sku}
                </span>
              </div>
            </div>

            {/* Bottle Size Variation Switcher (20ml, 50ml, 100ml) */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold uppercase tracking-wider text-[#9A752C]">
                  Select Flacon Volume (20ml / 50ml / 100ml)
                </span>
                <span className="text-[#524E48]">{currentVariant.concentrationLabel}</span>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {perfume.variants.map((variant) => {
                  const isSelected = selectedSize === variant.size;
                  return (
                    <button
                      key={variant.size}
                      type="button"
                      onClick={() => setSelectedSize(variant.size)}
                      className={`p-3 rounded text-left border transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[#F8F5EE] border-[#C5A059] ring-1 ring-[#C5A059]/30'
                          : 'bg-[#FAF9F6] border-[#E6DCB8] hover:border-[#C5A059]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono-tabular text-sm font-bold text-[#1A1513]">
                          {variant.size}
                        </span>
                        {variant.size === '20ml' && (
                          <span className="text-[10px] font-semibold text-[#524E48] uppercase">
                            Travel
                          </span>
                        )}
                        {variant.size === '50ml' && (
                          <span className="text-[10px] font-semibold text-[#9A752C] uppercase">
                            Signature
                          </span>
                        )}
                        {variant.size === '100ml' && (
                          <span className="text-[10px] font-semibold text-[#9A752C] uppercase">
                            Reserve
                          </span>
                        )}
                      </div>
                      <div className="flex items-baseline gap-1.5 mt-1">
                        <span className="font-mono-tabular text-xs font-bold text-[#9A752C]">
                          {formatINR(variant.price)}
                        </span>
                        {variant.originalPrice > variant.price && (
                          <span className="font-mono-tabular text-[10px] text-[#524E48] line-through">
                            {formatINR(variant.originalPrice)}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity & Primary Purchase CTAs */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-3">
                {/* Quantity Stepper */}
                <div className="flex items-center border border-[#E6DCB8] rounded bg-[#FAF9F6] h-12">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="px-3.5 h-full text-[#524E48] hover:text-[#1A1513] transition-colors cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-4 font-mono-tabular text-sm font-bold text-[#1A1513]">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    aria-label="Increase quantity"
                    className="px-3.5 h-full text-[#524E48] hover:text-[#1A1513] transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                {/* Add to Cart Button */}
                <button
                  type="button"
                  onClick={handleAddToCart}
                  className={`flex-1 h-12 px-6 rounded font-semibold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer luxury-shadow ${
                    addedFeedback
                      ? 'bg-emerald-700 text-white'
                      : 'bg-[#C5A059] hover:bg-[#B38E46] text-white'
                  }`}
                >
                  {addedFeedback ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Added to Your Royal Bag</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4" />
                      <span>
                        Add to Bag · {formatINR(currentVariant.price * quantity)}
                      </span>
                    </>
                  )}
                </button>
              </div>

              {/* Quick Buy (Direct Checkout for COD / Online) + 1-Click WhatsApp Order */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={handleQuickBuy}
                  className="py-3.5 px-4 rounded bg-[#F8F5EE] hover:bg-[#EFE9DA] border border-[#C5A059] text-[#1A1513] text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Zap className="w-4 h-4 text-[#9A752C]" />
                  <span>Quick Buy (COD / Online)</span>
                </button>

                <a
                  href={buildWhatsAppProductUrl(perfume, selectedSize, quantity)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-3.5 px-4 rounded bg-white hover:bg-[#F8F5EE] border border-[#C5A059] text-[#9A752C] text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Order via WhatsApp</span>
                </a>
              </div>
            </div>

            {/* Longevity & Sillage Performance Indicators */}
            <div className="pt-4 border-t border-[#E6DCB8] grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-3.5 rounded bg-[#FAF9F6] border border-[#E6DCB8]">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="text-[#524E48] flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#C5A059]" />
                    Longevity on Skin
                  </span>
                  <span className="font-mono-tabular text-[#1A1513] font-semibold">
                    {perfume.longevity}
                  </span>
                </div>
                <div className="w-full h-1.5 bg-[#E6DCB8] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#C5A059]"
                    style={{ width: `${longevityFillPct}%` }}
                  />
                </div>
              </div>

              <div className="p-3.5 rounded bg-[#FAF9F6] border border-[#E6DCB8]">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="text-[#524E48] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#C5A059]" />
                    Sillage Projection
                  </span>
                  <span className="text-[#1A1513] font-semibold">{perfume.sillage}</span>
                </div>
                <div className="w-full h-1.5 bg-[#E6DCB8] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#D4AF37]"
                    style={{ width: `${sillageFillPct}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Narrative Description */}
            <div className="pt-4 border-t border-[#E6DCB8] space-y-2">
              <h2 className="font-serif-luxury text-xl font-bold text-[#1A1513]">
                The Perfumer's Chronicle
              </h2>
              <p className="text-sm text-[#524E48] leading-relaxed">
                {perfume.story}
              </p>
            </div>

            {/* Trust Assurance Row */}
            <div className="pt-3 border-t border-[#E6DCB8] flex flex-wrap items-center justify-between gap-2 text-xs text-[#524E48]">
              <span className="flex items-center gap-1.5 font-medium text-[#1A1513]">
                <ShieldCheck className="w-4 h-4 text-[#C5A059]" />
                100% Authentic Natural Botanicals
              </span>
              <span>Tamper-Evident Royal Presentation Box</span>
            </div>
          </div>
        </div>

        {/* Interactive Olfactory Pyramid Breakdown Section */}
        <section className="mt-16 pt-14 border-t border-[#E6DCB8]">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-xs font-semibold text-[#9A752C] tracking-widest uppercase">
                Three-Stage Evolution on Skin
              </p>
              <h2 className="font-serif-luxury text-3xl sm:text-4xl font-bold text-[#1A1513] mt-1">
                Interactive Olfactory Pyramid
              </h2>
            </div>

            {/* Pyramid Layer Filter Tabs */}
            <div className="flex items-center gap-1 p-1 bg-[#F8F5EE] border border-[#E6DCB8] rounded-lg overflow-x-auto">
              {[
                { id: 'ALL', label: 'Complete Pyramid' },
                { id: 'TOP', label: 'Top Notes (0–30m)' },
                { id: 'HEART', label: 'Heart Notes (30m–4h)' },
                { id: 'BASE', label: 'Base Notes (4–16h+)' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActivePyramidLayer(tab.id as any)}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activePyramidLayer === tab.id
                      ? 'bg-[#C5A059] text-white'
                      : 'text-[#524E48] hover:text-[#1A1513]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Top Notes Card */}
            {(activePyramidLayer === 'ALL' || activePyramidLayer === 'TOP') && (
              <div className="p-6 rounded-lg bg-white border border-[#E6DCB8] space-y-4 luxury-shadow">
                <div className="flex items-center justify-between pb-3 border-b border-[#E6DCB8]">
                  <div>
                    <span className="text-xs font-semibold text-[#9A752C] uppercase tracking-wider">
                      01. Awakening · First 30 Minutes
                    </span>
                    <h3 className="font-serif-luxury text-2xl font-bold text-[#1A1513]">
                      Top Notes
                    </h3>
                  </div>
                  <span className="font-mono-tabular text-xs text-[#524E48]">Crown Tier</span>
                </div>
                <div className="space-y-4">
                  {perfume.pyramid.top.map((note) => (
                    <div key={note.name} className="space-y-1">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-semibold text-[#1A1513]">{note.name}</p>
                        <span className="text-xs text-[#9A752C]">{note.origin}</span>
                      </div>
                      <p className="text-xs text-[#524E48] leading-relaxed">
                        {note.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Heart Notes Card */}
            {(activePyramidLayer === 'ALL' || activePyramidLayer === 'HEART') && (
              <div className="p-6 rounded-lg bg-white border border-[#E6DCB8] space-y-4 luxury-shadow">
                <div className="flex items-center justify-between pb-3 border-b border-[#E6DCB8]">
                  <div>
                    <span className="text-xs font-semibold text-[#9A752C] uppercase tracking-wider">
                      02. The Core · 30 Mins to 4 Hours
                    </span>
                    <h3 className="font-serif-luxury text-2xl font-bold text-[#1A1513]">
                      Heart Notes
                    </h3>
                  </div>
                  <span className="font-mono-tabular text-xs text-[#524E48]">Soul Tier</span>
                </div>
                <div className="space-y-4">
                  {perfume.pyramid.heart.map((note) => (
                    <div key={note.name} className="space-y-1">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-semibold text-[#1A1513]">{note.name}</p>
                        <span className="text-xs text-[#9A752C]">{note.origin}</span>
                      </div>
                      <p className="text-xs text-[#524E48] leading-relaxed">
                        {note.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Base Notes Card */}
            {(activePyramidLayer === 'ALL' || activePyramidLayer === 'BASE') && (
              <div className="p-6 rounded-lg bg-white border border-[#E6DCB8] space-y-4 luxury-shadow">
                <div className="flex items-center justify-between pb-3 border-b border-[#E6DCB8]">
                  <div>
                    <span className="text-xs font-semibold text-[#9A752C] uppercase tracking-wider">
                      03. Royal Trail · 4 to 16+ Hours
                    </span>
                    <h3 className="font-serif-luxury text-2xl font-bold text-[#1A1513]">
                      Base Notes
                    </h3>
                  </div>
                  <span className="font-mono-tabular text-xs text-[#524E48]">Foundation</span>
                </div>
                <div className="space-y-4">
                  {perfume.pyramid.base.map((note) => (
                    <div key={note.name} className="space-y-1">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-semibold text-[#1A1513]">{note.name}</p>
                        <span className="text-xs text-[#9A752C]">{note.origin}</span>
                      </div>
                      <p className="text-xs text-[#524E48] leading-relaxed">
                        {note.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Complementary Creations */}
        <section className="mt-16 pt-14 border-t border-[#E6DCB8]">
          <div className="flex items-end justify-between mb-8">
            <div>
              <p className="text-xs font-semibold text-[#9A752C] tracking-widest uppercase">
                Layering & Companion Reserves
              </p>
              <h2 className="font-serif-luxury text-3xl font-bold text-[#1A1513] mt-1">
                Complementary Creations
              </h2>
            </div>
            <Link to="/shop" className="text-xs font-semibold text-[#9A752C] hover:underline">
              View All 83 Fragrances
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {relatedPerfumes.map((rel) => (
              <ProductCard key={rel.id} perfume={rel} />
            ))}
          </div>
        </section>
      </div>

      {/* Mobile Sticky Bottom Buy Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-30 lg:hidden bg-white/95 backdrop-blur-md border-t border-[#E6DCB8] px-4 py-2.5 flex items-center justify-between gap-3 luxury-shadow-lg">
        <div className="min-w-0">
          <p className="font-serif-luxury text-sm font-bold text-[#1A1513] truncate">
            {perfume.name} ({selectedSize})
          </p>
          <p className="font-mono-tabular text-xs font-semibold text-[#9A752C]">
            {formatINR(currentVariant.price)}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleAddToCart}
            className="px-4 py-2 bg-[#C5A059] text-white font-semibold text-xs rounded whitespace-nowrap cursor-pointer"
          >
            Add to Bag
          </button>
          <button
            type="button"
            onClick={handleQuickBuy}
            className="px-3 py-2 bg-[#F8F5EE] border border-[#C5A059] text-[#1A1513] font-semibold text-xs rounded whitespace-nowrap cursor-pointer"
          >
            Buy Now
          </button>
        </div>
      </div>
    </div>
  );
};
