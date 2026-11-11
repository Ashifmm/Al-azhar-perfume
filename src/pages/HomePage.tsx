import React, { useState, useMemo } from 'react';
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
  UNSPLASH_PERFUME_FLACONS,
  resolvePerfumeImageUrl
} from '../data/perfumes';
import { CollectionTier, FragranceFamily } from '../types/perfume';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { LuxuryImage } from '../components/LuxuryImage';
import { RevealOnScroll } from '../components/RevealOnScroll';
import brandLogo from '../assets/images/file_00000000c25c72069f91852668cddd92.png';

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

const FAMILIES: {
  family: FragranceFamily;
  arabic: string;
  description: string;
  signatureNote: string;
  image: string;
}[] = [
  {
    family: 'Woody Oudh',
    arabic: 'العود الخشبي المعتق',
    description: '20-year aged Cambodian Koh Kong & Upper Assam agarwood distilled in copper alembics.',
    signatureNote: 'Aged Agarwood · Mysore Santal',
    image: resolvePerfumeImageUrl(
      '/src/assets/images/product_sultan_al_oudh_1794381141652.jpg'
    )
  },
  {
    family: 'Oriental Amber',
    arabic: 'العنبر الشرقي الملكي',
    description: 'Sacred Omani green Hojari frankincense melted into golden Andalusian labdanum resin.',
    signatureNote: 'Baltic Amber · Khorasan Saffron',
    image: resolvePerfumeImageUrl(
      '/src/assets/images/product_royal_amber_noir_1794381143427.jpg'
    )
  },
  {
    family: 'Floral',
    arabic: 'ورد الطائف الدمشقي',
    description: 'First-harvest high-altitude Taif damask roses steeped in Florentine orris and velvet oudh.',
    signatureNote: 'Taif Rose Otto · Midnight Iris',
    image: resolvePerfumeImageUrl(
      '/src/assets/images/product_imperial_rose_musk_1794381144312.jpg'
    )
  },
  {
    family: 'Fresh Musks',
    arabic: 'المسك الأبيض الطاهر',
    description: 'Luminous Madinah-tradition white Tahara musk layered with white lotus and creamy sandalwood.',
    signatureNote: 'Tahara White Musk · Ambrette',
    image: UNSPLASH_PERFUME_FLACONS.musk
  }
];

export const HomePage: React.FC = () => {
  const { perfumes, storeSettings, getFormattedWhatsAppNumber, formatINR } = useStore();
  const [activeCollection, setActiveCollection] = useState<'All' | CollectionTier>('All');
  const [activePyramidFilter, setActivePyramidFilter] = useState<
    'All' | 'Top Note' | 'Heart Note' | 'Base Note'
  >('All');

  const displayedPerfumes = useMemo(
    () =>
      activeCollection === 'All'
        ? perfumes.slice(0, 6)
        : perfumes.filter((p) => p.collectionTier === activeCollection),
    [perfumes, activeCollection]
  );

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
        `Salam & Greetings ${storeSettings.store_name}, I would like to explore your Royal Oudh, Musk & Amber flacons.`
      )}`,
    [getFormattedWhatsAppNumber, storeSettings.store_name]
  );

  return (
    <div className="bg-[#FAF9F6] text-[#1A1513]">
      {/* Section 1: Distraction-Free Mobile-First Luxury Hero Canvas */}
      <section className="relative min-h-[calc(100svh-4rem)] sm:min-h-[calc(100svh-5rem)] flex items-center justify-center border-b border-[#E6DCB8] bg-gradient-to-b from-white via-[#FAF9F6] to-[#F8F5EE] overflow-hidden px-4 sm:px-8 py-12 sm:py-16">
        {/* Ambient Royal Gold Glow Accents */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[290px] h-[290px] sm:w-[460px] sm:h-[460px] rounded-full bg-gradient-to-tr from-[#D4AF37]/20 via-[#C5A059]/12 to-transparent blur-3xl animate-royal-glow"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-4 sm:inset-8 border border-[#E6DCB8]/70 rounded-xl"
        />

        <motion.div
          initial={{ opacity: 0, y: 14, scale: 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 w-full max-w-2xl mx-auto flex flex-col items-center text-center"
        >
          {/* Centered Official Brand Logo with Subtle Royal Gold Glow */}
          <div className="relative mb-7 sm:mb-8">
            <div
              aria-hidden="true"
              className="absolute -inset-3 rounded-2xl bg-gradient-to-b from-[#D4AF37]/35 via-[#C5A059]/20 to-transparent blur-xl"
            />
            <div className="relative w-36 h-36 sm:w-44 sm:h-44 rounded-2xl overflow-hidden bg-[#0B0B0B] border-2 border-[#C5A059] shadow-[0_18px_45px_-10px_rgba(197,160,89,0.42)] flex items-center justify-center p-1.5">
              <img
                src={brandLogo}
                alt="AL AZHAR PERFUMES Official Crest"
                fetchPriority="high"
                decoding="async"
                className="w-full h-full object-contain"
              />
            </div>
          </div>

          {/* Subtitle: Haute Parfumerie Orientale */}
          <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.32em] text-[#9A752C] mb-2.5">
            Haute Parfumerie Orientale
          </p>

          {/* High-Contrast Royal Serif Brand Title */}
          <h1
            className="font-serif-luxury font-bold text-[#1A1513] tracking-[0.08em] leading-[1.05] uppercase"
            style={{ fontSize: 'clamp(2.25rem, 6vw, 4.25rem)' }}
          >
            AL AZHAR PERFUMES
          </h1>

          {/* Delicate Gold Hairline Ornamental Divider */}
          <div className="my-5 sm:my-6 flex items-center justify-center gap-3 w-48 sm:w-64">
            <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#C5A059] to-[#D4AF37]" />
            <span className="w-1.5 h-1.5 rotate-45 bg-[#C5A059]" />
            <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#C5A059] to-[#D4AF37]" />
          </div>

          {/* Concise Single-Sentence Royal Tagline */}
          <p className="text-sm sm:text-base text-[#524E48] max-w-md leading-relaxed mb-8">
            Sovereign Arabian Extraits de Parfum &amp; aged Dehn Al Oudh reserves, handcrafted in crystal flacons for an unforgettable 18-hour trail.
          </p>

          {/* Two Minimalist Gold-Foil CTAs */}
          <div className="w-full sm:w-auto flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5 sm:gap-4">
            <Link
              to="/shop"
              className="px-8 py-4 gold-foil-btn text-white font-semibold text-xs tracking-[0.18em] uppercase rounded flex items-center justify-center gap-2.5 transition-all whitespace-nowrap shrink-0"
            >
              <span>Explore Flacons</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <a
              href={heroWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-8 py-4 bg-white/90 hover:bg-[#F8F5EE] border border-[#C5A059] text-[#1A1513] font-semibold text-xs tracking-[0.18em] uppercase rounded flex items-center justify-center gap-2.5 transition-all whitespace-nowrap shrink-0 luxury-shadow"
            >
              <MessageCircle className="w-4 h-4 text-[#9A752C]" />
              <span>Order on WhatsApp</span>
            </a>
          </div>
        </motion.div>
      </section>

      {/* Section 2: Bestsellers & Royal Editions Showcase */}
      <section className="py-14 lg:py-22 border-b border-[#E6DCB8] bg-[#FAF9F6]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
          <RevealOnScroll>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-9">
              <div>
                <p className="text-xs font-semibold text-[#9A752C] tracking-widest uppercase">
                  Sovereign Fragrance Vault
                </p>
                <h2 className="font-serif-luxury text-3xl sm:text-4xl font-bold text-[#1A1513] mt-1">
                  Bestsellers &amp; Royal Editions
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
                    {tab === 'All' ? 'All Flacons' : tab}
                  </button>
                ))}
              </div>
            </div>
          </RevealOnScroll>

          {/* 3-Column Interactive Product Grid (Zero Layout Jump) */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7 min-h-[420px]">
            {displayedPerfumes.map((perfume) => (
              <ProductCard key={perfume.id} perfume={perfume} />
            ))}
          </div>

          <RevealOnScroll className="mt-11 text-center">
            <Link
              to="/shop"
              className="inline-flex items-center gap-2.5 px-8 py-3.5 bg-white hover:bg-[#F8F5EE] border border-[#C5A059] text-[#1A1513] text-xs font-semibold tracking-wider uppercase rounded transition-colors luxury-shadow"
            >
              <span>View Complete Collection</span>
              <ArrowRight className="w-4 h-4 text-[#9A752C]" />
            </Link>
          </RevealOnScroll>
        </div>
      </section>

      {/* Section 3: Trust & Luxury Heritage Pillars */}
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
                    30%–45% Pure Oil Concentration
                  </h3>
                  <p className="text-xs text-[#524E48] mt-1 leading-relaxed">
                    Non-alcoholic Dehn Al Oudh attars &amp; Extraits de Parfum crafted for 14 to 18+ hours of projection.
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
                    Handcrafted Crystal Flacons
                  </h3>
                  <p className="text-xs text-[#524E48] mt-1 leading-relaxed">
                    Presented in heavy cut-crystal flacons with gold-engraved collars and velvet-lined collector coffrets.
                  </p>
                </div>
              </div>
            </RevealOnScroll>
          </div>
        </div>
      </section>

      {/* Section 4: Fragrance Olfactory Notes Pyramid & Families */}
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

          {/* Four Fragrance Families Quick Bar */}
          <RevealOnScroll className="mt-12 pt-10 border-t border-[#E6DCB8]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
              <h3 className="font-serif-luxury text-2xl font-bold text-[#1A1513]">
                Explore by Fragrance Family
              </h3>
              <Link
                to="/shop"
                className="text-xs font-semibold text-[#9A752C] hover:underline inline-flex items-center gap-1"
              >
                <span>Open Full Filter Catalog</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {FAMILIES.map((item) => (
                <Link
                  key={item.family}
                  to={`/shop?family=${encodeURIComponent(item.family)}`}
                  className="p-4 rounded-lg bg-[#F8F5EE] border border-[#E6DCB8] hover:border-[#C5A059] flex items-center justify-between gap-3 transition-colors group"
                >
                  <div>
                    <p className="text-[11px] text-[#9A752C] font-serif-luxury">{item.arabic}</p>
                    <p className="font-serif-luxury text-xl font-bold text-[#1A1513] group-hover:text-[#9A752C] transition-colors">
                      {item.family}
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

      {/* Section 5: Brand Heritage & Customer Reviews / Verified Patron Testimonials */}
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
