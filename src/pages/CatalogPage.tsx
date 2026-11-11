import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, RotateCcw, Search } from 'lucide-react';
import {
  FragranceFamily,
  GenderCategory,
  CollectionTier
} from '../types/perfume';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';

const FAMILIES: FragranceFamily[] = [
  'Woody Oudh',
  'Oriental Amber',
  'Floral',
  'Fresh Musks'
];

const NOTES: ('Oudh' | 'Rose' | 'Amber' | 'Saffron' | 'Sandalwood' | 'Musk')[] = [
  'Oudh',
  'Rose',
  'Amber',
  'Saffron',
  'Sandalwood',
  'Musk'
];

const LONGEVITIES: ('12+ Hours' | '14+ Hours' | '18+ Hours')[] = [
  '12+ Hours',
  '14+ Hours',
  '18+ Hours'
];

const GENDERS: GenderCategory[] = ['Unisex', 'Men', 'Women'];

type PriceRangeFilter = 'ALL' | 'UNDER_6000' | '6000_TO_8500' | 'ABOVE_8500';
type SortOption = 'BESTSELLING' | 'PRICE_ASC' | 'PRICE_DESC' | 'RATING_DESC';

export const CatalogPage: React.FC = () => {
  const { perfumes, storeSettings } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const [selectedFamily, setSelectedFamily] = useState<FragranceFamily | 'ALL'>('ALL');
  const [selectedNote, setSelectedNote] = useState<string>('ALL');
  const [selectedLongevity, setSelectedLongevity] = useState<string>('ALL');
  const [selectedGender, setSelectedGender] = useState<GenderCategory | 'ALL'>('ALL');
  const [selectedTier, setSelectedTier] = useState<CollectionTier | 'ALL'>('ALL');
  const [priceRange, setPriceRange] = useState<PriceRangeFilter>('ALL');
  const [sortBy, setSortBy] = useState<SortOption>('BESTSELLING');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    const familyParam = searchParams.get('family') as FragranceFamily | null;
    const tierParam = searchParams.get('tier') as CollectionTier | null;
    const noteParam = searchParams.get('note');
    const queryParam = searchParams.get('q');

    if (familyParam && FAMILIES.includes(familyParam)) {
      setSelectedFamily(familyParam);
    } else {
      setSelectedFamily('ALL');
    }

    if (tierParam && ['Bestsellers', 'Royal Editions', 'New Arrivals'].includes(tierParam)) {
      setSelectedTier(tierParam);
    } else {
      setSelectedTier('ALL');
    }

    if (noteParam && NOTES.includes(noteParam as any)) {
      setSelectedNote(noteParam);
    } else {
      setSelectedNote('ALL');
    }

    if (queryParam) {
      setSearchQuery(queryParam);
    }
  }, [searchParams]);

  const handleResetFilters = () => {
    setSelectedFamily('ALL');
    setSelectedNote('ALL');
    setSelectedLongevity('ALL');
    setSelectedGender('ALL');
    setSelectedTier('ALL');
    setPriceRange('ALL');
    setSortBy('BESTSELLING');
    setSearchQuery('');
    setSearchParams({});
  };

  const filteredAndSortedPerfumes = useMemo(() => {
    return perfumes
      .filter((perfume) => {
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchesName = perfume.name.toLowerCase().includes(q);
          const matchesSub = perfume.subtitle.toLowerCase().includes(q);
          const matchesNote = perfume.keyNotes.some((n) => n.toLowerCase().includes(q));
          if (!matchesName && !matchesSub && !matchesNote) return false;
        }

        if (selectedFamily !== 'ALL' && perfume.family !== selectedFamily) {
          return false;
        }

        if (selectedTier !== 'ALL' && perfume.collectionTier !== selectedTier) {
          return false;
        }

        if (
          selectedNote !== 'ALL' &&
          !perfume.keyNotes.includes(selectedNote as any)
        ) {
          return false;
        }

        if (selectedLongevity !== 'ALL' && perfume.longevity !== selectedLongevity) {
          return false;
        }

        if (selectedGender !== 'ALL' && perfume.gender !== selectedGender) {
          return false;
        }

        const signaturePrice = perfume.variants[1]?.price || perfume.variants[0]?.price || 5000;
        if (priceRange === 'UNDER_6000' && signaturePrice >= 6000) return false;
        if (
          priceRange === '6000_TO_8500' &&
          (signaturePrice < 6000 || signaturePrice > 8500)
        ) {
          return false;
        }
        if (priceRange === 'ABOVE_8500' && signaturePrice <= 8500) return false;

        return true;
      })
      .sort((a, b) => {
        const priceA = a.variants[1]?.price || a.variants[0]?.price || 0;
        const priceB = b.variants[1]?.price || b.variants[0]?.price || 0;
        if (sortBy === 'PRICE_ASC') return priceA - priceB;
        if (sortBy === 'PRICE_DESC') return priceB - priceA;
        if (sortBy === 'RATING_DESC') return b.rating - a.rating;
        return b.reviewCount - a.reviewCount;
      });
  }, [
    perfumes,
    searchQuery,
    selectedFamily,
    selectedTier,
    selectedNote,
    selectedLongevity,
    selectedGender,
    priceRange,
    sortBy
  ]);

  const activeFilterCount = [
    selectedFamily !== 'ALL',
    selectedTier !== 'ALL',
    selectedNote !== 'ALL',
    selectedLongevity !== 'ALL',
    selectedGender !== 'ALL',
    priceRange !== 'ALL',
    searchQuery.trim() !== ''
  ].filter(Boolean).length;

  return (
    <div className="bg-[#FAF9F6] min-h-screen text-[#1A1513] py-10 lg:py-14">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
        {/* Catalog Header */}
        <div className="pb-8 border-b border-[#E6DCB8] flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#9A752C] tracking-widest uppercase">
              <span>{storeSettings.store_name}</span>
              <span aria-hidden="true">·</span>
              <span>30ml, 50ml & 100ml Crystal Flacons</span>
            </div>
            <h1 className="font-serif-luxury text-3xl sm:text-5xl font-bold text-[#1A1513] mt-1">
              {selectedFamily !== 'ALL'
                ? `${selectedFamily} Collection`
                : selectedTier !== 'ALL'
                ? `${selectedTier} Vault`
                : 'The Complete Fragrance Vault'}
            </h1>
          </div>

          {/* Search & Sort Controls */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[#524E48] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter by name or note..."
                className="bg-white border border-[#E6DCB8] rounded pl-9 pr-3 py-2 text-xs text-[#1A1513] placeholder-[#524E48]/60 focus:outline-none focus:border-[#C5A059]"
              />
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort fragrances"
              className="bg-white border border-[#E6DCB8] rounded px-3.5 py-2 text-xs text-[#1A1513] focus:outline-none focus:border-[#C5A059] cursor-pointer"
            >
              <option value="BESTSELLING">Sort: Most Collected</option>
              <option value="PRICE_ASC">Price: Low to High</option>
              <option value="PRICE_DESC">Price: High to Low</option>
              <option value="RATING_DESC">Highest Collector Rating</option>
            </select>

            <button
              type="button"
              onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
              className="lg:hidden px-3.5 py-2 bg-[#F8F5EE] border border-[#C5A059] rounded text-xs font-semibold text-[#9A752C] flex items-center gap-2 cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filters ({activeFilterCount})</span>
            </button>
          </div>
        </div>

        {/* Main Layout: Sidebar + Product Grid */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Filter Sidebar */}
          <aside
            className={`lg:col-span-3 bg-white border border-[#E6DCB8] rounded-lg p-5 space-y-6 luxury-shadow ${
              mobileFiltersOpen ? 'block' : 'hidden lg:block'
            }`}
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#E6DCB8]">
              <span className="font-serif-luxury text-lg font-bold text-[#1A1513]">
                Refine Selection
              </span>
              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="text-xs font-semibold text-[#9A752C] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset ({activeFilterCount})</span>
                </button>
              )}
            </div>

            {/* Filter 1: Fragrance Family */}
            <div className="space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#9A752C]">
                Fragrance Family
              </p>
              <div className="space-y-1.5">
                {(['ALL', ...FAMILIES] as const).map((family) => (
                  <button
                    key={family}
                    type="button"
                    onClick={() => setSelectedFamily(family)}
                    className={`w-full text-left px-3 py-1.5 rounded text-xs transition-colors flex items-center justify-between cursor-pointer ${
                      selectedFamily === family
                        ? 'bg-[#F8F5EE] text-[#1A1513] border border-[#C5A059] font-semibold'
                        : 'text-[#524E48] hover:text-[#1A1513]'
                    }`}
                  >
                    <span>{family === 'ALL' ? 'All Families' : family}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Filter 2: Key Botanical Notes */}
            <div className="space-y-2.5 pt-4 border-t border-[#E6DCB8]">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#9A752C]">
                Signature Note
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedNote('ALL')}
                  className={`col-span-2 px-3 py-1.5 rounded text-xs transition-colors text-left cursor-pointer ${
                    selectedNote === 'ALL'
                      ? 'bg-[#F8F5EE] text-[#1A1513] border border-[#C5A059] font-semibold'
                      : 'text-[#524E48] hover:text-[#1A1513]'
                  }`}
                >
                  All Botanical Notes
                </button>
                {NOTES.map((note) => (
                  <button
                    key={note}
                    type="button"
                    onClick={() => setSelectedNote(note)}
                    className={`px-2.5 py-1.5 rounded text-xs transition-colors text-center cursor-pointer ${
                      selectedNote === note
                        ? 'bg-[#F8F5EE] text-[#1A1513] border border-[#C5A059] font-semibold'
                        : 'bg-[#FAF9F6] text-[#524E48] hover:text-[#1A1513] border border-transparent'
                    }`}
                  >
                    {note}
                  </button>
                ))}
              </div>
            </div>

            {/* Filter 3: Longevity */}
            <div className="space-y-2.5 pt-4 border-t border-[#E6DCB8]">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#9A752C]">
                Longevity Performance
              </p>
              <div className="space-y-1.5">
                {(['ALL', ...LONGEVITIES] as const).map((lon) => (
                  <button
                    key={lon}
                    type="button"
                    onClick={() => setSelectedLongevity(lon)}
                    className={`w-full text-left px-3 py-1.5 rounded text-xs transition-colors cursor-pointer ${
                      selectedLongevity === lon
                        ? 'bg-[#F8F5EE] text-[#1A1513] border border-[#C5A059] font-semibold'
                        : 'text-[#524E48] hover:text-[#1A1513]'
                    }`}
                  >
                    {lon === 'ALL' ? 'All Longevity Tiers' : lon}
                  </button>
                ))}
              </div>
            </div>

            {/* Filter 4: Gender Profile */}
            <div className="space-y-2.5 pt-4 border-t border-[#E6DCB8]">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#9A752C]">
                Wearer Profile
              </p>
              <div className="flex gap-1.5">
                {(['ALL', ...GENDERS] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setSelectedGender(g)}
                    className={`flex-1 py-1.5 px-2 rounded text-xs transition-colors cursor-pointer ${
                      selectedGender === g
                        ? 'bg-[#F8F5EE] text-[#1A1513] border border-[#C5A059] font-semibold'
                        : 'bg-[#FAF9F6] text-[#524E48] hover:text-[#1A1513]'
                    }`}
                  >
                    {g === 'ALL' ? 'All' : g}
                  </button>
                ))}
              </div>
            </div>

            {/* Filter 5: Price Range */}
            <div className="space-y-2.5 pt-4 border-t border-[#E6DCB8]">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#9A752C]">
                50ml Signature Price Range
              </p>
              <div className="space-y-1.5">
                {[
                  { id: 'ALL', label: 'All Price Tiers' },
                  { id: 'UNDER_6000', label: 'Under ₹6,000' },
                  { id: '6000_TO_8500', label: '₹6,000 – ₹8,500' },
                  { id: 'ABOVE_8500', label: 'Above ₹8,500 (Sovereign)' }
                ].map((tier) => (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => setPriceRange(tier.id as PriceRangeFilter)}
                    className={`w-full text-left px-3 py-1.5 rounded text-xs font-mono-tabular transition-colors cursor-pointer ${
                      priceRange === tier.id
                        ? 'bg-[#F8F5EE] text-[#1A1513] border border-[#C5A059] font-semibold'
                        : 'text-[#524E48] hover:text-[#1A1513]'
                    }`}
                  >
                    {tier.label}
                  </button>
                ))}
              </div>
            </div>
          </aside>

          {/* Product Grid */}
          <div className="lg:col-span-9">
            <div className="mb-4 flex items-center justify-between text-xs text-[#524E48]">
              <span>
                Showing{' '}
                <strong className="text-[#1A1513] font-mono-tabular">
                  {filteredAndSortedPerfumes.length}
                </strong>{' '}
                of <span className="font-mono-tabular">{perfumes.length}</span> Haute Creations
              </span>
              <span>Select 30ml, 50ml, or 100ml directly on any card</span>
            </div>

            {filteredAndSortedPerfumes.length === 0 ? (
              <div className="bg-white border border-[#E6DCB8] rounded-lg p-12 text-center luxury-shadow">
                <h2 className="font-serif-luxury text-2xl font-bold text-[#1A1513] mb-2">
                  No Creations Match Your Current Filter Combination
                </h2>
                <p className="text-sm text-[#524E48] max-w-md mx-auto mb-6">
                  Try clearing one of your note or price filters to explore our full vault of Arabian Extraits de Parfum.
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="px-6 py-2.5 bg-[#C5A059] text-white font-semibold text-xs uppercase tracking-wider rounded hover:bg-[#B38E46] transition-colors cursor-pointer"
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredAndSortedPerfumes.map((perfume) => (
                  <ProductCard key={perfume.id} perfume={perfume} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
