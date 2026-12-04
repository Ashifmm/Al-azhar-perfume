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
  ArrowLeft,
  Droplets,
  Truck,
  Flame,
  Calendar,
  Award,
  CheckCircle2,
  PenLine,
  X
} from 'lucide-react';
import { BottleSize } from '../types/perfume';
import { getCustomUploadedImages } from '../data/storeDefaults';
import { useStore } from '../context/StoreContext';
import { PerfumeBottleDisplay, normalizeBottleSizeMl } from '../components/PerfumeBottleDisplay';
import { ProductCard } from '../components/ProductCard';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const {
    perfumes,
    storeSettings,
    addToCart,
    formatINR,
    buildWhatsAppProductUrl,
    currentCustomer,
    getReviewsForProduct,
    addProductReview,
    isLoadingData,
    cloudSyncError,
    refreshStoreData
  } = useStore();

  const perfume = perfumes.find((p) => p.slug === slug);
  const isAttar = perfume?.mainCategory === 'Attar';
  const subCatLabel = perfume?.subCategory || perfume?.family || 'Woody & Oudh';
  const customImages = getCustomUploadedImages(perfume);
  const customImagesKey = customImages.join('|');

  const getDefaultSizeForPerfume = (): BottleSize => {
    if (!perfume || !perfume.variants || perfume.variants.length === 0) {
      return isAttar ? '6ml' : '50ml';
    }
    if (isAttar) {
      const match6 = perfume.variants.find((v) => v.size.toLowerCase() === '6ml');
      if (match6) return match6.size;
    } else {
      const match50 = perfume.variants.find((v) => v.size.toLowerCase() === '50ml');
      if (match50) return match50.size;
    }
    return perfume.variants[0].size;
  };

  const [selectedSize, setSelectedSize] = useState<BottleSize>(getDefaultSizeForPerfume);
  const [activeImageIndex, setActiveImageIndex] = useState<number>(0);
  const [customImgError, setCustomImgError] = useState<boolean>(false);
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [activePyramidLayer, setActivePyramidLayer] = useState<'ALL' | 'TOP' | 'HEART' | 'BASE'>('ALL');

  // Customer "Write a Review" Form State
  const [isReviewFormOpen, setIsReviewFormOpen] = useState(false);
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [reviewerName, setReviewerName] = useState<string>(currentCustomer?.fullName || '');
  const [reviewTitle, setReviewTitle] = useState<string>('');
  const [reviewComment, setReviewComment] = useState<string>('');
  const [reviewSizePurchased, setReviewSizePurchased] = useState<string>('');
  const [isSubmittingReview, setIsSubmittingReview] = useState<boolean>(false);
  const [reviewBanner, setReviewBanner] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    setActiveImageIndex(0);
    setCustomImgError(false);
    setReviewBanner(null);
    setIsReviewFormOpen(false);
    if (perfume && perfume.variants && perfume.variants.length > 0) {
      let defaultSz = perfume.variants[0].size;
      if (perfume.mainCategory === 'Attar') {
        const match6 = perfume.variants.find((v) => v.size.toLowerCase() === '6ml');
        if (match6) defaultSz = match6.size;
      } else {
        const match50 = perfume.variants.find((v) => v.size.toLowerCase() === '50ml');
        if (match50) defaultSz = match50.size;
      }
      setSelectedSize(defaultSz);
      setReviewSizePurchased(defaultSz);
    }
    setQuantity(1);
  }, [perfume?.id]);

  useEffect(() => {
    setCustomImgError(false);
    setActiveImageIndex((prev) => (customImages.length > 0 && prev >= customImages.length ? 0 : prev));
  }, [perfume?.id, customImagesKey, customImages.length, activeImageIndex]);

  useEffect(() => {
    if (currentCustomer?.fullName && !reviewerName) {
      setReviewerName(currentCustomer.fullName);
    }
  }, [currentCustomer, reviewerName]);

  // Keep selectedSize valid if variants change dynamically
  useEffect(() => {
    if (perfume && perfume.variants && perfume.variants.length > 0) {
      const exists = perfume.variants.some((v) => v.size === selectedSize);
      if (!exists) {
        setSelectedSize(perfume.variants[0].size);
      }
    }
  }, [perfume, selectedSize]);

  if (!perfume) {
    if (isLoadingData) {
      return (
        <div className="bg-[#FAF9F6] min-h-screen py-8 lg:py-14 px-4 sm:px-8">
          <div className="max-w-[1280px] mx-auto space-y-8">
            <div className="h-4 w-64 rounded bg-[#EFE8D5] animate-pulse" />
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              <div className="lg:col-span-6 space-y-4">
                <div className="aspect-[4/3.6] w-full rounded-xl bg-[#F5EFE2] border border-[#E6DCB8] animate-pulse" />
                <div className="grid grid-cols-3 gap-3">
                  {Array.from({ length: 3 }).map((_, idx) => (
                    <div key={idx} className="aspect-[4/3] rounded-lg bg-[#EFE8D5] animate-pulse" />
                  ))}
                </div>
              </div>
              <div className="lg:col-span-6 bg-white border border-[#E6DCB8] rounded-xl p-6 sm:p-8 space-y-6">
                <div className="h-4 w-40 rounded bg-[#E6DCB8] animate-pulse" />
                <div className="h-10 w-3/4 rounded bg-[#EFE8D5] animate-pulse" />
                <div className="h-16 w-full rounded bg-[#F5EFE2] animate-pulse" />
                <div className="h-24 w-full rounded-lg bg-[#FAF7F2] border border-[#E6DCB8] animate-pulse" />
                <div className="grid grid-cols-3 gap-2.5">
                  {Array.from({ length: 3 }).map((_, idx) => (
                    <div key={idx} className="h-20 rounded-lg bg-[#F5EFE2] animate-pulse" />
                  ))}
                </div>
                <div className="h-12 w-full rounded-lg bg-[#EFE8D5] animate-pulse" />
              </div>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-[#FAF9F6] px-4 py-16">
        <div className="max-w-md w-full bg-white border border-[#E6DCB8] rounded-lg p-8 text-center luxury-shadow space-y-4">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#9A752C]">
            AL AZHAR PERFUMES
          </p>
          <h1 className="font-serif-luxury text-2xl font-bold text-[#1A1513]">
            {cloudSyncError ? 'Unable to Load Fragrance' : 'Fragrance Not Found'}
          </h1>
          <p className="text-sm text-[#524E48]">
            {cloudSyncError || 'This fragrance could not be located in the active vault.'}
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            {cloudSyncError && (
              <button
                type="button"
                onClick={() => refreshStoreData()}
                className="px-5 py-2.5 bg-[#C5A059] hover:bg-[#B38E46] text-white text-xs font-semibold uppercase tracking-wider rounded cursor-pointer"
              >
                Retry
              </button>
            )}
            <Link
              to="/shop"
              className="px-5 py-2.5 bg-[#F8F5EE] border border-[#E6DCB8] text-[#1A1513] text-xs font-semibold uppercase tracking-wider rounded"
            >
              Browse Collection
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const productReviews = getReviewsForProduct(perfume.id, perfume.slug);
  const totalReviewCount = productReviews.length;
  const averageRating =
    totalReviewCount > 0
      ? Number(
          (
            productReviews.reduce((acc, r) => acc + Number(r.rating || 5), 0) /
            totalReviewCount
          ).toFixed(1)
        )
      : Number((perfume.rating || 4.9).toFixed(1));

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

  const savingsAmount = Math.max(0, currentVariant.originalPrice - currentVariant.price);
  const savingsPct =
    currentVariant.originalPrice > 0
      ? Math.round((savingsAmount / currentVariant.originalPrice) * 100)
      : 0;

  const handleAddToCart = () => {
    if (!isAvailable) return;
    addToCart(perfume, currentVariant.size, quantity, true);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1600);
  };

  const handleQuickBuy = () => {
    if (!isAvailable) return;
    addToCart(perfume, currentVariant.size, quantity, false);
    navigate('/checkout');
  };

  const scrollToReviews = () => {
    const el = document.getElementById('customer-reviews-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewBanner(null);
    setIsSubmittingReview(true);
    try {
      const res = await addProductReview({
        productId: perfume.id,
        productSlug: perfume.slug,
        productName: perfume.name,
        reviewerName: reviewerName.trim(),
        rating: reviewRating,
        title: reviewTitle.trim(),
        comment: reviewComment.trim(),
        sizePurchased: reviewSizePurchased || currentVariant.size,
        verifiedBuyer: true
      });

      setReviewBanner({ ok: res.ok, text: res.message });
      if (res.ok) {
        setReviewTitle('');
        setReviewComment('');
        setReviewRating(5);
        setIsReviewFormOpen(false);
      }
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const relatedPerfumes = perfumes
    .filter(
      (p) =>
        p.id !== perfume.id &&
        (p.mainCategory === perfume.mainCategory ||
          p.subCategory === perfume.subCategory ||
          p.family === perfume.family)
    )
    .slice(0, 4);

  const longevityFillPct =
    perfume.longevity === '18+ Hours'
      ? 96
      : perfume.longevity === '12-16 Hours' || perfume.longevity === '14+ Hours'
      ? 90
      : 82;

  const sillageFillPct =
    perfume.sillage === 'Royal Trail' ? 95 : perfume.sillage === 'Commanding' ? 88 : 80;

  const getFlaconStyleSubtitle = (sizeLabel: string, sizeMlNum?: number) => {
    if (isAttar) return 'Pure Roll-On Crystal';
    const silhouette = normalizeBottleSizeMl(sizeLabel || sizeMlNum);
    if (silhouette === 20) return 'Slim Pocket Crystal';
    if (silhouette === 100) return 'Sovereign Decanter';
    return 'Frosted Square Flacon';
  };

  const topNotesLine =
    perfume.pyramid.top.map((n) => n.name).join(', ') || 'Kashmiri Saffron, Bergamot';
  const heartNotesLine =
    perfume.pyramid.heart.map((n) => n.name).join(', ') || 'Aged Cambodian Oudh, Taif Rose';
  const baseNotesLine =
    perfume.pyramid.base.map((n) => n.name).join(', ') || 'Royal Amber, Mysore Sandalwood';

  const starCounts = [5, 4, 3, 2, 1].map((star) => {
    const count = productReviews.filter((r) => Math.round(r.rating) === star).length;
    const pct = totalReviewCount > 0 ? Math.round((count / totalReviewCount) * 100) : 0;
    return { star, count, pct };
  });

  return (
    <div className="bg-[#FAF9F6] min-h-screen text-[#1A1513] py-8 lg:py-14 pb-24 lg:pb-16">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
        {/* Top Navigation Back & Breadcrumb */}
        <nav className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#524E48] mb-7">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/shop"
              className="hover:text-[#9A752C] flex items-center gap-1.5 transition-colors font-medium"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Fragrance Vault</span>
            </Link>
            <span className="text-[#C5A059]">/</span>
            <Link
              to={`/shop?category=${encodeURIComponent(perfume.mainCategory || 'Perfume')}`}
              className="hover:text-[#9A752C] transition-colors font-semibold text-[#9A752C]"
            >
              {isAttar ? 'Attars' : 'Perfumes'}
            </Link>
            <span className="text-[#C5A059]">/</span>
            <Link
              to={`/shop?category=${encodeURIComponent(perfume.mainCategory || 'Perfume')}&subCategory=${encodeURIComponent(subCatLabel)}`}
              className="hover:text-[#9A752C] transition-colors font-medium text-[#1A1513]"
            >
              {subCatLabel}
            </Link>
            <span className="text-[#C5A059]">/</span>
            <span className="text-[#524E48] truncate max-w-[180px] sm:max-w-xs">{perfume.name}</span>
          </div>

          <span className="hidden sm:inline-block font-mono-tabular text-[11px] text-[#9A752C] font-semibold">
            {perfume.arabicTitle}
          </span>
        </nav>

        {/* =================================================================== */}
        {/* EDITORIAL TWO-COLUMN SHOWCASE (DESKTOP) & STACKED FLOW (MOBILE)     */}
        {/* =================================================================== */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* LEFT / TOP GALLERY: Bottle Showcase Frame + Multi-Image / Flacon Switcher */}
          <div className="lg:col-span-6 lg:sticky lg:top-24 space-y-4">
            <div className="group relative aspect-[4/4.2] sm:aspect-[4/3.6] w-full rounded-xl overflow-hidden bg-[#FAF7F2] border border-[#C5A059]/70 luxury-shadow-lg">
              {/* Top Concentration Gold Badge */}
              <div className="absolute top-3.5 left-3.5 right-3.5 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
                <span className="px-3.5 py-1.5 rounded-full bg-[#1A1513]/90 backdrop-blur-xs border border-[#C5A059] text-[#F3E5AB] text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.14em] shadow-sm">
                  {isAttar
                    ? '100% PURE ALCOHOL-FREE ATTAR'
                    : 'EXTRAIT DE PARFUM • HIGH CONCENTRATION'}
                </span>

                <span className="px-2.5 py-1 rounded bg-white/95 backdrop-blur-xs border border-[#C5A059] text-[10px] font-mono-tabular font-semibold text-[#1A1513]">
                  SKU: {currentVariant.sku}
                </span>
              </div>

              {/* Main Bottle / Uploaded Image with Subtle Zoom-on-Hover */}
              <div className="w-full h-full overflow-hidden">
                {customImages.length > 0 && !customImgError ? (
                  <img
                    key={customImages[activeImageIndex] || customImages[0]}
                    src={customImages[activeImageIndex] || customImages[0]}
                    alt={`${perfume.name} — Photo ${activeImageIndex + 1}`}
                    loading="eager"
                    fetchPriority="high"
                    decoding="sync"
                    onError={() => setCustomImgError(true)}
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                ) : isLoadingData ? (
                  <div className="w-full h-full bg-[#EFE8D5] animate-pulse" />
                ) : (
                  <div className="w-full h-full transition-transform duration-700 ease-out group-hover:scale-105">
                    <PerfumeBottleDisplay
                      perfumeName={perfume.name}
                      sizeMl={currentVariant.sizeMl || currentVariant.size}
                      sizeLabel={currentVariant.size}
                      mainCategory={perfume.mainCategory}
                      subCategory={subCatLabel}
                      productId={perfume.id}
                      keyNotes={perfume.keyNotes}
                      priority
                      showWatermark
                      className="w-full h-full"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Smooth Multi-Image Thumbnail Switcher (when custom photos are uploaded) */}
            {customImages.length > 0 && !customImgError && (
              <div className="space-y-1.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9A752C]">
                  Gallery View ({customImages.length}{' '}
                  {customImages.length === 1 ? 'Photograph' : 'Photographs'})
                </p>
                <div className="flex items-center gap-3 overflow-x-auto pb-1">
                  {customImages.map((imgUrl, idx) => {
                    const isActive = activeImageIndex === idx;
                    return (
                      <button
                        key={imgUrl}
                        type="button"
                        onClick={() => setActiveImageIndex(idx)}
                        className={`relative w-20 h-20 rounded-lg overflow-hidden border-2 shrink-0 transition-all cursor-pointer bg-white ${
                          isActive
                            ? 'border-[#C5A059] ring-2 ring-[#C5A059]/40 shadow-xs'
                            : 'border-[#E6DCB8] opacity-75 hover:opacity-100'
                        }`}
                      >
                        <img
                          key={imgUrl}
                          src={imgUrl}
                          alt={`${perfume.name} thumbnail ${idx + 1}`}
                          width={80}
                          height={80}
                          loading="eager"
                          decoding="sync"
                          onError={() => setCustomImgError(true)}
                          className="w-full h-full object-cover"
                        />
                        {idx === 0 && (
                          <span className="absolute bottom-0 inset-x-0 bg-[#1A1513]/85 text-[#F3E5AB] text-[9px] font-semibold uppercase text-center py-0.5">
                            Primary
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Studio Bottle Size Thumbnail Switcher (when using studio bottle renders) */}
            {(customImages.length === 0 || customImgError) &&
              !isLoadingData &&
              perfume.variants.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9A752C]">
                  Interactive Flacon Presentation ({perfume.variants.map((v) => v.size).join(' • ')})
                </p>
                <div
                  className={`grid gap-3 ${
                    perfume.variants.length === 1
                      ? 'grid-cols-1 max-w-xs'
                      : perfume.variants.length === 2
                      ? 'grid-cols-2'
                      : perfume.variants.length >= 4
                      ? 'grid-cols-2 sm:grid-cols-4'
                      : 'grid-cols-3'
                  }`}
                >
                  {perfume.variants.map((variant) => {
                    const isSelected = currentVariant.size === variant.size;
                    return (
                      <button
                        key={variant.size}
                        type="button"
                        onClick={() => setSelectedSize(variant.size)}
                        className={`group relative rounded-lg overflow-hidden border text-left transition-all cursor-pointer bg-white ${
                          isSelected
                            ? 'border-[#C5A059] ring-2 ring-[#C5A059]/40 shadow-xs'
                            : 'border-[#E6DCB8] opacity-75 hover:opacity-100'
                        }`}
                      >
                        <div className="aspect-[4/3] w-full overflow-hidden">
                          <PerfumeBottleDisplay
                            perfumeName={perfume.name}
                            sizeMl={variant.sizeMl || variant.size}
                            sizeLabel={variant.size}
                            mainCategory={perfume.mainCategory}
                            subCategory={subCatLabel}
                            productId={perfume.id}
                            keyNotes={perfume.keyNotes}
                            compact
                          />
                        </div>
                        <div className="p-2 bg-[#FAF9F6] border-t border-[#E6DCB8] flex items-center justify-between">
                          <div className="min-w-0">
                            <span className="font-mono-tabular text-xs font-bold text-[#1A1513] block leading-tight truncate">
                              {variant.size} {isAttar ? 'Roll-On' : 'Flacon'}
                            </span>
                            <span className="text-[10px] text-[#524E48] block truncate">
                              {getFlaconStyleSubtitle(variant.size, variant.sizeMl)}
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
              </div>
            )}

            {/* Craftsmanship Provenance Note */}
            <div className="p-4 rounded-lg bg-white border border-[#E6DCB8] flex items-center justify-between text-xs text-[#524E48] luxury-shadow">
              <span className="flex items-center gap-2">
                <Award className="w-4 h-4 text-[#C5A059] shrink-0" />
                <span>{perfume.craftsmanshipNote}</span>
              </span>
              <span className="font-mono-tabular font-bold text-[#9A752C] shrink-0 ml-2">
                {perfume.oilConcentrationPct}% Pure Oil
              </span>
            </div>
          </div>

          {/* RIGHT / PRODUCT STORY & CONVERSION PANEL */}
          <div className="lg:col-span-6 bg-white border border-[#E6DCB8] rounded-xl p-6 sm:p-8 space-y-6 luxury-shadow-lg">
            {/* Category Breadcrumb Pill + Live Average Star Rating Pill */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-[#9A752C]">
                <span>{isAttar ? 'Attars' : 'Perfumes'}</span>
                <span>/</span>
                <span className="text-[#1A1513]">{subCatLabel}</span>
                <span>·</span>
                <span className="text-[#524E48]">{perfume.gender}</span>
              </div>

              <button
                type="button"
                onClick={scrollToReviews}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF7F2] hover:bg-[#F3ECE0] border border-[#C5A059] text-xs font-mono-tabular transition-colors cursor-pointer"
              >
                <Star className="w-3.5 h-3.5 fill-[#C5A059] text-[#C5A059]" />
                <span className="font-bold text-[#1A1513]">{averageRating}</span>
                <span className="text-[#9A752C]">•</span>
                <span className="text-[#524E48] underline decoration-[#C5A059]/60">
                  {totalReviewCount} {totalReviewCount === 1 ? 'Review' : 'Reviews'}
                </span>
              </button>
            </div>

            {/* Bold Serif Product Title & Subtitle */}
            <div>
              <h1 className="font-serif-luxury text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#1A1513] leading-tight">
                {perfume.name}
              </h1>
              <p className="text-sm text-[#524E48] mt-1.5 leading-relaxed">
                {perfume.story || perfume.shortDescription}
              </p>
            </div>

            {/* Price Display with MRP Strikethrough & % OFF Savings Badge */}
            <div className="p-4 sm:p-5 rounded-lg bg-[#FAF7F2] border border-[#C5A059]/60 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-baseline gap-3">
                  <span className="text-3xl sm:text-4xl font-mono-tabular font-bold text-[#1A1513]">
                    {formatINR(currentVariant.price)}
                  </span>
                  {currentVariant.originalPrice > currentVariant.price && (
                    <span className="text-base font-mono-tabular text-[#524E48] line-through">
                      MRP {formatINR(currentVariant.originalPrice)}
                    </span>
                  )}
                  {savingsPct > 0 && (
                    <span className="px-2.5 py-0.5 rounded bg-emerald-800 text-white text-xs font-mono-tabular font-bold uppercase tracking-wider">
                      {savingsPct}% OFF · Save {formatINR(savingsAmount)}
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#524E48] mt-1.5">
                  Inclusive of all royal packaging · Complimentary Express Shipping above{' '}
                  {formatINR(storeSettings.free_shipping_threshold)}
                </p>
              </div>

              <div className="text-right">
                {isAvailable ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                    <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
                    In Stock ({currentVariant.stockQuantity} Ready)
                  </span>
                ) : (
                  <span className="text-xs font-semibold text-red-700 block">
                    Currently Out of Stock
                  </span>
                )}
                <span className="text-[11px] font-mono-tabular text-[#524E48] block mt-0.5">
                  {currentVariant.size} {isAttar ? 'Roll-On Vial' : 'Spray Flacon'}
                </span>
              </div>
            </div>

            {/* Interactive Bottle Size Selector Pills */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold uppercase tracking-wider text-[#9A752C]">
                  Select Bottle Size
                </span>
                <span className="text-[#524E48] font-medium">
                  {currentVariant.concentrationLabel || `${currentVariant.size} · Extrait de Parfum`}
                </span>
              </div>

              <div className="flex flex-wrap gap-2.5">
                {perfume.variants.map((variant) => {
                  const isSelected = currentVariant.size === variant.size;
                  const sil = normalizeBottleSizeMl(variant.size);
                  const tierTag = isAttar
                    ? 'Pure Roll-On'
                    : sil === 20
                    ? 'Pocket Spray'
                    : sil === 100
                    ? 'Royal Reserve'
                    : 'Signature';

                  return (
                    <button
                      key={variant.size}
                      type="button"
                      onClick={() => setSelectedSize(variant.size)}
                      className={`flex-1 min-w-[115px] p-3 rounded-lg text-left border transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[#1A1513] text-[#F3E5AB] border-[#C5A059] shadow-sm'
                          : 'bg-[#FAF9F6] text-[#1A1513] border-[#E6DCB8] hover:border-[#C5A059]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-mono-tabular text-sm font-bold">
                          {variant.size}
                        </span>
                        <span
                          className={`text-[10px] font-semibold uppercase ${
                            isSelected ? 'text-[#C5A059]' : 'text-[#9A752C]'
                          }`}
                        >
                          {tierTag}
                        </span>
                      </div>
                      <div className="flex items-baseline gap-1.5 mt-1">
                        <span
                          className={`font-mono-tabular text-xs font-bold ${
                            isSelected ? 'text-white' : 'text-[#9A752C]'
                          }`}
                        >
                          {formatINR(variant.price)}
                        </span>
                        {variant.originalPrice > variant.price && (
                          <span
                            className={`font-mono-tabular text-[10px] line-through ${
                              isSelected ? 'text-[#E6DCB8]/70' : 'text-[#524E48]'
                            }`}
                          >
                            {formatINR(variant.originalPrice)}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Olfactory Notes Pyramid Cards (Visual 3-Tier Breakdown inside PDP) */}
            <div className="space-y-2.5 pt-1">
              <p className="text-xs font-bold uppercase tracking-wider text-[#9A752C]">
                Olfactory Notes Architecture
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {/* Top Notes */}
                <div className="p-3 rounded-lg bg-[#FAF7F2] border border-[#E6DCB8] space-y-1">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#9A752C]">
                    <Sparkles className="w-3.5 h-3.5 text-[#C5A059] shrink-0" />
                    <span>Top Notes (Opening)</span>
                  </div>
                  <p className="font-serif-luxury text-sm font-bold text-[#1A1513] leading-snug">
                    {topNotesLine}
                  </p>
                </div>

                {/* Heart Notes */}
                <div className="p-3 rounded-lg bg-[#FAF7F2] border border-[#E6DCB8] space-y-1">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#9A752C]">
                    <Droplets className="w-3.5 h-3.5 text-[#C5A059] shrink-0" />
                    <span>Heart Notes (Core)</span>
                  </div>
                  <p className="font-serif-luxury text-sm font-bold text-[#1A1513] leading-snug">
                    {heartNotesLine}
                  </p>
                </div>

                {/* Base Notes */}
                <div className="p-3 rounded-lg bg-[#FAF7F2] border border-[#E6DCB8] space-y-1">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#9A752C]">
                    <Flame className="w-3.5 h-3.5 text-[#C5A059] shrink-0" />
                    <span>Base Notes (Dry-Down)</span>
                  </div>
                  <p className="font-serif-luxury text-sm font-bold text-[#1A1513] leading-snug">
                    {baseNotesLine}
                  </p>
                </div>
              </div>
            </div>

            {/* Performance & Wearability Bars */}
            <div className="p-4 rounded-lg bg-[#FAF9F6] border border-[#E6DCB8] space-y-3">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#9A752C]">
                Performance &amp; Wearability Profile
              </p>

              {/* Bar 1: Longevity */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#524E48] flex items-center gap-1.5 font-medium">
                    <Clock className="w-3.5 h-3.5 text-[#C5A059]" />
                    <span>Longevity</span>
                  </span>
                  <span className="font-mono-tabular font-bold text-[#1A1513]">
                    {perfume.longevity || '12–16 Hours'}
                  </span>
                </div>
                <div className="w-full h-1.5 bg-[#E6DCB8] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#C5A059] to-[#9A752C]"
                    style={{ width: `${longevityFillPct}%` }}
                  />
                </div>
              </div>

              {/* Bar 2: Projection / Sillage */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#524E48] flex items-center gap-1.5 font-medium">
                    <Sparkles className="w-3.5 h-3.5 text-[#C5A059]" />
                    <span>Projection / Sillage</span>
                  </span>
                  <span className="font-bold text-[#1A1513]">
                    Strong &amp; Royal ({perfume.sillage})
                  </span>
                </div>
                <div className="w-full h-1.5 bg-[#E6DCB8] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#D4AF37] to-[#9A752C]"
                    style={{ width: `${sillageFillPct}%` }}
                  />
                </div>
              </div>

              {/* Bar 3: Best Occasion */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#524E48] flex items-center gap-1.5 font-medium">
                    <Calendar className="w-3.5 h-3.5 text-[#C5A059]" />
                    <span>Best Occasion</span>
                  </span>
                  <span className="font-bold text-[#1A1513]">
                    Evening, Wedding &amp; Daily Signature
                  </span>
                </div>
                <div className="w-full h-1.5 bg-[#E6DCB8] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#C5A059] to-[#D4AF37]"
                    style={{ width: '94%' }}
                  />
                </div>
              </div>
            </div>

            {/* Quantity & Primary Purchase CTAs */}
            <div className="space-y-3 pt-1">
              <div className="flex items-center gap-3">
                {/* Quantity Stepper */}
                <div className="flex items-center border border-[#E6DCB8] rounded-lg bg-[#FAF9F6] h-12">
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

                {/* Add to Bag Button */}
                <button
                  type="button"
                  disabled={!isAvailable}
                  onClick={handleAddToCart}
                  className={`flex-1 h-12 px-6 rounded-lg font-semibold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors luxury-shadow ${
                    !isAvailable
                      ? 'bg-stone-200 text-stone-500 cursor-not-allowed'
                      : addedFeedback
                      ? 'bg-emerald-700 text-white cursor-pointer'
                      : 'gold-foil-btn text-white cursor-pointer'
                  }`}
                >
                  {addedFeedback ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Added to Royal Bag</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4" />
                      <span>
                        {isAvailable
                          ? `Add to Bag · ${formatINR(currentVariant.price * quantity)}`
                          : 'Out of Stock'}
                      </span>
                    </>
                  )}
                </button>
              </div>

              {/* Direct Checkout & WhatsApp Concierge Order */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={!isAvailable}
                  onClick={handleQuickBuy}
                  className={`py-3.5 px-4 rounded-lg border text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors ${
                    !isAvailable
                      ? 'bg-stone-100 border-stone-200 text-stone-400 cursor-not-allowed'
                      : 'bg-[#1A1513] hover:bg-[#2B2320] border-[#C5A059] text-[#F3E5AB] cursor-pointer'
                  }`}
                >
                  <Zap className="w-4 h-4 text-[#C5A059]" />
                  <span>Buy Now (COD / Online)</span>
                </button>

                <a
                  href={buildWhatsAppProductUrl(perfume, currentVariant.size, quantity)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-3.5 px-4 rounded-lg bg-[#FAF7F2] hover:bg-[#F1EADE] border border-[#C5A059] text-[#1A1513] text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[#9A752C]" />
                  <span>Direct WhatsApp Order</span>
                </a>
              </div>
            </div>

            {/* 3-Icon Luxury Trust Strip */}
            <div className="pt-4 border-t border-[#E6DCB8] grid grid-cols-3 gap-2 text-center">
              <div className="p-2.5 rounded-lg bg-[#FAF9F6] border border-[#E6DCB8]/80 flex flex-col items-center gap-1">
                <Droplets className="w-4 h-4 text-[#9A752C]" />
                <span className="text-[11px] font-bold text-[#1A1513] leading-tight">
                  Long-Lasting Extrait
                </span>
                <span className="text-[10px] text-[#524E48]">High Oil Concentration</span>
              </div>

              <div className="p-2.5 rounded-lg bg-[#FAF9F6] border border-[#E6DCB8]/80 flex flex-col items-center gap-1">
                <Truck className="w-4 h-4 text-[#9A752C]" />
                <span className="text-[11px] font-bold text-[#1A1513] leading-tight">
                  Pan-India Express Delivery
                </span>
                <span className="text-[10px] text-[#524E48]">COD &amp; Prepaid Available</span>
              </div>

              <div className="p-2.5 rounded-lg bg-[#FAF9F6] border border-[#E6DCB8]/80 flex flex-col items-center gap-1">
                <ShieldCheck className="w-4 h-4 text-[#9A752C]" />
                <span className="text-[11px] font-bold text-[#1A1513] leading-tight">
                  Safe Transit Guarantee
                </span>
                <span className="text-[10px] text-[#524E48]">Tamper-Evident Coffret</span>
              </div>
            </div>
          </div>
        </div>

        {/* =================================================================== */}
        {/* INTERACTIVE OLFACTORY PYRAMID DEEP-DIVE SECTION                     */}
        {/* =================================================================== */}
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

        {/* =================================================================== */}
        {/* CUSTOMER IMPRESSIONS & REVIEWS SECTION                              */}
        {/* =================================================================== */}
        <section
          id="customer-reviews-section"
          className="mt-16 pt-14 border-t border-[#E6DCB8] scroll-mt-24 space-y-8"
        >
          {/* Rating Summary Header Card */}
          <div className="bg-white border border-[#C5A059] rounded-xl p-6 sm:p-8 luxury-shadow">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Left: Average Rating Score */}
              <div className="lg:col-span-4 space-y-2 text-center lg:text-left lg:border-r lg:border-[#E6DCB8] lg:pr-8">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9A752C]">
                  Verified Patron Impressions
                </p>
                <h2 className="font-serif-luxury text-3xl sm:text-4xl font-bold text-[#1A1513]">
                  Customer Reviews
                </h2>
                <div className="flex items-center justify-center lg:justify-start gap-3 pt-1">
                  <span className="font-mono-tabular text-4xl font-bold text-[#1A1513]">
                    {averageRating}
                  </span>
                  <div>
                    <div className="flex items-center gap-0.5 text-[#C5A059]">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`w-4 h-4 ${
                            star <= Math.round(averageRating)
                              ? 'fill-[#C5A059] text-[#C5A059]'
                              : 'text-[#E6DCB8]'
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-xs text-[#524E48] mt-0.5">
                      {averageRating} out of 5 · Based on{' '}
                      <strong className="text-[#1A1513]">{totalReviewCount}</strong>{' '}
                      {totalReviewCount === 1 ? 'review' : 'reviews'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Middle: Star Distribution Bars */}
              <div className="lg:col-span-5 space-y-2">
                {starCounts.map(({ star, count, pct }) => (
                  <div key={star} className="flex items-center gap-3 text-xs">
                    <span className="w-12 font-mono-tabular font-semibold text-[#1A1513] flex items-center gap-1">
                      <span>{star}</span>
                      <Star className="w-3 h-3 fill-[#C5A059] text-[#C5A059]" />
                    </span>
                    <div className="flex-1 h-2 bg-[#FAF7F2] border border-[#E6DCB8] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#C5A059] transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="w-8 text-right font-mono-tabular text-[#524E48]">
                      {count}
                    </span>
                  </div>
                ))}
              </div>

              {/* Right: Prominent "Write a Review" CTA */}
              <div className="lg:col-span-3 flex flex-col items-center lg:items-end justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsReviewFormOpen((prev) => !prev)}
                  className="w-full sm:w-auto px-6 py-3.5 gold-foil-btn text-white text-xs font-semibold uppercase tracking-wider rounded-lg flex items-center justify-center gap-2 transition-all cursor-pointer luxury-shadow"
                >
                  {isReviewFormOpen ? (
                    <>
                      <X className="w-4 h-4" />
                      <span>Close Review Form</span>
                    </>
                  ) : (
                    <>
                      <PenLine className="w-4 h-4" />
                      <span>Write a Review</span>
                    </>
                  )}
                </button>
                <p className="text-[11px] text-[#524E48] text-center lg:text-right">
                  Share your experience with {perfume.name}
                </p>
              </div>
            </div>

            {/* Review Submission Toast Banner */}
            {reviewBanner && (
              <div
                className={`mt-6 p-4 rounded-lg border text-xs font-semibold flex items-center justify-between ${
                  reviewBanner.ok
                    ? 'bg-[#F8F5EE] border-[#C5A059] text-[#1A1513]'
                    : 'bg-red-50 border-red-300 text-red-800'
                }`}
              >
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>{reviewBanner.text}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setReviewBanner(null)}
                  className="text-[#524E48] hover:text-[#1A1513] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Expandable Interactive "Write a Review" Form */}
            {isReviewFormOpen && (
              <form
                onSubmit={handleSubmitReview}
                className="mt-8 pt-6 border-t border-[#E6DCB8] bg-[#FAF9F6] rounded-xl p-5 sm:p-6 space-y-5"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-widest text-[#9A752C]">
                      Share Your Impression
                    </p>
                    <h3 className="font-serif-luxury text-2xl font-bold text-[#1A1513]">
                      Review {perfume.name}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsReviewFormOpen(false)}
                    className="p-1.5 text-[#524E48] hover:text-[#1A1513] cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* 1-to-5 Interactive Golden Star Selector */}
                <div>
                  <label className="block text-xs font-semibold text-[#1A1513] mb-2">
                    Your Overall Rating *
                  </label>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => {
                      const active = (hoverRating || reviewRating) >= star;
                      return (
                        <button
                          key={star}
                          type="button"
                          onMouseEnter={() => setHoverRating(star)}
                          onMouseLeave={() => setHoverRating(0)}
                          onClick={() => setReviewRating(star)}
                          className="p-1.5 rounded-lg bg-white border border-[#E6DCB8] hover:border-[#C5A059] transition-colors cursor-pointer"
                          aria-label={`Rate ${star} out of 5 stars`}
                        >
                          <Star
                            className={`w-6 h-6 transition-colors ${
                              active
                                ? 'fill-[#C5A059] text-[#C5A059]'
                                : 'text-[#D8C99E]'
                            }`}
                          />
                        </button>
                      );
                    })}
                    <span className="ml-2 text-xs font-mono-tabular font-bold text-[#9A752C]">
                      {reviewRating} / 5 Stars
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#1A1513] mb-1.5">
                      Your Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={reviewerName}
                      onChange={(e) => setReviewerName(e.target.value)}
                      placeholder="e.g. Nawabzada Tariq Khan"
                      className="w-full bg-white border border-[#E6DCB8] rounded-lg px-3.5 py-2.5 text-sm text-[#1A1513] focus:outline-none focus:border-[#C5A059]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#1A1513] mb-1.5">
                      Bottle Size Purchased (Optional)
                    </label>
                    <select
                      value={reviewSizePurchased || currentVariant.size}
                      onChange={(e) => setReviewSizePurchased(e.target.value)}
                      className="w-full bg-white border border-[#E6DCB8] rounded-lg px-3.5 py-2.5 text-sm text-[#1A1513] focus:outline-none focus:border-[#C5A059]"
                    >
                      {perfume.variants.map((v) => (
                        <option key={v.size} value={v.size}>
                          {v.size} {isAttar ? 'Roll-On' : 'Flacon'}
                        </option>
                      ))}
                      {!perfume.variants.some((v) => v.size === '20ml') && (
                        <option value="20ml">20ml Flacon</option>
                      )}
                      {!perfume.variants.some((v) => v.size === '50ml') && (
                        <option value="50ml">50ml Flacon</option>
                      )}
                      {!perfume.variants.some((v) => v.size === '100ml') && (
                        <option value="100ml">100ml Flacon</option>
                      )}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1A1513] mb-1.5">
                    Review Headline *
                  </label>
                  <input
                    type="text"
                    required
                    value={reviewTitle}
                    onChange={(e) => setReviewTitle(e.target.value)}
                    placeholder="e.g. Amazing longevity and royal projection!"
                    className="w-full bg-white border border-[#E6DCB8] rounded-lg px-3.5 py-2.5 text-sm text-[#1A1513] focus:outline-none focus:border-[#C5A059]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1A1513] mb-1.5">
                    Detailed Impression &amp; Longevity Feedback *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Describe how the notes unfold on your skin, projection, and longevity..."
                    className="w-full bg-white border border-[#E6DCB8] rounded-lg px-3.5 py-2.5 text-sm text-[#1A1513] focus:outline-none focus:border-[#C5A059]"
                  />
                </div>

                <div className="flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setIsReviewFormOpen(false)}
                    className="px-4 py-2.5 bg-white border border-[#E6DCB8] text-xs font-semibold rounded-lg cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmittingReview}
                    className="px-6 py-2.5 gold-foil-btn text-white text-xs font-semibold uppercase tracking-wider rounded-lg cursor-pointer luxury-shadow"
                  >
                    {isSubmittingReview ? 'Publishing Review...' : 'Submit Verified Review'}
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Reviews Grid */}
          {productReviews.length === 0 ? (
            <div className="bg-white border border-[#E6DCB8] rounded-xl p-10 text-center space-y-3 luxury-shadow">
              <Star className="w-10 h-10 text-[#C5A059] mx-auto" />
              <h3 className="font-serif-luxury text-2xl font-bold text-[#1A1513]">
                Be the First Patron to Review {perfume.name}
              </h3>
              <p className="text-xs text-[#524E48] max-w-md mx-auto">
                Share your olfactory impression of {perfume.name} with fellow collectors.
              </p>
              <button
                type="button"
                onClick={() => setIsReviewFormOpen(true)}
                className="px-5 py-2.5 bg-[#C5A059] text-white text-xs font-semibold uppercase tracking-wider rounded-lg cursor-pointer"
              >
                Write First Review
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {productReviews.map((review) => (
                <article
                  key={review.id}
                  className="bg-white border border-[#E6DCB8] rounded-xl p-6 space-y-3.5 luxury-shadow flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-[#F8F5EE] border border-[#C5A059] flex items-center justify-center font-serif-luxury text-lg font-bold text-[#9A752C] shrink-0">
                          {review.reviewerName.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h4 className="text-sm font-bold text-[#1A1513]">
                              {review.reviewerName}
                            </h4>
                            {review.verifiedBuyer && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[10px] font-semibold text-emerald-800">
                                <CheckCircle2 className="w-3 h-3 text-emerald-700" />
                                Verified Buyer
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 text-[11px] text-[#524E48] mt-0.5">
                            <span>{review.createdAt}</span>
                            {review.sizePurchased && (
                              <>
                                <span>·</span>
                                <span className="font-mono-tabular font-semibold text-[#9A752C]">
                                  Purchased: {review.sizePurchased}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-0.5 text-[#C5A059] shrink-0">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`w-3.5 h-3.5 ${
                              star <= review.rating
                                ? 'fill-[#C5A059] text-[#C5A059]'
                                : 'text-[#E6DCB8]'
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    <div>
                      <h5 className="font-serif-luxury text-lg font-bold text-[#1A1513]">
                        “{review.title}”
                      </h5>
                      <p className="text-xs sm:text-sm text-[#524E48] leading-relaxed mt-1">
                        {review.comment}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Complementary Creations */}
        <section className="mt-16 pt-14 border-t border-[#E6DCB8]">
          <div className="flex items-end justify-between mb-8">
            <div>
              <p className="text-xs font-semibold text-[#9A752C] tracking-widest uppercase">
                Layering &amp; Companion Reserves
              </p>
              <h2 className="font-serif-luxury text-3xl font-bold text-[#1A1513] mt-1">
                Complementary Creations
              </h2>
            </div>
            <Link to="/shop" className="text-xs font-semibold text-[#9A752C] hover:underline">
              View All {perfumes.length} Fragrances
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-4 gap-4 md:gap-5">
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
            {perfume.name} ({currentVariant.size})
          </p>
          <p className="font-mono-tabular text-xs font-semibold text-[#9A752C]">
            {formatINR(currentVariant.price)}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={!isAvailable}
            onClick={handleAddToCart}
            className="px-4 py-2 bg-[#C5A059] disabled:bg-stone-300 text-white font-semibold text-xs rounded whitespace-nowrap cursor-pointer"
          >
            {isAvailable ? 'Add to Bag' : 'Sold Out'}
          </button>
          <button
            type="button"
            disabled={!isAvailable}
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
