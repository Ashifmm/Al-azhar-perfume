import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  MessageCircle,
  Star,
  Droplets,
  Truck,
  Sparkles,
  CheckCircle2,
  ShieldCheck
} from 'lucide-react';
import {
  HERO_IMAGE,
  HERITAGE_IMAGE,
  TESTIMONIALS
} from '../data/perfumes';
import { CollectionTier, FragranceFamily } from '../types/perfume';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { LuxuryImage } from '../components/LuxuryImage';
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
    concentration: '42% – 45% Pure Attar / Extrait',
    description:
      'Hydro-distilled in traditional copper alembics over slow wood fires, yielding a warm, resinous, balsamic gold elixir with zero sharpness and 18+ hours of sillage.',
    image: '/src/assets/images/product_dehn_al_oudh_1794381146191.jpg'
  },
  {
    id: 'taif-rose',
    name: 'First-Harvest Taif Rose',
    arabic: 'ورد الطائف الدمشقي الفاخر',
    pyramidLayer: 'Heart Note',
    filterNote: 'Rose',
    origin: 'High-Altitude Al Hada Mountains, Taif',
    concentration: '32% Extrait de Parfum',
    description:
      'Hand-picked before dawn at 2,000 meters elevation. Delivers an intoxicating honeyed-crimson floral heart layered over velvet white musk and saffron.',
    image: '/src/assets/images/product_imperial_rose_musk_1794381144312.jpg'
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
      'Luminous golden ambergris infused with crimson Kashmiri saffron threads and roasted tonka bean, radiating an opulent warm-skin aura from the first mist.',
    image: '/src/assets/images/product_royal_amber_noir_1794381143427.jpg'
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
      'Creamy, meditative sacred santal album heartwood that anchors volatile florals and spices into a velvety, skin-hugging second-skin trail.',
    image: '/src/assets/images/product_sultan_al_oudh_1794381141652.jpg'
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
    image: '/src/assets/images/product_sultan_al_oudh_1794381141652.jpg'
  },
  {
    family: 'Oriental Amber',
    arabic: 'العنبر الشرقي الملكي',
    description: 'Sacred Omani green Hojari frankincense melted into golden Andalusian labdanum resin.',
    signatureNote: 'Baltic Amber · Khorasan Saffron',
    image: '/src/assets/images/product_royal_amber_noir_1794381143427.jpg'
  },
  {
    family: 'Floral',
    arabic: 'ورد الطائف الدمشقي',
    description: 'First-harvest high-altitude Taif damask roses steeped in Florentine orris and velvet oudh.',
    signatureNote: 'Taif Rose Otto · Midnight Iris',
    image: '/src/assets/images/product_imperial_rose_musk_1794381144312.jpg'
  },
  {
    family: 'Fresh Musks',
    arabic: 'المسك الأبيض الطاهر',
    description: 'Luminous Madinah-tradition white Tahara musk layered with white lotus and creamy sandalwood.',
    signatureNote: 'Tahara White Musk · Ambrette',
    image: '/src/assets/images/product_dehn_al_oudh_1794381146191.jpg'
  }
];

export const HomePage: React.FC = () => {
  const { perfumes, storeSettings, getFormattedWhatsAppNumber, formatINR } = useStore();
  const [activeCollection, setActiveCollection] = useState<'All' | CollectionTier>('All');
  const [activePyramidFilter, setActivePyramidFilter] = useState<
    'All' | 'Top Note' | 'Heart Note' | 'Base Note'
  >('All');

  const displayedPerfumes =
    activeCollection === 'All'
      ? perfumes.slice(0, 6)
      : perfumes.filter((p) => p.collectionTier === activeCollection);

  const displayedNotes =
    activePyramidFilter === 'All'
      ? OLFACTORY_NOTES_SHOWCASE
      : OLFACTORY_NOTES_SHOWCASE.filter((item) => item.pyramidLayer === activePyramidFilter);

  const heroWhatsAppUrl = `https://wa.me/${getFormattedWhatsAppNumber()}?text=${encodeURIComponent(
    `Salam & Greetings ${storeSettings.store_name}, I would like to explore your Royal Oudh, Musk & Amber fragrances.`
  )}`;

  return (
    <div className="bg-[#FAF9F6] text-[#1A1513]">
      {/* Section 1: High-Contrast Ivory/White Luxury Hero Showcase */}
      <section className="relative border-b border-[#E6DCB8] bg-gradient-to-b from-white via-[#FAF9F6] to-[#F8F5EE] overflow-hidden">
        {/* Ambient Warm Royal Gold Lighting Accents */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/4 w-[480px] h-[480px] rounded-full bg-[#D4AF37]/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 right-10 w-[380px] h-[380px] rounded-full bg-[#C5A059]/12 blur-3xl"
        />

        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-12 lg:py-20 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Left Column: Brand Crest, Royal Headline & Direct Action CTAs */}
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <div className="inline-flex items-center gap-3 self-start p-1.5 pr-4 rounded-full bg-white border border-[#E6DCB8] luxury-shadow">
                <div className="w-8 h-8 rounded-full overflow-hidden border border-[#C5A059] bg-[#0B0B0B] shrink-0">
                  <img
                    src={brandLogo}
                    alt="AL AZHAR PERFUMES"
                    className="w-full h-full object-cover"
                  />
                </div>
                <span className="text-[11px] font-semibold text-[#9A752C] tracking-[0.18em] uppercase">
                  AL AZHAR PERFUMES · Sovereign Arabian Parfumerie
                </span>
              </div>

              <h1
                className="font-serif-luxury font-bold text-[#1A1513] leading-[1.06] text-balance"
                style={{ fontSize: 'clamp(2.4rem, 4.2vw, 3.85rem)' }}
              >
                Handcrafted Arabian Pure Luxury in{' '}
                <span className="text-[#9A752C] italic font-normal">
                  Royal Oudh, Musk & Amber.
                </span>
              </h1>

              <p className="text-base text-[#524E48] leading-relaxed max-w-[60ch]">
                Distilled in small copper alembic batches with 30% to 45% pure botanical oil concentration. Experience non-alcoholic pure Dehn Al Oudh attars and high-concentration Extraits de Parfum macerated for an unforgettable 18-hour royal trail.
              </p>

              {/* Direct Action Buttons */}
              <div className="pt-2 flex flex-wrap items-center gap-4">
                <Link
                  to="/shop"
                  className="px-7 py-3.5 bg-gradient-to-r from-[#C5A059] to-[#B38E46] hover:from-[#B38E46] hover:to-[#9A752C] text-white font-semibold text-xs tracking-wider uppercase rounded flex items-center gap-2.5 transition-all whitespace-nowrap shrink-0 luxury-shadow"
                >
                  <span>Explore Fragrances</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <a
                  href={heroWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-6 py-3.5 bg-[#FAF9F6] hover:bg-[#F8F5EE] border border-[#C5A059] text-[#1A1513] font-semibold text-xs tracking-wider uppercase rounded flex items-center gap-2.5 transition-colors whitespace-nowrap shrink-0 luxury-shadow"
                >
                  <MessageCircle className="w-4 h-4 text-[#9A752C]" />
                  <span>Order via WhatsApp</span>
                </a>
              </div>

              {/* Micro-Credentials Row */}
              <div className="pt-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#524E48]">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <CheckCircle2 className="w-4 h-4 text-[#9A752C]" />
                  <span>100% Pure Non-Alcoholic Attars & 38% Extraits</span>
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <CheckCircle2 className="w-4 h-4 text-[#9A752C]" />
                  <span>Same-Day Insured Dispatch Across India</span>
                </span>
              </div>
            </div>

            {/* Right Column: Framed Royal Flacon Showcase */}
            <div className="lg:col-span-6 relative rounded-lg overflow-hidden border border-[#C5A059]/60 bg-[#F8F5EE] min-h-[360px] lg:min-h-[460px] luxury-shadow-lg">
              <LuxuryImage
                src={HERO_IMAGE}
                alt="AL AZHAR PERFUMES Royal Flacon with Aged Agarwood and Saffron"
                className="w-full h-full object-cover lg:h-full"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />

              {/* Top-Right Gold Foil Badge */}
              <div className="absolute top-4 right-4 px-3.5 py-1.5 rounded bg-gradient-to-r from-[#D4AF37] via-[#F3E5AB] to-[#C5A059] text-[#1A1513] text-[11px] font-bold tracking-widest uppercase border border-white/60 shadow-sm">
                Sovereign Reserve · 2025 Harvest
              </div>

              <div className="absolute bottom-5 left-5 right-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4 bg-black/45 backdrop-blur-md p-4 rounded-lg border border-[#D4AF37]/40">
                <div>
                  <p className="text-[11px] text-[#D4AF37] font-semibold tracking-widest uppercase">
                    Signature Crown Creation
                  </p>
                  <p className="font-serif-luxury text-2xl text-white font-semibold mt-0.5">
                    Sultan Al Oudh · 38% Extrait de Parfum
                  </p>
                  <p className="text-xs text-[#E6DCB8] mt-0.5">
                    20-Year Cambodian Agarwood · Kashmiri Saffron · Royal Ambergris
                  </p>
                </div>
                <Link
                  to="/product/sultan-al-oudh"
                  className="px-4 py-2.5 bg-[#C5A059] hover:bg-[#B38E46] text-white text-xs font-semibold uppercase tracking-wider rounded transition-colors whitespace-nowrap shrink-0 text-center"
                >
                  Discover Flacon
                </Link>
              </div>
            </div>
          </div>

          {/* Section 2: Trust & Luxury Heritage Badges Strip */}
          <div className="mt-12 pt-8 border-t border-[#E6DCB8] grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="flex items-start gap-4 p-5 rounded-lg bg-white border border-[#E6DCB8] luxury-shadow">
              <div className="w-11 h-11 rounded-lg bg-[#F8F5EE] border border-[#C5A059] flex items-center justify-center shrink-0 text-[#9A752C]">
                <Droplets className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-serif-luxury text-lg font-bold text-[#1A1513]">
                  100% Pure Non-Alcoholic & High-Concentration EDP
                </h2>
                <p className="text-xs text-[#524E48] mt-1 leading-relaxed">
                  Crafted with 30% to 45% pure botanical oil concentration for 14 to 18+ hours of skin and fabric projection.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-5 rounded-lg bg-white border border-[#E6DCB8] luxury-shadow">
              <div className="w-11 h-11 rounded-lg bg-[#F8F5EE] border border-[#C5A059] flex items-center justify-center shrink-0 text-[#9A752C]">
                <Truck className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-serif-luxury text-lg font-bold text-[#1A1513]">
                  Free Insured Shipping Across India
                </h2>
                <p className="text-xs text-[#524E48] mt-1 leading-relaxed">
                  Complimentary express insured delivery on all orders above {formatINR(storeSettings.free_shipping_threshold)} with Cash on Delivery & UPI support.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-5 rounded-lg bg-white border border-[#E6DCB8] luxury-shadow">
              <div className="w-11 h-11 rounded-lg bg-[#F8F5EE] border border-[#C5A059] flex items-center justify-center shrink-0 text-[#9A752C]">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-serif-luxury text-lg font-bold text-[#1A1513]">
                  Handcrafted in Traditional Flacons
                </h2>
                <p className="text-xs text-[#524E48] mt-1 leading-relaxed">
                  Presented in heavy French crystal flacons with gold-engraved collars and velvet-lined collector presentation boxes.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Bestsellers & Royal Editions Showcase (Moved Prominent for Conversion) */}
      <section className="py-16 lg:py-24 border-b border-[#E6DCB8] bg-[#FAF9F6]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-xs font-semibold text-[#9A752C] tracking-widest uppercase">
                Bestsellers & Royal Editions Showcase
              </p>
              <h2 className="font-serif-luxury text-3xl sm:text-4xl font-bold text-[#1A1513] mt-1">
                Select Your Signature Flacon & Size
              </h2>
              <p className="text-xs sm:text-sm text-[#524E48] mt-1">
                Switch between 30ml, 50ml, and 100ml collector bottles on any card for instant pricing and live vault stock.
              </p>
            </div>

            {/* Interactive Segmented Filter Control */}
            <div className="flex items-center gap-1 p-1 bg-[#F8F5EE] border border-[#E6DCB8] rounded-lg overflow-x-auto">
              {(['All', 'Bestsellers', 'Royal Editions', 'New Arrivals'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveCollection(tab)}
                  className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeCollection === tab
                      ? 'bg-[#C5A059] text-white shadow-xs'
                      : 'text-[#524E48] hover:text-[#1A1513]'
                  }`}
                >
                  {tab === 'All' ? 'All Royal Creations' : tab}
                </button>
              ))}
            </div>
          </div>

          {/* 3-Column Interactive Product Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {displayedPerfumes.map((perfume) => (
              <ProductCard key={perfume.id} perfume={perfume} />
            ))}
          </div>

          <div className="mt-12 text-center">
            <Link
              to="/shop"
              className="inline-flex items-center gap-2.5 px-8 py-3.5 bg-white hover:bg-[#F8F5EE] border border-[#C5A059] text-[#1A1513] text-xs font-semibold tracking-wider uppercase rounded transition-colors luxury-shadow"
            >
              <span>Explore Complete Fragrance Vault</span>
              <ArrowRight className="w-4 h-4 text-[#9A752C]" />
            </Link>
          </div>
        </div>
      </section>

      {/* Section 4: Fragrance Olfactory Notes Carousel/Grid (Top, Heart & Base Notes) */}
      <section className="py-16 lg:py-24 border-b border-[#E6DCB8] bg-white">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-xs font-semibold text-[#9A752C] tracking-widest uppercase">
                Olfactory Pyramid & Raw Ingredients
              </p>
              <h2 className="font-serif-luxury text-3xl sm:text-4xl font-bold text-[#1A1513] mt-1">
                Sacred Notes of the Royal Pyramid
              </h2>
              <p className="text-xs sm:text-sm text-[#524E48] mt-1 max-w-[64ch]">
                Every AL AZHAR composition unfolds across three distinct olfactory chapters—from radiant saffron and ambergris top notes to Taif rose hearts and aged Dehn Al Oudh bases.
              </p>
            </div>

            {/* Interactive Pyramid Tier Filter */}
            <div className="flex items-center gap-1 p-1 bg-[#F8F5EE] border border-[#E6DCB8] rounded-lg overflow-x-auto self-start lg:self-auto">
              {(['All', 'Top Note', 'Heart Note', 'Base Note'] as const).map((layer) => (
                <button
                  key={layer}
                  type="button"
                  onClick={() => setActivePyramidFilter(layer)}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {displayedNotes.map((note) => (
              <Link
                key={note.id}
                to={`/shop?note=${encodeURIComponent(note.filterNote)}`}
                className="group rounded-lg overflow-hidden bg-[#FAF9F6] border border-[#E6DCB8] hover:border-[#C5A059] flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 luxury-shadow"
              >
                <div className="aspect-[4/3] w-full overflow-hidden relative border-b border-[#E6DCB8]">
                  <LuxuryImage
                    src={note.image}
                    alt={note.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />

                  {/* Pyramid Layer Pill */}
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded bg-gradient-to-r from-[#D4AF37] via-[#F3E5AB] to-[#C5A059] text-[#1A1513] text-[10px] font-bold uppercase tracking-wider shadow-xs">
                    {note.pyramidLayer}
                  </span>

                  <span className="absolute bottom-3 left-4 font-serif-luxury text-sm text-[#F3E5AB]">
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
            ))}
          </div>

          {/* Four Fragrance Families Quick Bar */}
          <div className="mt-12 pt-10 border-t border-[#E6DCB8]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
              <h3 className="font-serif-luxury text-2xl font-bold text-[#1A1513]">
                Browse by Fragrance Family
              </h3>
              <Link
                to="/shop"
                className="text-xs font-semibold text-[#9A752C] hover:underline inline-flex items-center gap-1"
              >
                <span>Open Full Olfactory Filter</span>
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
          </div>
        </div>
      </section>

      {/* Section 5: Brand Heritage & Customer Reviews / Verified Patron Testimonials */}
      <section className="py-16 lg:py-24 bg-[#FAF9F6]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
          {/* Heritage Split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch mb-20">
            <div className="lg:col-span-6 rounded-lg overflow-hidden border border-[#E6DCB8] bg-[#F8F5EE] min-h-[320px] luxury-shadow">
              <LuxuryImage
                src={HERITAGE_IMAGE}
                alt="Master Perfumer inspecting copper alembic distillation and aged Cambodian agarwood"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#9A752C] tracking-widest uppercase">
                <span>The Art of Deg-Bhapka & Alembic Distillation</span>
              </div>
              <h2 className="font-serif-luxury text-3xl sm:text-4xl font-bold text-[#1A1513] text-balance">
                Unhurried 270-Day Maceration in Hand-Hammered Copper Vessels
              </h2>
              <p className="text-sm sm:text-base text-[#524E48] leading-relaxed">
                At {storeSettings.store_name}, time is our most precious ingredient. While commercial houses rush synthetic compounds into bottles within 48 hours, our master perfumers steep wild Koh Kong agarwood, first-flush Taif roses, and Kashmiri Mongra saffron for up to nine lunar cycles.
              </p>
              <p className="text-sm sm:text-base text-[#524E48] leading-relaxed">
                This slow marriage of natural resins and botanical fixatives eliminates harsh alcohol top-notes, allowing the fragrance to bloom on warm skin in three distinct olfactory chapters over 18 hours.
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-4">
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

          {/* Customer Reviews & Testimonials Section */}
          <div className="pt-14 border-t border-[#E6DCB8]">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-xs font-semibold text-[#9A752C] tracking-widest uppercase">
                  Verified Collector Reviews & Testimonials
                </p>
                <h3 className="font-serif-luxury text-3xl sm:text-4xl font-bold text-[#1A1513] mt-1">
                  Patron Reflections Across India
                </h3>
              </div>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#E6DCB8] text-xs text-[#1A1513] font-mono-tabular luxury-shadow">
                <div className="flex items-center gap-0.5 text-[#C5A059]">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-[#C5A059]" />
                  ))}
                </div>
                <span className="font-semibold">4.94 / 5.0</span>
                <span className="text-[#524E48]">· 1,250+ Verified Buyers</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {TESTIMONIALS.map((item) => (
                <div
                  key={item.id}
                  className="p-6 rounded-lg bg-white border border-[#E6DCB8] flex flex-col justify-between space-y-5 luxury-shadow"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs text-[#524E48]">
                      <div className="flex items-center gap-1 text-[#C5A059]">
                        {Array.from({ length: item.rating }).map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-[#C5A059]" />
                        ))}
                      </div>
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                        <ShieldCheck className="w-3 h-3 text-emerald-700" />
                        <span>Verified Buyer · {item.verifiedDate}</span>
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
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
