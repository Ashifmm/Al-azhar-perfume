import React, { useState, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  MessageCircle,
  Star,
  Droplets,
  Truck,
  Sparkles,
  ShieldCheck
} from 'lucide-react';
import {
  HERITAGE_IMAGE,
  TESTIMONIALS,
  getCustomUploadedImages,
  isDefaultPlaceholderImageUrl
} from '../data/storeDefaults';
import {
  CollectionTier,
  AttarSubCategory,
  ATTAR_SUBCATEGORIES
} from '../types/perfume';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { LuxuryImage } from '../components/LuxuryImage';
import { PerfumeBottleDisplay } from '../components/PerfumeBottleDisplay';
import { RevealOnScroll } from '../components/RevealOnScroll';
import { BrandCrest } from '../components/BrandCrest';

interface GoldParticle {
  id: number;
  left: string;
  top: string;
  size: number;
  delay: string;
  duration: string;
}

const GOLD_DUST_PARTICLES: GoldParticle[] = [
  { id: 1, left: '12%', top: '72%', size: 4, delay: '0s', duration: '6.5s' },
  { id: 2, left: '22%', top: '48%', size: 3, delay: '1.2s', duration: '7.4s' },
  { id: 3, left: '31%', top: '78%', size: 5, delay: '2.4s', duration: '8.1s' },
  { id: 4, left: '44%', top: '64%', size: 3, delay: '0.7s', duration: '6.8s' },
  { id: 5, left: '56%', top: '76%', size: 4, delay: '1.9s', duration: '7.2s' },
  { id: 6, left: '68%', top: '52%', size: 5, delay: '3.1s', duration: '8.4s' },
  { id: 7, left: '79%', top: '70%', size: 3, delay: '0.4s', duration: '6.9s' },
  { id: 8, left: '88%', top: '58%', size: 4, delay: '2.1s', duration: '7.7s' },
  { id: 9, left: '18%', top: '34%', size: 3, delay: '2.8s', duration: '7.1s' },
  { id: 10, left: '82%', top: '32%', size: 4, delay: '1.5s', duration: '7.9s' }
];

export const HomePage: React.FC = () => {
  const {
    perfumes,
    homepageCategories,
    heroSpotlight,
    storeSettings,
    isLoadingData,
    isHeroReady,
    isCategoriesReady,
    cloudSyncError,
    refreshStoreData,
    getFormattedWhatsAppNumber,
    formatINR
  } = useStore();
  const [activeCollection, setActiveCollection] = useState<'All' | CollectionTier>('All');
  const [activeAttarSubCat, setActiveAttarSubCat] = useState<'All' | AttarSubCategory>('All');

  // Interactive 3D Hover-Tilt / Parallax state for the floating crystal flacon
  const [tilt, setTilt] = useState<{ rx: number; ry: number; gx: number; gy: number }>({
    rx: 0,
    ry: 0,
    gx: 50,
    gy: 50
  });

  const handleFlaconPointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const ry = (x - 0.5) * 16;
    const rx = (0.5 - y) * 14;
    setTilt({
      rx,
      ry,
      gx: Math.round(x * 100),
      gy: Math.round(y * 100)
    });
  }, []);

  const handleFlaconPointerLeave = useCallback(() => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 });
  }, []);

  const onlyPerfumes = useMemo(
    () => perfumes.filter((p) => (p.mainCategory || 'Perfume') === 'Perfume'),
    [perfumes]
  );

  const onlyAttars = useMemo(
    () => perfumes.filter((p) => p.mainCategory === 'Attar'),
    [perfumes]
  );

  // Admin-curated Perfumes pinned to Homepage (sorted by homepageOrder) — STRICT filter, NO fallback override
  const homepagePinnedPerfumes = useMemo(() => {
    return onlyPerfumes
      .filter((p) => p.isPublished !== false && p.status === 'active' && p.showOnHomepage === true)
      .sort((a, b) => (a.homepageOrder ?? 999) - (b.homepageOrder ?? 999));
  }, [onlyPerfumes]);

  // Admin-curated Attars pinned to Homepage (sorted by homepageOrder) — STRICT filter, NO fallback override
  const homepagePinnedAttars = useMemo(() => {
    return onlyAttars
      .filter((a) => a.isPublished !== false && a.status === 'active' && a.showOnHomepage === true)
      .sort((a, b) => (a.homepageOrder ?? 999) - (a.homepageOrder ?? 999));
  }, [onlyAttars]);

  const displayedPerfumes = useMemo(() => {
    if (activeCollection === 'All') {
      return homepagePinnedPerfumes.slice(0, 8);
    }
    return homepagePinnedPerfumes
      .filter((p) => {
        if (activeCollection === 'Bestsellers') {
          return p.homepageBadge === 'Bestseller' || p.isBestseller || p.collectionTier === 'Bestsellers';
        }
        if (activeCollection === 'Royal Editions') {
          return p.homepageBadge === 'Royal Pick' || p.collectionTier === 'Royal Editions';
        }
        if (activeCollection === 'New Arrivals') {
          return p.homepageBadge === 'New Arrival' || p.collectionTier === 'New Arrivals';
        }
        return p.collectionTier === activeCollection;
      })
      .slice(0, 8);
  }, [homepagePinnedPerfumes, activeCollection]);

  const displayedAttars = useMemo(() => {
    if (activeAttarSubCat === 'All') {
      return homepagePinnedAttars.slice(0, 8);
    }
    return homepagePinnedAttars
      .filter((a) => (a.subCategory || a.family) === activeAttarSubCat)
      .slice(0, 8);
  }, [homepagePinnedAttars, activeAttarSubCat]);

  const heroWhatsAppUrl = useMemo(
    () =>
      `https://wa.me/${getFormattedWhatsAppNumber()}?text=${encodeURIComponent(
        `Salam & Greetings ${storeSettings.store_name} Concierge, I would like a bespoke consultation on your Perfumes & Pure Royal Attars.`
      )}`,
    [getFormattedWhatsAppNumber, storeSettings.store_name]
  );

  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [failedCatUrls, setFailedCatUrls] = useState<Record<string, boolean>>({});

  // Resolve custom uploaded photo for the Hero Spotlight product ONLY after hero settings are ready
  const heroLinkedProduct = useMemo(
    () =>
      isHeroReady && (heroSpotlight.productId || heroSpotlight.productSlug)
        ? perfumes.find(
            (p) => p.id === heroSpotlight.productId || p.slug === heroSpotlight.productSlug
          )
        : undefined,
    [isHeroReady, perfumes, heroSpotlight.productId, heroSpotlight.productSlug]
  );

  const heroResolvedImage = useMemo(() => {
    if (!isHeroReady) return '';
    if (
      heroSpotlight.customImageUrl &&
      heroSpotlight.customImageUrl.trim() &&
      !isDefaultPlaceholderImageUrl(heroSpotlight.customImageUrl)
    ) {
      return heroSpotlight.customImageUrl.trim();
    }
    const customProdImgs = getCustomUploadedImages(heroLinkedProduct);
    return customProdImgs.length > 0 ? customProdImgs[0] : '';
  }, [isHeroReady, heroSpotlight.customImageUrl, heroLinkedProduct]);

  React.useEffect(() => {
    setHeroImgFailed(false);
  }, [heroResolvedImage]);

  // Resolve best image for each "Shop by Category" circle:
  // 1) Category's own custom Supabase image URL (100% priority)
  // 2) Representative product's custom Supabase image matching that category/subCategory
  // 3) Empty string -> cleanly falls back to photorealistic studio flacon visual (never initials)
  const getCategoryDisplayImage = useCallback(
    (cat: (typeof homepageCategories)[number]): string => {
      if (cat.imageUrl && !isDefaultPlaceholderImageUrl(cat.imageUrl)) {
        return cat.imageUrl.trim();
      }

      if (perfumes.length === 0) return '';

      // 2a. Match explicit perfumeNameFallback if it has a custom Supabase image
      if (cat.perfumeNameFallback) {
        const fallbackNeedle = cat.perfumeNameFallback.trim().toLowerCase();
        const namedMatch = perfumes.find(
          (p) =>
            p.name.trim().toLowerCase() === fallbackNeedle &&
            getCustomUploadedImages(p).length > 0
        );
        if (namedMatch) {
          return getCustomUploadedImages(namedMatch)[0];
        }
      }

      // 2b. Parse category/subCategory from targetUrl or cat.name
      let urlCategory = '';
      let urlSubCategory = '';
      try {
        const parsedUrl = new URL(cat.targetUrl || '/shop', 'https://alazharperfumes.com');
        urlCategory = (parsedUrl.searchParams.get('category') || '').trim().toLowerCase();
        urlSubCategory = (parsedUrl.searchParams.get('subCategory') || '').trim().toLowerCase();
      } catch {
        // ignore URL parse error
      }

      const nameLower = cat.name.trim().toLowerCase();
      const targetSub = urlSubCategory || (nameLower !== 'perfumes' && nameLower !== 'attars' ? nameLower : '');
      const targetMain =
        urlCategory ||
        (nameLower.includes('attar') || cat.mainCategoryFallback === 'Attar' ? 'attar' : 'perfume');

      if (targetSub) {
        const subMatch = perfumes.find((p) => {
          const pSub = (p.subCategory || p.family || '').trim().toLowerCase();
          return (
            (pSub === targetSub || pSub.includes(targetSub) || targetSub.includes(pSub)) &&
            getCustomUploadedImages(p).length > 0
          );
        });
        if (subMatch) {
          return getCustomUploadedImages(subMatch)[0];
        }
      }

      const mainMatch = perfumes.find(
        (p) =>
          (p.mainCategory || 'Perfume').toLowerCase() === targetMain &&
          getCustomUploadedImages(p).length > 0
      );
      if (mainMatch) {
        return getCustomUploadedImages(mainMatch)[0];
      }

      return '';
    },
    [perfumes]
  );

  return (
    <div className="bg-[#FAF9F6] text-[#1A1513]">
      {/* Section 1: Dynamic Interactive Hero Masterpiece */}
      <section className="relative min-h-[calc(100svh-4rem)] sm:min-h-[calc(100svh-5rem)] flex items-center justify-center border-b border-[#E6DCB8] bg-gradient-to-b from-[#FFFFFF] via-[#FAF9F6] to-[#F5EFE2] overflow-hidden px-4 sm:px-8 py-10 sm:py-14">
        {/* 1. Breathing Ambient Champagne & Pearl Lighting + Soft Golden Light Rays */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[540px] h-[540px] sm:w-[760px] sm:h-[760px] rounded-full animate-ambient-breathe"
          style={{
            background:
              'radial-gradient(circle, rgba(212,175,55,0.20) 0%, rgba(197,160,89,0.09) 42%, transparent 72%)'
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/3 -left-24 w-[360px] h-[360px] rounded-full animate-gold-mist blur-3xl"
          style={{
            background: 'radial-gradient(circle, rgba(212,175,55,0.16) 0%, transparent 70%)'
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-8 -right-24 w-[400px] h-[400px] rounded-full animate-gold-mist blur-3xl"
          style={{
            animationDelay: '-5.5s',
            background: 'radial-gradient(circle, rgba(197,160,89,0.18) 0%, transparent 70%)'
          }}
        />

        {/* Diagonal Champagne Sunbeams (Pure SVG, GPU-friendly) */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full opacity-35"
          preserveAspectRatio="none"
          viewBox="0 0 1440 900"
        >
          <defs>
            <linearGradient id="champagneRay1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.22" />
              <stop offset="50%" stopColor="#F3E5AB" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#FAF9F6" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="champagneRay2" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#C5A059" stopOpacity="0.18" />
              <stop offset="60%" stopColor="#F3E5AB" stopOpacity="0.06" />
              <stop offset="100%" stopColor="#FAF9F6" stopOpacity="0" />
            </linearGradient>
          </defs>
          <polygon points="180,0 520,0 1120,900 720,900" fill="url(#champagneRay1)" />
          <polygon points="1260,0 940,0 320,900 680,900" fill="url(#champagneRay2)" />
        </svg>

        {/* Animated Floating Gold Dust Particles */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          {GOLD_DUST_PARTICLES.map((p) => (
            <span
              key={p.id}
              className="absolute rounded-full animate-gold-particle"
              style={{
                left: p.left,
                top: p.top,
                width: `${p.size}px`,
                height: `${p.size}px`,
                animationDelay: p.delay,
                animationDuration: p.duration,
                background:
                  'radial-gradient(circle, #FFF4C8 0%, #D4AF37 55%, rgba(197,160,89,0) 100%)',
                boxShadow: '0 0 10px 2px rgba(212, 175, 55, 0.45)'
              }}
            />
          ))}
        </div>

        {/* Hairline Royal Gold Inner Architectural Frame */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-3 sm:inset-6 border border-[#E6DCB8]/80 rounded-2xl"
        />

        {/* Central Executive Composition */}
        <div className="relative z-10 w-full max-w-4xl mx-auto flex flex-col items-center text-center py-2 sm:py-4">
          {/* TOP: Seamless Levitating Brand Crest with Radial Gold Halo (Zero Black Box) */}
          <div className="relative mb-3.5 sm:mb-5 flex items-center justify-center">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute w-40 h-40 sm:w-56 sm:h-56 rounded-full"
              style={{
                background:
                  'radial-gradient(circle, rgba(212,175,55,0.20) 0%, rgba(197,160,89,0.08) 48%, transparent 70%)'
              }}
            />
            <BrandCrest
              alt="AL AZHAR PERFUMES Official Royal Crest"
              floating
              showHalo
              priority
              className="w-24 h-24 sm:w-34 sm:h-34"
            />
          </div>

          {/* MIDDLE: Metallic Shimmer Gold Title + Filigree "Haute Parfumerie & Pure Royal Attars" Tag */}
          <div className="space-y-2.5 sm:space-y-3.5 px-2">
            <h1
              className="font-serif-luxury font-bold uppercase tracking-[0.2em] sm:tracking-[0.25em] leading-[1.12] gold-shimmer-title pl-[0.2em] sm:pl-[0.25em]"
              style={{ fontSize: 'clamp(1.75rem, 5.2vw, 3.85rem)' }}
            >
              AL AZHAR PERFUMES
            </h1>

            {/* Delicate Gold Filigree Divider & Tag */}
            <div className="flex items-center justify-center gap-2 sm:gap-4 text-[#9A752C]">
              <span className="h-px w-6 sm:w-20 bg-gradient-to-r from-transparent via-[#C5A059] to-[#D4AF37] shrink-0" />
              <span className="text-xs sm:text-sm text-[#C5A059] shrink-0" aria-hidden="true">
                ❖
              </span>
              <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-[0.22em] sm:tracking-[0.32em] text-[#7A591E] leading-relaxed">
                Haute Parfumerie &amp; Pure Royal Attars
              </span>
              <span className="text-xs sm:text-sm text-[#C5A059] shrink-0" aria-hidden="true">
                ❖
              </span>
              <span className="h-px w-6 sm:w-20 bg-gradient-to-l from-transparent via-[#C5A059] to-[#D4AF37] shrink-0" />
            </div>
          </div>

          {/* INTERACTIVE 3D-STYLED FLOATING CRYSTAL FLACON SHOWCASE CARD (2 Non-Overlapping Flex Blocks) */}
          <div
            className="my-6 sm:my-8 w-full flex flex-col items-center"
            style={{ perspective: '1100px' }}
          >
            <div
              onPointerMove={handleFlaconPointerMove}
              onPointerLeave={handleFlaconPointerLeave}
              style={{
                transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                transformStyle: 'preserve-3d'
              }}
              className="group relative w-full max-w-[300px] sm:max-w-[340px] rounded-2xl p-2.5 sm:p-3 bg-gradient-to-b from-white/95 via-[#FAF9F6]/95 to-[#F3ECE0]/95 border border-[#C5A059]/80 shadow-[0_22px_50px_-12px_rgba(180,136,45,0.32)] transition-transform duration-200 ease-out cursor-pointer animate-flacon-float"
            >
              {/* Interactive Specular Glint Overlay */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-2xl opacity-60 transition-opacity duration-200 z-20"
                style={{
                  background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,248,220,0.55) 0%, transparent 60%)`
                }}
              />

              {/* Two-Block Vertical Flex Structure: 1. Bottle Image Area + 2. Product Info Footer */}
              <Link
                to={isHeroReady && heroSpotlight.targetLink ? heroSpotlight.targetLink : '/shop'}
                className="flex flex-col w-full rounded-xl overflow-hidden border border-[#E6DCB8] bg-white"
              >
                {/* Block 1: Bottle Image Stage with Single Top Pill */}
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#FAF7F2]">
                  {isHeroReady && heroResolvedImage && !heroImgFailed ? (
                    <img
                      key={heroResolvedImage}
                      src={heroResolvedImage}
                      alt={heroSpotlight.headlineTitle || 'Featured Fragrance'}
                      width={340}
                      height={255}
                      loading="eager"
                      fetchPriority="high"
                      decoding="sync"
                      onError={() => setHeroImgFailed(true)}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                  ) : !isHeroReady || (!heroSpotlight.customImageUrl && isLoadingData) ? (
                    <div
                      aria-label="Loading featured fragrance"
                      className="w-full h-full bg-[#EFE8D5] animate-pulse"
                    />
                  ) : (
                    <PerfumeBottleDisplay
                      perfumeName={heroSpotlight.headlineTitle || 'AL AZHAR'}
                      sizeMl={heroSpotlight.sizeMl || 50}
                      mainCategory={heroSpotlight.mainCategory}
                      subCategory={heroLinkedProduct?.subCategory || heroSpotlight.subtitleNotes}
                      productId={heroSpotlight.productId}
                      keyNotes={heroLinkedProduct?.keyNotes}
                      priority
                      hideBottomBadges
                      className="w-full h-full group-hover:scale-105 transition-transform duration-700"
                    />
                  )}

                  {isHeroReady && heroSpotlight.topBadgeText && (
                    <span className="absolute top-2.5 left-2.5 z-20 px-2.5 py-1 rounded-full bg-gradient-to-r from-[#D4AF37] via-[#FFF2C2] to-[#C5A059] text-[#1A1513] text-[9.5px] font-bold uppercase tracking-widest shadow-xs border border-[#C5A059]/60">
                      {heroSpotlight.topBadgeText}
                    </span>
                  )}
                </div>

                {/* Block 2: Solid/Frosted Warm Ivory Product Info Footer Bar (Zero Collision) */}
                {!isHeroReady || !heroSpotlight.headlineTitle ? (
                  <div className="p-4 bg-[#FAF9F6]/95 backdrop-blur-xs border-t border-[#E6DCB8] flex items-center justify-between gap-3 text-left">
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="h-5 w-36 rounded bg-[#EFE8D5] animate-pulse" />
                      <div className="h-3 w-28 rounded bg-[#F5EFE2] animate-pulse" />
                    </div>
                    <div className="shrink-0 w-20 h-11 rounded-lg bg-[#EFE8D5] animate-pulse" />
                  </div>
                ) : (
                  <div className="p-4 bg-[#FAF9F6]/95 backdrop-blur-xs border-t border-[#E6DCB8] flex items-center justify-between gap-3 text-left">
                    <div className="min-w-0 flex-1">
                      <p className="font-serif-luxury text-lg sm:text-xl font-bold text-[#1A1513] leading-snug truncate group-hover:text-[#9A752C] transition-colors">
                        {heroSpotlight.headlineTitle}
                      </p>
                      <p className="text-[10.5px] sm:text-[11px] font-semibold text-[#7A591E] tracking-wider uppercase leading-snug mt-0.5 truncate">
                        {heroSpotlight.subtitleNotes}
                      </p>
                    </div>

                    <div className="shrink-0 text-right bg-white border border-[#C5A059]/75 rounded-lg px-2.5 py-1.5 shadow-2xs">
                      <span className="block text-[9px] font-semibold uppercase tracking-widest text-[#9A752C] leading-none">
                        {heroSpotlight.sizePillLabel}
                      </span>
                      <span className="font-mono-tabular text-sm sm:text-base font-bold text-[#1A1513] leading-tight mt-0.5 block">
                        {formatINR(heroSpotlight.priceDisplay)}
                      </span>
                    </div>
                  </div>
                )}
              </Link>
            </div>

            {/* Elliptical 3D Pedestal Shadow Beneath Floating Flacon */}
            <div
              aria-hidden="true"
              className="mt-2.5 w-44 sm:w-56 h-3 rounded-full bg-[#C5A059]/25 blur-md"
            />
          </div>

          {/* BOTTOM CTAs: Two Refined Executive Buttons */}
          <div className="w-full sm:w-auto flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5 sm:gap-4">
            {/* 1. Primary: Polished Royal Gold Pill Button with Subtle Gold Glow Pulse */}
            <Link
              to="/shop"
              className="px-8 py-4 rounded-full gold-pill-pulse text-white font-semibold text-xs tracking-[0.2em] uppercase flex items-center justify-center gap-2.5 transition-all whitespace-nowrap shrink-0"
            >
              <span>Explore Perfumes &amp; Attars</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            {/* 2. Secondary: Crystal White Glass Button with Hairline Gold Border */}
            <a
              href={heroWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-8 py-4 rounded-full backdrop-blur-md bg-white/85 hover:bg-white border border-[#C5A059] text-[#1A1513] font-semibold text-xs tracking-[0.18em] uppercase flex items-center justify-center gap-2.5 transition-all whitespace-nowrap shrink-0 luxury-shadow"
            >
              <MessageCircle className="w-4 h-4 text-[#9A752C]" />
              <span>Bespoke Concierge / WhatsApp</span>
            </a>
          </div>
        </div>
      </section>

      {/* Section 2: SHOP BY CATEGORY — Horizontal Circular Luxury Category Row (Synced with Admin Categories Tab) */}
      {(homepageCategories.length > 0 || !isCategoriesReady) && (
        <section className="py-10 lg:py-14 border-b border-[#E6DCB8] bg-white">
          <div className="max-w-[1280px] mx-auto">
            <RevealOnScroll>
              <div className="px-4 sm:px-8 text-center mb-7">
                <p className="text-[11px] font-semibold text-[#9A752C] tracking-[0.26em] uppercase">
                  Royal Olfactory Collections
                </p>
                <h2 className="font-serif-luxury text-2xl sm:text-3xl font-bold text-[#1B1816] mt-1">
                  Shop by Category
                </h2>
              </div>

              {/* Horizontal scrollable row on mobile, centered showcase on desktop */}
              <div className="overflow-x-auto no-scrollbar flex items-start lg:justify-center gap-5 sm:gap-6 lg:gap-8 px-4 sm:px-8 pb-2">
                {homepageCategories.length === 0 && !isCategoriesReady
                  ? Array.from({ length: 7 }).map((_, idx) => (
                      <div
                        key={idx}
                        className="flex flex-col items-center shrink-0 w-[92px] sm:w-[106px] lg:w-[134px]"
                      >
                        <div className="w-[88px] h-[88px] sm:w-[100px] sm:h-[100px] lg:w-[130px] lg:h-[130px] rounded-full bg-[#F5EFE2] border border-[#E6DCB8] animate-pulse" />
                        <div className="mt-2.5 h-3.5 w-16 sm:w-20 rounded bg-[#EFE8D5] animate-pulse" />
                      </div>
                    ))
                  : [...homepageCategories]
                      .sort((a, b) => (a.displayOrder ?? 99) - (b.displayOrder ?? 99))
                      .map((cat) => {
                        const resolvedCatImg = getCategoryDisplayImage(cat);
                        const canShowCatImg = Boolean(
                          resolvedCatImg && !failedCatUrls[resolvedCatImg]
                        );
                        return (
                          <Link
                            key={cat.id}
                            to={cat.targetUrl || '/shop'}
                            className="group flex flex-col items-center shrink-0 w-[92px] sm:w-[106px] lg:w-[134px] text-center focus:outline-none"
                          >
                            {/* Circular Avatar (88px-100px mobile, 130px desktop) with 1.5px solid #C5A059 & #FAF7F2 warm cream backdrop */}
                            <div
                              className="w-[88px] h-[88px] sm:w-[100px] sm:h-[100px] lg:w-[130px] lg:h-[130px] rounded-full overflow-hidden bg-[#FAF7F2] p-1 transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-[0_12px_28px_-8px_rgba(197,160,89,0.45)]"
                              style={{ border: '1.5px solid #C5A059' }}
                            >
                              <div className="w-full h-full rounded-full overflow-hidden bg-[#FAF7F2]">
                                {canShowCatImg ? (
                                  <img
                                    key={resolvedCatImg}
                                    src={resolvedCatImg}
                                    alt={cat.name}
                                    width={130}
                                    height={130}
                                    loading="eager"
                                    decoding="sync"
                                    onError={() =>
                                      setFailedCatUrls((prev) => ({
                                        ...prev,
                                        [resolvedCatImg]: true
                                      }))
                                    }
                                    className="w-full h-full object-cover rounded-full group-hover:scale-110 transition-transform duration-500 ease-out"
                                  />
                                ) : isLoadingData || !isCategoriesReady ? (
                                  <div className="w-full h-full rounded-full bg-[#EFE8D5] animate-pulse" />
                                ) : (
                                  <PerfumeBottleDisplay
                                    perfumeName={cat.perfumeNameFallback || cat.name}
                                    sizeMl={cat.sizeMlFallback || 50}
                                    mainCategory={
                                      cat.mainCategoryFallback ||
                                      (cat.name.toLowerCase().includes('attar')
                                        ? 'Attar'
                                        : 'Perfume')
                                    }
                                    subCategory={cat.name}
                                    productId={cat.id}
                                    compact
                                    className="w-full h-full group-hover:scale-110 transition-transform duration-500 ease-out"
                                  />
                                )}
                              </div>
                            </div>

                            {/* Clean centered category title underneath */}
                            <span className="mt-2.5 font-medium text-xs sm:text-sm text-[#1B1816] group-hover:text-[#9A752C] transition-colors leading-tight">
                              {cat.name}
                            </span>
                          </Link>
                        );
                      })}
              </div>
            </RevealOnScroll>
          </div>
        </section>
      )}

      {/* Cloud Sync Error Retry Notice (shown only if initial product sync failed) */}
      {!isLoadingData && cloudSyncError && perfumes.length === 0 && (
        <section className="py-8 border-b border-[#E6DCB8] bg-[#FAF9F6]">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
            <div className="bg-white border border-[#C5A059]/70 rounded-lg p-6 text-center luxury-shadow space-y-3">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#9A752C]">
                Collection Sync Interrupted
              </p>
              <p className="text-sm text-[#524E48] max-w-xl mx-auto">
                {cloudSyncError}
              </p>
              <button
                type="button"
                onClick={() => refreshStoreData()}
                className="px-5 py-2.5 bg-[#C5A059] hover:bg-[#B38E46] text-white text-xs font-semibold uppercase tracking-wider rounded cursor-pointer transition-colors"
              >
                Retry Loading Collection
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Lightweight Skeleton Grid while first uncached storefront sync completes */}
      {isLoadingData && perfumes.length === 0 && (
        <section className="py-14 lg:py-20 border-b border-[#E6DCB8] bg-[#FAF9F6]">
          <div className="max-w-7xl mx-auto px-4">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-9">
              <div className="space-y-2">
                <div className="h-3 w-44 rounded bg-[#E6DCB8] animate-pulse" />
                <div className="h-8 w-72 sm:w-96 rounded bg-[#EFE8D5] animate-pulse" />
              </div>
              <div className="h-10 w-64 rounded-lg bg-[#EFE8D5] animate-pulse" />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-4 gap-4 md:gap-5">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div
                  key={idx}
                  className="bg-white border border-[#E6DCB8] rounded-xl overflow-hidden p-3 sm:p-4 space-y-3 luxury-shadow"
                >
                  <div className="aspect-square w-full rounded-lg bg-[#F5EFE2] animate-pulse" />
                  <div className="space-y-2">
                    <div className="h-3 w-24 rounded bg-[#E6DCB8]/80 animate-pulse" />
                    <div className="h-5 w-3/4 rounded bg-[#EFE8D5] animate-pulse" />
                    <div className="h-4 w-full rounded bg-[#F5EFE2] animate-pulse" />
                  </div>
                  <div className="pt-2 border-t border-[#E6DCB8] space-y-2">
                    <div className="h-5 w-24 rounded bg-[#EFE8D5] animate-pulse" />
                    <div className="h-9 w-full rounded-md bg-[#E6DCB8]/75 animate-pulse" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Section 3: Bestsellers & Royal Editions (Perfumes Showcase — strictly shown only when >= 1 Perfume is pinned to Homepage) */}
      {homepagePinnedPerfumes.length > 0 && (
        <section className="py-14 lg:py-20 border-b border-[#E6DCB8] bg-[#FAF9F6]">
          <div className="max-w-7xl mx-auto px-4">
            <RevealOnScroll>
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-9">
                <div>
                  <p className="text-xs font-semibold text-[#9A752C] tracking-widest uppercase">
                    Sovereign Fragrance Vault · Spray Extraits
                  </p>
                  <h2 className="font-serif-luxury text-3xl sm:text-4xl font-bold text-[#1A1513] mt-1">
                    Signature Perfumes &amp; Royal Editions
                  </h2>
                </div>

                {/* Smooth Tab Switcher */}
                <div className="flex items-center gap-1 p-1 bg-[#F8F5EE] border border-[#E6DCB8] rounded-lg overflow-x-auto">
                  {(['All', 'Bestsellers', 'Royal Editions', 'New Arrivals'] as const).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setActiveCollection(tab)}
                      className={`px-4 py-2 text-xs font-semibold rounded-md transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                        activeCollection === tab
                          ? 'gold-foil-btn text-white'
                          : 'text-[#524E48] hover:text-[#1A1513]'
                      }`}
                    >
                      {tab === 'All' ? `All Pinned (${homepagePinnedPerfumes.length})` : tab}
                    </button>
                  ))}
                </div>
              </div>
            </RevealOnScroll>

            {/* 4-Column Desktop/Tablet & 2-Column Mobile Product Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-4 gap-4 md:gap-5">
              {displayedPerfumes.map((perfume) => (
                <ProductCard key={perfume.id} perfume={perfume} />
              ))}
            </div>

            <RevealOnScroll className="mt-11 text-center">
              <Link
                to="/shop?category=Perfume"
                className="inline-flex items-center gap-2.5 px-8 py-3.5 rounded-full bg-white hover:bg-[#F8F5EE] border border-[#C5A059] text-[#1A1513] text-xs font-semibold tracking-wider uppercase transition-colors luxury-shadow"
              >
                <span>Explore All {onlyPerfumes.length} Perfumes</span>
                <ArrowRight className="w-4 h-4 text-[#9A752C]" />
              </Link>
            </RevealOnScroll>
          </div>
        </section>
      )}

      {/* Section 4: Dedicated "Pure Royal Attars" Showcase Section (strictly shown only when >= 1 Attar is pinned to Homepage) */}
      {homepagePinnedAttars.length > 0 && (
        <section className="py-14 lg:py-20 border-b border-[#E6DCB8] bg-gradient-to-b from-white via-[#FAF9F6] to-[#F5EFE2]">
          <div className="max-w-7xl mx-auto px-4">
            <RevealOnScroll>
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-9">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9A752C] tracking-widest uppercase">
                    <Droplets className="w-3.5 h-3.5" />
                    <span>100% Non-Alcoholic · Traditional Deg-Bhapka Distillation</span>
                  </div>
                  <h2 className="font-serif-luxury text-3xl sm:text-4xl font-bold text-[#1A1513] mt-1">
                    Pure Royal Attars Collection
                  </h2>
                  <p className="text-xs sm:text-sm text-[#524E48] mt-1 max-w-xl">
                    Concentrated botanical ruhs, aged agarwood, and sacred musks presented in 3ml, 6ml, and 12ml crystal roll-on tolas.
                  </p>
                </div>

                {/* Interactive Attar Sub-Category Switcher */}
                <div className="flex items-center gap-1.5 p-1 bg-white border border-[#E6DCB8] rounded-lg overflow-x-auto self-start lg:self-auto luxury-shadow">
                  {(['All', ...ATTAR_SUBCATEGORIES] as const).map((sub) => (
                    <button
                      key={sub}
                      type="button"
                      onClick={() => setActiveAttarSubCat(sub)}
                      className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                        activeAttarSubCat === sub
                          ? 'gold-foil-btn text-white'
                          : 'text-[#524E48] hover:text-[#1A1513]'
                      }`}
                    >
                      {sub === 'All' ? `Pinned Attars (${homepagePinnedAttars.length})` : sub}
                    </button>
                  ))}
                </div>
              </div>
            </RevealOnScroll>

            {/* 4-Column Desktop/Tablet & 2-Column Mobile Attars Product Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-4 gap-4 md:gap-5">
              {displayedAttars.map((attar) => (
                <ProductCard key={attar.id} perfume={attar} />
              ))}
            </div>

            <RevealOnScroll className="mt-11 text-center">
              <Link
                to="/shop?category=Attar"
                className="inline-flex items-center gap-2.5 px-8 py-3.5 rounded-full gold-foil-btn text-white text-xs font-semibold tracking-wider uppercase transition-all luxury-shadow"
              >
                <span>Explore Complete Attar Sanctuary ({onlyAttars.length})</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </RevealOnScroll>
          </div>
        </section>
      )}

      {/* Section 5: Trust & Luxury Heritage Pillars */}
      <section className="py-12 lg:py-16 border-b border-[#E6DCB8] bg-white">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-6">
            <RevealOnScroll delay={0}>
              <div className="h-full flex items-start gap-4 p-5 rounded-lg bg-[#FAF9F6] border border-[#E6DCB8] luxury-shadow">
                <div className="w-11 h-11 rounded-lg bg-[#F8F5EE] border border-[#C5A059] flex items-center justify-center shrink-0 text-[#9A752C]">
                  <Droplets className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-serif-luxury text-lg font-bold text-[#1A1513]">
                    30%–100% Pure Oil Concentration
                  </h3>
                  <p className="text-xs text-[#524E48] mt-1 leading-relaxed">
                    100% non-alcoholic Dehn Al Oudh attars &amp; Extraits de Parfum crafted for 14 to 18+ hours of projection.
                  </p>
                </div>
              </div>
            </RevealOnScroll>

            <RevealOnScroll delay={0.08}>
              <div className="h-full flex items-start gap-4 p-5 rounded-lg bg-[#FAF9F6] border border-[#E6DCB8] luxury-shadow">
                <div className="w-11 h-11 rounded-lg bg-[#F8F5EE] border border-[#C5A059] flex items-center justify-center shrink-0 text-[#9A752C]">
                  <Truck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-serif-luxury text-lg font-bold text-[#1A1513]">
                    Free Insured Shipping Across India
                  </h3>
                  <p className="text-xs text-[#524E48] mt-1 leading-relaxed">
                    Complimentary express delivery above {formatINR(storeSettings.free_shipping_threshold)} with Cash on Delivery &amp; UPI support.
                  </p>
                </div>
              </div>
            </RevealOnScroll>

            <RevealOnScroll delay={0.16}>
              <div className="h-full flex items-start gap-4 p-5 rounded-lg bg-[#FAF9F6] border border-[#E6DCB8] luxury-shadow">
                <div className="w-11 h-11 rounded-lg bg-[#F8F5EE] border border-[#C5A059] flex items-center justify-center shrink-0 text-[#9A752C]">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-serif-luxury text-lg font-bold text-[#1A1513]">
                    Handcrafted Crystal Flacons &amp; Tolas
                  </h3>
                  <p className="text-xs text-[#524E48] mt-1 leading-relaxed">
                    Presented in heavy cut-crystal spray flacons and traditional roll-on tolas with gold-engraved collars.
                  </p>
                </div>
              </div>
            </RevealOnScroll>
          </div>
        </div>
      </section>

      {/* Section 6: Brand Heritage & Customer Reviews / Verified Patron Testimonials */}
      <section className="py-14 lg:py-22 bg-[#FAF9F6]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
          {/* Heritage Split */}
          <RevealOnScroll>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch mb-18">
              <div className="lg:col-span-6 rounded-lg overflow-hidden border border-[#E6DCB8] bg-[#F8F5EE] min-h-[300px] luxury-shadow relative">
                <LuxuryImage
                  src={HERITAGE_IMAGE}
                  alt="Master Perfumer inspecting copper alembic distillation and aged Cambodian agarwood"
                  showBrandPlaque
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#9A752C] tracking-widest uppercase">
                  <span>The Art of Deg-Bhapka &amp; Alembic Distillation</span>
                </div>
                <h2 className="font-serif-luxury text-3xl sm:text-4xl font-bold text-[#1A1513] text-balance">
                  Unhurried 270-Day Maceration in Hand-Hammered Copper Vessels
                </h2>
                <p className="text-sm sm:text-base text-[#524E48] leading-relaxed">
                  At {storeSettings.store_name}, time is our most precious ingredient. While commercial houses rush synthetic compounds into bottles within 48 hours, our master perfumers steep wild Koh Kong agarwood, first-flush Taif roses, and Kashmiri Mongra saffron for up to nine lunar cycles.
                </p>
                <div className="pt-2">
                  <Link
                    to="/about"
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-white hover:bg-[#F8F5EE] border border-[#C5A059] rounded text-xs font-semibold tracking-wider uppercase text-[#1A1513] transition-colors"
                  >
                    <span>Read Our Heritage Chronicle</span>
                    <ArrowRight className="w-4 h-4 text-[#9A752C]" />
                  </Link>
                </div>
              </div>
            </div>
          </RevealOnScroll>

          {/* Customer Reviews & Testimonials Section */}
          <div className="pt-12 border-t border-[#E6DCB8]">
            <RevealOnScroll>
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9">
                <div>
                  <p className="text-xs font-semibold text-[#9A752C] tracking-widest uppercase">
                    Verified Collector Reviews
                  </p>
                  <h3 className="font-serif-luxury text-3xl sm:text-4xl font-bold text-[#1A1513] mt-1">
                    Patron Reflections Across India
                  </h3>
                </div>
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#E6DCB8] text-xs text-[#1A1513] font-mono-tabular luxury-shadow self-start sm:self-auto">
                  <div className="flex items-center gap-0.5 text-[#C5A059]">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-[#C5A059]" />
                    ))}
                  </div>
                  <span className="font-semibold">4.94 / 5.0</span>
                  <span className="text-[#524E48]">· 1,250+ Verified Buyers</span>
                </div>
              </div>
            </RevealOnScroll>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {TESTIMONIALS.map((item, idx) => (
                <RevealOnScroll key={item.id} delay={idx * 0.08}>
                  <div className="h-full p-6 rounded-lg bg-white border border-[#E6DCB8] flex flex-col justify-between space-y-5 luxury-shadow">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-xs text-[#524E48]">
                        <div className="flex items-center gap-1 text-[#C5A059]">
                          {Array.from({ length: item.rating }).map((_, i) => (
                            <Star key={i} className="w-3.5 h-3.5 fill-[#C5A059]" />
                          ))}
                        </div>
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                          <ShieldCheck className="w-3 h-3 text-emerald-700" />
                          <span>Verified Buyer</span>
                        </span>
                      </div>

                      <p className="text-sm text-[#1A1513] leading-relaxed italic">
                        "{item.quote}"
                      </p>
                    </div>

                    <div className="pt-4 border-t border-[#E6DCB8]">
                      <p className="font-serif-luxury text-lg font-bold text-[#1A1513]">
                        {item.customerName}
                      </p>
                      <p className="text-xs text-[#524E48]">
                        {item.role} · {item.city}
                      </p>
                      <p className="text-xs font-semibold text-[#9A752C] mt-1.5">
                        Acquired: {item.perfumePurchased} ({item.bottleSize})
                      </p>
                    </div>
                  </div>
                </RevealOnScroll>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
