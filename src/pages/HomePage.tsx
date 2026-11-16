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
import { motion } from 'motion/react';
import {
  HERITAGE_IMAGE,
  TESTIMONIALS,
  resolvePerfumeImageUrl
} from '../data/perfumes';
import {
  CollectionTier,
  PerfumeSubCategory,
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

interface OlfactoryNoteShowcaseItem {
  id: string;
  name: string;
  arabic: string;
  pyramidLayer: 'Top Note' | 'Heart Note' | 'Base Note';
  filterNote: string;
  origin: string;
  concentration: string;
  description: string;
  image: string;
}

const OLFACTORY_NOTES_SHOWCASE: OlfactoryNoteShowcaseItem[] = [
  {
    id: 'dehn-al-oudh',
    name: 'Pure Dehn Al Oudh',
    arabic: 'دهن العود الملكي المعتق',
    pyramidLayer: 'Base Note',
    filterNote: 'Oudh',
    origin: '20-Year Aged Koh Kong & Upper Assam',
    concentration: '45% Pure Reserve',
    description:
      'Hydro-distilled in copper alembics over slow wood fires, yielding a warm, resinous gold elixir with 18+ hours of sillage.',
    image: resolvePerfumeImageUrl(
      '/src/assets/images/product_dehn_al_oudh_1794381146191.jpg'
    )
  },
  {
    id: 'taif-rose',
    name: 'First-Harvest Taif Rose',
    arabic: 'ورد الطائف الدمشقي الفاخر',
    pyramidLayer: 'Heart Note',
    filterNote: 'Rose',
    origin: 'High-Altitude Al Hada Mountains, Taif',
    concentration: '35% Extrait de Parfum',
    description:
      'Hand-picked before dawn at 2,000 meters elevation. Delivers an intoxicating honeyed-crimson floral heart over velvet white musk.',
    image: resolvePerfumeImageUrl(
      '/src/assets/images/product_imperial_rose_musk_1794381144312.jpg'
    )
  },
  {
    id: 'royal-ambergris',
    name: 'Sacred Ambergris & Saffron',
    arabic: 'العنبر الملكي وزعفران خراسان',
    pyramidLayer: 'Top Note',
    filterNote: 'Amber',
    origin: 'Omani Hojari Resin & Kashmiri Mongra',
    concentration: '36% Extrait de Parfum',
    description:
      'Luminous golden ambergris infused with crimson Kashmiri saffron threads and roasted tonka bean for an opulent warm-skin aura.',
    image: resolvePerfumeImageUrl(
      '/src/assets/images/product_royal_amber_noir_1794381143427.jpg'
    )
  },
  {
    id: 'royal-sandalwood',
    name: 'Royal Mysore Sandalwood',
    arabic: 'خشب الصندل الملكي المعتق',
    pyramidLayer: 'Base Note',
    filterNote: 'Sandalwood',
    origin: 'Aged Reserve Mysore Heartwood',
    concentration: '38% Extrait de Parfum',
    description:
      'Creamy, meditative sacred santal album heartwood that anchors volatile florals and spices into a velvety second-skin trail.',
    image: resolvePerfumeImageUrl(
      '/src/assets/images/product_sultan_al_oudh_1794381141652.jpg'
    )
  }
];

const PERFUME_SUBCATEGORY_CARDS: {
  subCategory: PerfumeSubCategory;
  arabic: string;
  description: string;
  signatureNote: string;
  targetUrl: string;
}[] = [
  {
    subCategory: 'Woody & Oudh',
    arabic: 'العود الخشبي المعتق',
    description: '20-year aged Cambodian Koh Kong & Upper Assam agarwood distilled in copper alembics.',
    signatureNote: 'Aged Agarwood · Mysore Santal',
    targetUrl: '/shop?category=Perfume&subCategory=Woody+%26+Oudh'
  },
  {
    subCategory: 'Fresh & Aquatic',
    arabic: 'نسيم البحر والحمضيات',
    description: 'Crystalline Mediterranean sea spray, Calabrian bergamot, and mineral ambergris.',
    signatureNote: 'Marine Accord · Bergamot · Ambroxan',
    targetUrl: '/shop?category=Perfume&subCategory=Fresh+%26+Aquatic'
  },
  {
    subCategory: 'Amber & Oriental',
    arabic: 'العنبر الشرقي الملكي',
    description: 'Sacred Omani Hojari frankincense melted into golden labdanum and Kashmiri saffron.',
    signatureNote: 'Baltic Amber · Saffron · Tobacco',
    targetUrl: '/shop?category=Perfume&subCategory=Amber+%26+Oriental'
  },
  {
    subCategory: 'Floral & Musky',
    arabic: 'ورد الطائف والمسك الأبيض',
    description: 'First-harvest high-altitude Taif damask roses steeped in pure Tahara white musk.',
    signatureNote: 'Taif Rose Otto · Tahara White Musk',
    targetUrl: '/shop?category=Perfume&subCategory=Floral+%26+Musky'
  },
  {
    subCategory: 'Sweet & Gourmand',
    arabic: 'الفانيليا الملكية والكاكاو',
    description: 'Aged Madagascar vanilla caviar, roasted tonka bean, and dark artisanal praline.',
    signatureNote: 'Bourbon Vanilla · Roasted Tonka',
    targetUrl: '/shop?category=Perfume&subCategory=Sweet+%26+Gourmand'
  },
  {
    subCategory: 'Royal Reserves',
    arabic: 'الإصدارات الملكية الخاصة',
    description: 'Collector reserve flacons crafted with our highest concentration of rare botanical oils.',
    signatureNote: 'Crown Reserve · Private Vault',
    targetUrl: '/shop?category=Perfume&tier=Royal+Editions'
  }
];

export const HomePage: React.FC = () => {
  const { perfumes, storeSettings, getFormattedWhatsAppNumber, formatINR } = useStore();
  const [activeCollection, setActiveCollection] = useState<'All' | CollectionTier>('All');
  const [activeAttarSubCat, setActiveAttarSubCat] = useState<'All' | AttarSubCategory>('All');
  const [activePyramidFilter, setActivePyramidFilter] = useState<
    'All' | 'Top Note' | 'Heart Note' | 'Base Note'
  >('All');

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

  const displayedPerfumes = useMemo(() => {
    if (activeCollection === 'All') {
      const bestsellers = onlyPerfumes.filter((p) => p.isBestseller);
      return (bestsellers.length >= 6 ? bestsellers : onlyPerfumes).slice(0, 6);
    }
    return onlyPerfumes.filter((p) => p.collectionTier === activeCollection).slice(0, 6);
  }, [onlyPerfumes, activeCollection]);

  const displayedAttars = useMemo(() => {
    if (activeAttarSubCat === 'All') {
      return onlyAttars.slice(0, 6);
    }
    return onlyAttars
      .filter((a) => (a.subCategory || a.family) === activeAttarSubCat)
      .slice(0, 6);
  }, [onlyAttars, activeAttarSubCat]);

  const displayedNotes = useMemo(
    () =>
      activePyramidFilter === 'All'
        ? OLFACTORY_NOTES_SHOWCASE
        : OLFACTORY_NOTES_SHOWCASE.filter((item) => item.pyramidLayer === activePyramidFilter),
    [activePyramidFilter]
  );

  const heroWhatsAppUrl = useMemo(
    () =>
      `https://wa.me/${getFormattedWhatsAppNumber()}?text=${encodeURIComponent(
        `Salam & Greetings ${storeSettings.store_name} Concierge, I would like a bespoke consultation on your Perfumes & Pure Royal Attars.`
      )}`,
    [getFormattedWhatsAppNumber, storeSettings.store_name]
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
        <div className="relative z-10 w-full max-w-4xl mx-auto flex flex-col items-center text-center">
          {/* TOP: Seamless Levitating Brand Crest with Radial Gold Halo (Zero Black Box) */}
          <div className="relative mb-3 sm:mb-4 flex items-center justify-center">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute w-44 h-44 sm:w-56 sm:h-56 rounded-full"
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
              className="w-28 h-28 sm:w-36 sm:h-36"
            />
          </div>

          {/* MIDDLE: Metallic Shimmer Gold Title + Filigree "Haute Parfumerie Orientale" Tag */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-2.5 sm:space-y-3"
          >
            <h1
              className="font-serif-luxury font-bold uppercase tracking-[0.25em] leading-[1.08] gold-shimmer-title pl-[0.25em]"
              style={{ fontSize: 'clamp(1.85rem, 5.2vw, 3.85rem)' }}
            >
              AL AZHAR PERFUMES
            </h1>

            {/* Delicate Gold Filigree Divider & Tag (— ❖ Haute Parfumerie Orientale ❖ —) */}
            <div className="flex items-center justify-center gap-3 sm:gap-4 text-[#9A752C]">
              <span className="h-px w-10 sm:w-20 bg-gradient-to-r from-transparent via-[#C5A059] to-[#D4AF37]" />
              <span className="text-xs sm:text-sm text-[#C5A059]" aria-hidden="true">
                ❖
              </span>
              <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.32em] text-[#7A591E]">
                Haute Parfumerie &amp; Pure Royal Attars
              </span>
              <span className="text-xs sm:text-sm text-[#C5A059]" aria-hidden="true">
                ❖
              </span>
              <span className="h-px w-10 sm:w-20 bg-gradient-to-l from-transparent via-[#C5A059] to-[#D4AF37]" />
            </div>
          </motion.div>

          {/* INTERACTIVE 3D-STYLED FLOATING CRYSTAL FLACON SHOWCASE */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="my-6 sm:my-8 flex flex-col items-center"
            style={{ perspective: '1100px' }}
          >
            <div
              onPointerMove={handleFlaconPointerMove}
              onPointerLeave={handleFlaconPointerLeave}
              style={{
                transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                transformStyle: 'preserve-3d'
              }}
              className="group relative w-64 sm:w-80 rounded-2xl p-3 bg-gradient-to-b from-white/95 via-[#FAF9F6]/90 to-[#F3ECE0]/90 border border-[#C5A059]/75 shadow-[0_22px_50px_-12px_rgba(180,136,45,0.32)] transition-transform duration-200 ease-out cursor-pointer animate-flacon-float"
            >
              {/* Interactive Specular Glint Overlay */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-2xl opacity-60 transition-opacity duration-200 z-20"
                style={{
                  background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,248,220,0.55) 0%, transparent 60%)`
                }}
              />

              {/* Flacon Visual Stage */}
              <Link
                to="/product/imperial-oud"
                className="block relative aspect-[4/3] w-full rounded-xl overflow-hidden border border-[#E6DCB8]"
              >
                <PerfumeBottleDisplay
                  perfumeName="Imperial Oud"
                  sizeMl={50}
                  priority
                  showWatermark
                  className="w-full h-full group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1A1513]/70 via-transparent to-transparent pointer-events-none" />

                <span className="absolute top-2.5 left-2.5 z-20 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-[#D4AF37] via-[#FFF2C2] to-[#C5A059] text-[#1A1513] text-[9.5px] font-bold uppercase tracking-widest shadow-xs">
                  Crown Flacon · 20ml / 50ml / 100ml
                </span>

                <div className="absolute bottom-2.5 left-3 z-20 text-left">
                  <p className="font-serif-luxury text-base sm:text-lg font-bold text-white leading-tight">
                    Imperial Oud
                  </p>
                  <p className="text-[10px] text-[#F3E5AB] tracking-wider uppercase">
                    Cambodian Agarwood &amp; Saffron · ₹999
                  </p>
                </div>
              </Link>
            </div>

            {/* Elliptical 3D Pedestal Shadow Beneath Floating Flacon */}
            <div
              aria-hidden="true"
              className="mt-2.5 w-44 sm:w-56 h-3 rounded-full bg-[#C5A059]/25 blur-md"
            />
          </motion.div>

          {/* BOTTOM CTAs: Two Refined Executive Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="w-full sm:w-auto flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5 sm:gap-4"
          >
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
          </motion.div>
        </div>
      </section>

      {/* Section 2: SHOP BY CATEGORY — Two Bold Primary Showcase Cards + Perfume Sub-Category Filter Pills */}
      <section className="py-14 lg:py-20 border-b border-[#E6DCB8] bg-white">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
          <RevealOnScroll>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-9">
              <div>
                <p className="text-xs font-semibold text-[#9A752C] tracking-widest uppercase">
                  Royal Classification
                </p>
                <h2 className="font-serif-luxury text-3xl sm:text-4xl font-bold text-[#1A1513] mt-1">
                  Shop by Category
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-[#524E48] max-w-md">
                Choose between our high-projection French-Arabian Extraits de Parfum or 100% non-alcoholic heritage Roll-On Attars.
              </p>
            </div>
          </RevealOnScroll>

          {/* Two Bold Primary Category Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
            {/* Card 1: Haute Parfumerie (Perfumes) */}
            <RevealOnScroll delay={0}>
              <div className="group h-full rounded-xl overflow-hidden bg-gradient-to-br from-[#FAF9F6] via-white to-[#F4EFE4] border-2 border-[#C5A059] p-6 sm:p-8 flex flex-col justify-between gap-6 luxury-shadow-lg">
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
                  <div className="sm:col-span-5 aspect-[4/3] sm:aspect-square rounded-lg overflow-hidden border border-[#E6DCB8] bg-[#F8F5EE] shrink-0">
                    <PerfumeBottleDisplay
                      perfumeName="Imperial Oud"
                      sizeMl={50}
                      mainCategory="Perfume"
                      className="w-full h-full group-hover:scale-105 transition-transform duration-700"
                    />
                  </div>

                  <div className="sm:col-span-7 space-y-3">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F8F5EE] border border-[#C5A059] text-[10.5px] font-bold uppercase tracking-widest text-[#9A752C]">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Main Category · Spray Flacons</span>
                    </div>

                    <h3 className="font-serif-luxury text-2xl sm:text-3xl font-bold text-[#1A1513]">
                      Haute Parfumerie (Perfumes)
                    </h3>

                    <p className="text-xs font-semibold uppercase tracking-wider text-[#9A752C]">
                      Explore {onlyPerfumes.length}+ Extrait de Parfum Creations
                    </p>

                    <p className="text-xs sm:text-sm text-[#524E48] leading-relaxed">
                      34%–38% pure fragrance oil concentration presented in custom-crested 20ml, 50ml, and 100ml crystal spray flacons.
                    </p>

                    <div className="pt-1">
                      <Link
                        to="/shop?category=Perfume"
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-full gold-foil-btn text-white text-xs font-semibold uppercase tracking-wider transition-all"
                      >
                        <span>Shop All Perfumes ({onlyPerfumes.length})</span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                </div>

                {/* Interactive Perfume Sub-Category Filter Pills Directly Inside the Perfumes Card */}
                <div className="pt-5 border-t border-[#E6DCB8]">
                  <p className="text-[11px] font-bold uppercase tracking-widest text-[#9A752C] mb-3">
                    Jump to Perfume Sub-Category (1-Click Filter):
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {PERFUME_SUBCATEGORY_CARDS.map((sub) => (
                      <Link
                        key={sub.subCategory}
                        to={sub.targetUrl}
                        className="px-3.5 py-2 rounded-full bg-white hover:bg-[#F8F5EE] border border-[#E6DCB8] hover:border-[#C5A059] text-xs font-semibold text-[#1A1513] hover:text-[#9A752C] inline-flex items-center gap-1.5 transition-all shadow-2xs"
                      >
                        <span>{sub.subCategory}</span>
                        <ArrowRight className="w-3 h-3 text-[#C5A059]" />
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </RevealOnScroll>

            {/* Card 2: Pure Royal Attars */}
            <RevealOnScroll delay={0.08}>
              <div className="group h-full rounded-xl overflow-hidden bg-gradient-to-br from-[#FAF9F6] via-white to-[#F4EFE4] border-2 border-[#C5A059] p-6 sm:p-8 flex flex-col justify-between gap-6 luxury-shadow-lg">
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
                  <div className="sm:col-span-5 aspect-[4/3] sm:aspect-square rounded-lg overflow-hidden border border-[#E6DCB8] bg-[#F8F5EE] shrink-0">
                    <PerfumeBottleDisplay
                      perfumeName="Ruh Khus Royal"
                      sizeMl={6}
                      sizeLabel="6ml"
                      mainCategory="Attar"
                      className="w-full h-full group-hover:scale-105 transition-transform duration-700"
                    />
                  </div>

                  <div className="sm:col-span-7 space-y-3">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F8F5EE] border border-[#C5A059] text-[10.5px] font-bold uppercase tracking-widest text-[#9A752C]">
                      <Droplets className="w-3.5 h-3.5" />
                      <span>Main Category · 100% Alcohol-Free</span>
                    </div>

                    <h3 className="font-serif-luxury text-2xl sm:text-3xl font-bold text-[#1A1513]">
                      Pure Royal Attars
                    </h3>

                    <p className="text-xs font-semibold uppercase tracking-wider text-[#9A752C]">
                      Alcohol-Free Concentrated Heritage Oils
                    </p>

                    <p className="text-xs sm:text-sm text-[#524E48] leading-relaxed">
                      Hydro-distilled in copper Deg-Bhapka alembics into aged Mysore sandalwood. Available in traditional 3ml, 6ml, and 12ml crystal roll-on tolas.
                    </p>

                    <div className="pt-1">
                      <Link
                        to="/shop?category=Attar"
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-full gold-foil-btn text-white text-xs font-semibold uppercase tracking-wider transition-all"
                      >
                        <span>Shop Royal Attars ({onlyAttars.length})</span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                </div>

                {/* Interactive Attar Sub-Category Filter Pills Directly Inside the Attars Card */}
                <div className="pt-5 border-t border-[#E6DCB8]">
                  <p className="text-[11px] font-bold uppercase tracking-widest text-[#9A752C] mb-3">
                    Jump to Attar Sub-Category (1-Click Filter):
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {ATTAR_SUBCATEGORIES.map((sub) => (
                      <Link
                        key={sub}
                        to={`/shop?category=Attar&subCategory=${encodeURIComponent(sub)}`}
                        className="px-3.5 py-2 rounded-full bg-white hover:bg-[#F8F5EE] border border-[#E6DCB8] hover:border-[#C5A059] text-xs font-semibold text-[#1A1513] hover:text-[#9A752C] inline-flex items-center gap-1.5 transition-all shadow-2xs"
                      >
                        <span>{sub}</span>
                        <ArrowRight className="w-3 h-3 text-[#C5A059]" />
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </RevealOnScroll>
          </div>

          {/* Perfume Sub-Categories Architectural Cards Grid */}
          <RevealOnScroll className="mt-10 pt-8 border-t border-[#E6DCB8]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-widest text-[#9A752C]">
                  Haute Parfumerie Sub-Categories
                </p>
                <h3 className="font-serif-luxury text-2xl font-bold text-[#1A1513]">
                  Explore Perfumes by Olfactory Family
                </h3>
              </div>
              <Link
                to="/shop?category=Perfume"
                className="text-xs font-semibold text-[#9A752C] hover:underline inline-flex items-center gap-1"
              >
                <span>View All {onlyPerfumes.length} Perfumes</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {PERFUME_SUBCATEGORY_CARDS.map((item) => (
                <Link
                  key={item.subCategory}
                  to={item.targetUrl}
                  className="p-4 rounded-lg bg-[#FAF9F6] border border-[#E6DCB8] hover:border-[#C5A059] flex items-center justify-between gap-3 transition-all group luxury-shadow"
                >
                  <div>
                    <p className="text-[11px] text-[#9A752C] font-serif-luxury">{item.arabic}</p>
                    <p className="font-serif-luxury text-xl font-bold text-[#1A1513] group-hover:text-[#9A752C] transition-colors">
                      {item.subCategory}
                    </p>
                    <p className="text-xs text-[#524E48] mt-0.5">{item.signatureNote}</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#9A752C] shrink-0 group-hover:translate-x-1 transition-transform" />
                </Link>
              ))}
            </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* Section 3: Bestsellers & Royal Editions (Perfumes Showcase) */}
      <section className="py-14 lg:py-22 border-b border-[#E6DCB8] bg-[#FAF9F6]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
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
                    {tab === 'All' ? 'All Perfumes' : tab}
                  </button>
                ))}
              </div>
            </div>
          </RevealOnScroll>

          {/* 3-Column Interactive Product Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7 min-h-[420px]">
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

      {/* Section 4: Dedicated "Pure Royal Attars" Showcase Section */}
      <section className="py-14 lg:py-22 border-b border-[#E6DCB8] bg-gradient-to-b from-white via-[#FAF9F6] to-[#F5EFE2]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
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
                    {sub === 'All' ? `All Attars (${onlyAttars.length})` : sub}
                  </button>
                ))}
              </div>
            </div>
          </RevealOnScroll>

          {/* Attars Product Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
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

      {/* Section 6: Fragrance Olfactory Notes Pyramid */}
      <section className="py-14 lg:py-22 border-b border-[#E6DCB8] bg-white">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
          <RevealOnScroll>
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-9">
              <div>
                <p className="text-xs font-semibold text-[#9A752C] tracking-widest uppercase">
                  Olfactory Architecture
                </p>
                <h2 className="font-serif-luxury text-3xl sm:text-4xl font-bold text-[#1A1513] mt-1">
                  Sacred Notes of the Royal Pyramid
                </h2>
              </div>

              {/* Interactive Pyramid Tier Filter */}
              <div className="flex items-center gap-1 p-1 bg-[#F8F5EE] border border-[#E6DCB8] rounded-lg overflow-x-auto self-start lg:self-auto">
                {(['All', 'Top Note', 'Heart Note', 'Base Note'] as const).map((layer) => (
                  <button
                    key={layer}
                    type="button"
                    onClick={() => setActivePyramidFilter(layer)}
                    className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                      activePyramidFilter === layer
                        ? 'bg-[#1A1513] text-[#F3E5AB]'
                        : 'text-[#524E48] hover:text-[#1A1513]'
                    }`}
                  >
                    {layer === 'All' ? 'All Pyramid Layers' : `${layer}s`}
                  </button>
                ))}
              </div>
            </div>
          </RevealOnScroll>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {displayedNotes.map((note, idx) => (
              <RevealOnScroll key={note.id} delay={idx * 0.05}>
                <Link
                  to={`/shop?note=${encodeURIComponent(note.filterNote)}`}
                  className="group h-full rounded-lg overflow-hidden bg-[#FAF9F6] border border-[#E6DCB8] hover:border-[#C5A059] flex flex-col justify-between transition-all duration-300 hover:-translate-y-0.5 luxury-shadow"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden relative border-b border-[#E6DCB8]">
                    <LuxuryImage
                      src={note.image}
                      alt={note.name}
                      showBrandPlaque
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent pointer-events-none" />

                    <span className="absolute top-3 left-3 z-10 px-2.5 py-1 rounded bg-gradient-to-r from-[#D4AF37] via-[#F3E5AB] to-[#C5A059] text-[#1A1513] text-[10px] font-bold uppercase tracking-wider shadow-xs">
                      {note.pyramidLayer}
                    </span>

                    <span className="absolute bottom-3 left-3 z-10 font-serif-luxury text-xs text-[#F3E5AB]">
                      {note.arabic}
                    </span>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9A752C]">
                        {note.origin}
                      </p>
                      <h3 className="font-serif-luxury text-2xl font-bold text-[#1A1513] group-hover:text-[#9A752C] transition-colors mt-0.5">
                        {note.name}
                      </h3>
                      <p className="text-xs text-[#524E48] mt-2 leading-relaxed">
                        {note.description}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#E6DCB8] flex items-center justify-between text-xs">
                      <span className="font-mono-tabular font-semibold text-[#1A1513]">
                        {note.concentration}
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold text-[#9A752C]">
                        <span>Shop {note.filterNote}</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                      </span>
                    </div>
                  </div>
                </Link>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      {/* Section 7: Brand Heritage & Customer Reviews / Verified Patron Testimonials */}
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
