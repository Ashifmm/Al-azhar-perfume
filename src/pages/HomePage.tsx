import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MessageCircle, Star } from 'lucide-react';
import {
  HERO_IMAGE,
  HERITAGE_IMAGE,
  TESTIMONIALS
} from '../data/perfumes';
import { CollectionTier, FragranceFamily } from '../types/perfume';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { LuxuryImage } from '../components/LuxuryImage';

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

  const displayedPerfumes =
    activeCollection === 'All'
      ? perfumes.slice(0, 6)
      : perfumes.filter((p) => p.collectionTier === activeCollection);

  const heroWhatsAppUrl = `https://wa.me/${getFormattedWhatsAppNumber()}?text=${encodeURIComponent(
    `Salam & Greetings ${storeSettings.store_name}, I would like to explore your Royal Oudh & Extrait de Parfum collection.`
  )}`;

  return (
    <div className="bg-[#FAF9F6] text-[#1A1513]">
      {/* Section 1: Storefront Hero (Royal French-Arabian White & Gold Split) */}
      <section className="relative border-b border-[#E6DCB8] bg-gradient-to-b from-white via-[#FAF9F6] to-[#F8F5EE] overflow-hidden">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-12 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Left Column: Editorial Narrative & CTAs */}
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#9A752C] tracking-widest uppercase">
                <span>Haute Parfumerie Royale</span>
                <span aria-hidden="true">·</span>
                <span>Extrait de Parfum & Pure Dehn Al Oudh</span>
              </div>

              <h1
                className="font-serif-luxury font-bold text-[#1A1513] leading-[1.08] text-balance"
                style={{ fontSize: 'clamp(2.35rem, 4vw, 3.75rem)' }}
              >
                Liquid Gold Distilled From{' '}
                <span className="text-[#9A752C] italic font-normal">
                  Ancient Agarwood
                </span>{' '}
                & Royal Taif Roses.
              </h1>

              <p className="text-base text-[#524E48] leading-relaxed max-w-[62ch]">
                Crafted in small copper alembic batches with 30% to 45% pure botanical oil concentration. Every flacon is macerated for up to nine lunar cycles to command an unforgettable 18-hour royal trail.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-4">
                <Link
                  to="/shop"
                  className="px-7 py-3.5 bg-[#C5A059] hover:bg-[#B38E46] text-white font-semibold text-xs tracking-wider uppercase rounded flex items-center gap-2.5 transition-colors whitespace-nowrap shrink-0 luxury-shadow"
                >
                  <span>Explore Collection</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <a
                  href={heroWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-6 py-3.5 bg-white hover:bg-[#F8F5EE] border border-[#C5A059] text-[#1A1513] font-semibold text-xs tracking-wider uppercase rounded flex items-center gap-2.5 transition-colors whitespace-nowrap shrink-0 luxury-shadow"
                >
                  <MessageCircle className="w-4 h-4 text-[#9A752C]" />
                  <span>Order on WhatsApp</span>
                </a>
              </div>
            </div>

            {/* Right Column: High-Impact 16:9 / 4:3 Arabian Luxury Showcase */}
            <div className="lg:col-span-6 relative rounded-lg overflow-hidden border border-[#E6DCB8] bg-[#F8F5EE] min-h-[340px] lg:min-h-[440px] luxury-shadow-lg">
              <LuxuryImage
                src={HERO_IMAGE}
                alt="Sultan Al Oudh Royal Flacon on Marble with Saffron and Agarwood"
                className="w-full h-full object-cover lg:h-full"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4">
                <div>
                  <p className="text-xs text-[#D4AF37] font-semibold tracking-wider uppercase">
                    Sovereign Reserve Showcase
                  </p>
                  <p className="font-serif-luxury text-2xl text-white font-semibold">
                    Sultan Al Oudh · 38% Extrait de Parfum
                  </p>
                </div>
                <Link
                  to="/product/sultan-al-oudh"
                  className="px-4 py-2 bg-white/95 hover:bg-[#C5A059] text-[#1A1513] hover:text-white border border-[#D4AF37] text-xs font-semibold rounded transition-colors whitespace-nowrap shrink-0"
                >
                  Discover Flacon
                </Link>
              </div>
            </div>
          </div>

          {/* Full-width 4-Column Provenance & Performance Bar below the Hero split */}
          <div className="mt-12 pt-8 border-t border-[#E6DCB8] grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <p className="font-mono-tabular text-2xl font-bold text-[#9A752C]">
                30% – 45%
              </p>
              <p className="text-xs text-[#524E48] mt-1">
                Pure Extrait & Attar Oil Concentration
              </p>
            </div>
            <div>
              <p className="font-mono-tabular text-2xl font-bold text-[#9A752C]">
                14 – 18+ Hrs
              </p>
              <p className="text-xs text-[#524E48] mt-1">
                Verified Longevity on Skin & Couture Fabrics
              </p>
            </div>
            <div>
              <p className="font-mono-tabular text-2xl font-bold text-[#9A752C]">
                {formatINR(storeSettings.free_shipping_threshold)}+
              </p>
              <p className="text-xs text-[#524E48] mt-1">
                Complimentary Insured Express Shipping Threshold
              </p>
            </div>
            <div>
              <p className="font-mono-tabular text-2xl font-bold text-[#9A752C]">
                100% Insured
              </p>
              <p className="text-xs text-[#524E48] mt-1">
                Express Delivery & COD Across All Indian PIN Codes
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Fragrance Families Showcase */}
      <section className="py-16 lg:py-24 border-b border-[#E6DCB8] bg-white">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold text-[#9A752C] tracking-widest uppercase">
                Olfactory Architecture
              </p>
              <h2 className="font-serif-luxury text-3xl sm:text-4xl font-bold text-[#1A1513] mt-1">
                The Four Pillars of Arabian Parfumerie
              </h2>
            </div>
            <Link
              to="/shop"
              className="text-xs font-semibold text-[#9A752C] hover:underline flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <span>Filter by Notes in Full Catalog</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {FAMILIES.map((item) => (
              <Link
                key={item.family}
                to={`/shop?family=${encodeURIComponent(item.family)}`}
                className="group relative rounded-lg overflow-hidden bg-[#F8F5EE] border border-[#E6DCB8] hover:border-[#C5A059] flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 luxury-shadow"
              >
                <div className="aspect-[4/3] w-full overflow-hidden relative border-b border-[#E6DCB8]">
                  <LuxuryImage
                    src={item.image}
                    alt={item.family}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                  <span className="absolute bottom-3 left-4 font-serif-luxury text-sm text-[#F8F5EE]">
                    {item.arabic}
                  </span>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-serif-luxury text-2xl font-bold text-[#1A1513] group-hover:text-[#9A752C] transition-colors">
                      {item.family}
                    </h3>
                    <p className="text-xs text-[#524E48] mt-2 leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#E6DCB8] flex items-center justify-between text-xs">
                    <span className="text-[#9A752C] font-medium truncate">
                      {item.signatureNote}
                    </span>
                    <ArrowRight className="w-4 h-4 text-[#C5A059] shrink-0 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Section 3: Curated Collections (Bestsellers, Royal Editions, New Arrivals) */}
      <section className="py-16 lg:py-24 border-b border-[#E6DCB8] bg-[#FAF9F6]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-xs font-semibold text-[#9A752C] tracking-widest uppercase">
                Haute Parfumerie Vault
              </p>
              <h2 className="font-serif-luxury text-3xl sm:text-4xl font-bold text-[#1A1513] mt-1">
                Curated Royal Creations
              </h2>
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
                  {tab === 'All' ? 'All Creations' : tab}
                </button>
              ))}
            </div>
          </div>

          {/* 3-Column Product Grid */}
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
              <span>View Complete Collection & Filter by Notes</span>
              <ArrowRight className="w-4 h-4 text-[#9A752C]" />
            </Link>
          </div>
        </div>
      </section>

      {/* Section 4: Brand Heritage & Art of Perfumery + Attributable Patron Testimonials */}
      <section className="py-16 lg:py-24 bg-white">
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
                <span>01. The Art of Deg-Bhapka & Alembic Distillation</span>
              </div>
              <h2 className="font-serif-luxury text-3xl sm:text-4xl font-bold text-[#1A1513] text-balance">
                Unhurried Maceration in Hand-Hammered Copper Vessels
              </h2>
              <p className="text-sm sm:text-base text-[#524E48] leading-relaxed">
                At {storeSettings.store_name}, time is our most precious ingredient. While modern commercial houses rush synthetic compounds into bottles within 48 hours, our master perfumers steep wild Koh Kong agarwood, first-flush Taif roses, and Kashmiri Mongra saffron for up to 270 days.
              </p>
              <p className="text-sm sm:text-base text-[#524E48] leading-relaxed">
                This slow marriage of natural resins and botanical fixatives eliminates harsh alcohol top-notes, allowing the fragrance to bloom on warm skin in three distinct olfactory chapters over 18 hours.
              </p>
              <div className="pt-2">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-[#9A752C] hover:underline"
                >
                  <span>Read Our Complete Heritage Chronicle</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>

          {/* Attributable Patron Testimonials */}
          <div className="pt-14 border-t border-[#E6DCB8]">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-xs font-semibold text-[#9A752C] tracking-widest uppercase">
                  Verified Collector Ledger
                </p>
                <h3 className="font-serif-luxury text-3xl font-bold text-[#1A1513] mt-1">
                  Words From Our Patrons Across India
                </h3>
              </div>
              <p className="text-xs text-[#524E48] font-mono-tabular">
                4.94 / 5.0 Average Rating Across 1,250+ Verified Collectors
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {TESTIMONIALS.map((item) => (
                <div
                  key={item.id}
                  className="p-6 rounded-lg bg-[#F8F5EE] border border-[#E6DCB8] flex flex-col justify-between space-y-5 luxury-shadow"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs text-[#524E48]">
                      <div className="flex items-center gap-1 text-[#C5A059]">
                        {Array.from({ length: item.rating }).map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-[#C5A059]" />
                        ))}
                      </div>
                      <span>Verified Patron · {item.verifiedDate}</span>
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
                    <p className="text-xs font-medium text-[#9A752C] mt-1.5">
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
