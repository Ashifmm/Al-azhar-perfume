import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, RotateCcw, Search, Sparkles, ChevronDown } from 'lucide-react';
import {
  FragranceFamily,
  GenderCategory,
  CollectionTier
} from '../types/perfume';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';

const FAMILIES: FragranceFamily[] = [
  'Woody & Oudh',
  'Fresh & Aquatic',
  'Amber & Oriental',
  'Floral & Musky',
  'Sweet & Gourmand'
];

const NOTES: string[] = [
  'Oudh',
  'Rose',
  'Amber',
  'Saffron',
  'Vanilla',
  'Musk',
  'Bergamot',
  'Sandalwood'
];

const LONGEVITIES: ('10-14 Hours' | '12-16 Hours')[] = [
  '10-14 Hours',
  '12-16 Hours'
];

const GENDERS: GenderCategory[] = ['Unisex', 'Men', 'Women'];

type SortOption = 'CATALOG_ORDER' | 'BESTSELLING' | 'NAME_ASC' | 'RATING_DESC';

const ITEMS_PER_BATCH = 18;

export const CatalogPage: React.FC = () => {
  const { perfumes, storeSettings } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const [selectedFamily, setSelectedFamily] = useState<FragranceFamily | 'ALL'>('ALL');
  const [selectedNote, setSelectedNote] = useState<string>('ALL');
  const [selectedLongevity, setSelectedLongevity] = useState<string>('ALL');
  const [selectedGender, setSelectedGender] = useState<GenderCategory | 'ALL'>('ALL');
  const [selectedTier, setSelectedTier] = useState<CollectionTier | 'ALL'>('ALL');
  const [sortBy, setSortBy] = useState<SortOption>('CATALOG_ORDER');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState<number>(ITEMS_PER_BATCH);

  useEffect(() => {
    const familyParam = searchParams.get('family');
    const tierParam = searchParams.get('tier') as CollectionTier | null;
    const noteParam = searchParams.get('note');
    const queryParam = searchParams.get('q');

    if (familyParam) {
      const matchedFam = FAMILIES.find(
        (f) =>
          f.toLowerCase() === familyParam.toLowerCase() ||
          f.toLowerCase().includes(familyParam.toLowerCase().split(' ')[0])
      );
      setSelectedFamily(matchedFam || 'ALL');
    } else {
      setSelectedFamily('ALL');
    }

    if (tierParam && ['Bestsellers', 'Royal Editions', 'New Arrivals'].includes(tierParam)) {
      setSelectedTier(tierParam);
    } else {
      setSelectedTier('ALL');
    }

    if (noteParam) {
      setSelectedNote(noteParam);
    } else {
      setSelectedNote('ALL');
    }

    if (queryParam) {
      setSearchQuery(queryParam);
    }
  }, [searchParams]);

  // Reset visible count whenever filters change so user sees top results cleanly
  useEffect(() => {
    setVisibleCount(ITEMS_PER_BATCH);
  }, [selectedFamily, selectedNote, selectedLongevity, selectedGender, selectedTier, searchQuery, sortBy]);

  const handleResetFilters = () => {
    setSelectedFamily('ALL');
    setSelectedNote('ALL');
    setSelectedLongevity('ALL');
    setSelectedGender('ALL');
    setSelectedTier('ALL');
    setSortBy('CATALOG_ORDER');
    setSearchQuery('');
    setSearchParams({});
  };

  const familyCounts = useMemo(() => {
    const counts: Record<string, number> = { ALL: perfumes.length };
    for (const fam of FAMILIES) {
      counts[fam] = perfumes.filter((p) => p.family === fam).length;
    }
    return counts;
  }, [perfumes]);

  const filteredAndSortedPerfumes = useMemo(() => {
    return perfumes
      .filter((perfume) => {
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchesName = perfume.name.toLowerCase().includes(q);
          const matchesSub = perfume.subtitle.toLowerCase().includes(q);
          const matchesFam = perfume.family.toLowerCase().includes(q);
          const matchesNote = perfume.keyNotes.some((n) => n.toLowerCase().includes(q));
          if (!matchesName && !matchesSub && !matchesFam && !matchesNote) return false;
        }

        if (selectedFamily !== 'ALL' && perfume.family !== selectedFamily) {
          return false;
        }

        if (selectedTier !== 'ALL' && perfume.collectionTier !== selectedTier) {
          return false;
        }

        if (selectedNote !== 'ALL') {
          const noteLower = selectedNote.toLowerCase();
          const hasNote =
            perfume.keyNotes.some((n) => n.toLowerCase().includes(noteLower)) ||
            perfume.subtitle.toLowerCase().includes(noteLower) ||
            perfume.name.toLowerCase().includes(noteLower);
          if (!hasNote) return false;
        }

        if (selectedLongevity !== 'ALL' && perfume.longevity !== selectedLongevity) {
          return false;
        }

        if (selectedGender !== 'ALL' && perfume.gender !== selectedGender) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'BESTSELLING') {
          if (a.isBestseller !== b.isBestseller) return a.isBestseller ? -1 : 1;
          return b.reviewCount - a.reviewCount;
        }
        if (sortBy === 'NAME_ASC') return a.name.localeCompare(b.name);
        if (sortBy === 'RATING_DESC') return b.rating - a.rating;
        return 0;
      });
  }, [
    perfumes,
    searchQuery,
    selectedFamily,
    selectedTier,
    selectedNote,
    selectedLongevity,
    selectedGender,
    sortBy
  ]);

  const displayedPerfumes = useMemo(
    () => filteredAndSortedPerfumes.slice(0, visibleCount),
    [filteredAndSortedPerfumes, visibleCount]
  );

  const activeFilterCount = [
    selectedFamily !== 'ALL',
    selectedTier !== 'ALL',
    selectedNote !== 'ALL',
    selectedLongevity !== 'ALL',
    selectedGender !== 'ALL',
    searchQuery.trim() !== ''
  ].filter(Boolean).length;

  return (
    <div className="bg-[#FAF9F6] min-h-screen text-[#1A1513] py-8 lg:py-12">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
        {/* Catalog Header */}
        <div className="pb-6 border-b border-[#E6DCB8] flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#9A752C] tracking-widest uppercase">
              <span>{storeSettings.store_name}</span>
              <span aria-hidden="true">·</span>
              <span>20ml (₹499) · 50ml (₹999) · 100ml (₹1,699)</span>
            </div>
            <h1 className="font-serif-luxury text-3xl sm:text-5xl font-bold text-[#1A1513] mt-1">
              {selectedFamily !== 'ALL'
                ? `${selectedFamily} Collection`
                : selectedTier !== 'ALL'
                ? `${selectedTier} Vault`
                : `The Complete Fragrance Vault (${perfumes.length})`}
            </h1>
          </div>

          {/* Instant Search & Sort Controls */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 sm:flex-initial min-w-[230px]">
              <Search className="w-4 h-4 text-[#9A752C] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Instant search 83 perfumes or notes..."
                className="w-full bg-white border border-[#C5A059]/75 rounded pl-9 pr-3 py-2 text-xs text-[#1A1513] placeholder-[#524E48]/65 focus:outline-none focus:border-[#C5A059] shadow-2xs"
              />
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort fragrances"
              className="bg-white border border-[#E6DCB8] rounded px-3.5 py-2 text-xs text-[#1A1513] focus:outline-none focus:border-[#C5A059] cursor-pointer"
            >
              <option value="CATALOG_ORDER">Sort: Official Catalog (1–83)</option>
              <option value="BESTSELLING">Sort: Iconic Bestsellers First</option>
              <option value="RATING_DESC">Sort: Highest Collector Rating</option>
              <option value="NAME_ASC">Sort: Alphabetical (A–Z)</option>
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

        {/* Fast Category Filter Pills Bar (All 83 + 5 Fragrance Families) */}
        <div className="mt-5 flex items-center gap-2 overflow-x-auto pb-2">
          <button
            type="button"
            onClick={() => setSelectedFamily('ALL')}
            className={`px-4 py-2 rounded-full text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer border ${
              selectedFamily === 'ALL'
                ? 'gold-foil-btn text-white border-[#C5A059]'
                : 'bg-white text-[#524E48] hover:text-[#1A1513] border-[#E6DCB8] hover:border-[#C5A059]'
            }`}
          >
            All ({familyCounts.ALL || 83})
          </button>
          {FAMILIES.map((family) => {
            const active = selectedFamily === family;
            return (
              <button
                key={family}
                type="button"
                onClick={() => setSelectedFamily(family)}
                className={`px-4 py-2 rounded-full text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer border ${
                  active
                    ? 'gold-foil-btn text-white border-[#C5A059]'
                    : 'bg-white text-[#524E48] hover:text-[#1A1513] border-[#E6DCB8] hover:border-[#C5A059]'
                }`}
              >
                {family} ({familyCounts[family] || 0})
              </button>
            );
          })}
        </div>

        {/* Main Layout: Sidebar + Product Grid */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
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

            {/* Filter 1: Collection Tier */}
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#9A752C]">
                Collection Tier
              </p>
              <div className="space-y-1.5">
                {(['ALL', 'Bestsellers', 'Royal Editions', 'New Arrivals'] as const).map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => setSelectedTier(tier)}
                    className={`w-full text-left px-3 py-1.5 rounded text-xs transition-colors flex items-center justify-between cursor-pointer ${
                      selectedTier === tier
                        ? 'bg-[#F8F5EE] text-[#1A1513] border border-[#C5A059] font-semibold'
                        : 'text-[#524E48] hover:text-[#1A1513]'
                    }`}
                  >
                    <span>{tier === 'ALL' ? 'All Editions' : tier}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Filter 2: Fragrance Family */}
            <div className="space-y-2 pt-4 border-t border-[#E6DCB8]">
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
                    <span className="font-mono-tabular text-[11px] text-[#9A752C]">
                      {family === 'ALL' ? perfumes.length : familyCounts[family] || 0}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Filter 3: Key Botanical Notes */}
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

            {/* Filter 5: Longevity */}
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

            {/* Standardized Flacon Pricing Info Card */}
            <div className="p-3.5 rounded bg-[#F8F5EE] border border-[#C5A059]/60 space-y-1.5 text-xs">
              <p className="font-semibold text-[#1A1513] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#9A752C]" />
                <span>Standardized Luxury Pricing</span>
              </p>
              <div className="text-[11px] text-[#524E48] space-y-1 font-mono-tabular">
                <div className="flex justify-between">
                  <span>20ml Travel Flacon:</span>
                  <strong className="text-[#1A1513]">₹499 <s className="text-[#524E48]/70 font-normal">₹699</s></strong>
                </div>
                <div className="flex justify-between">
                  <span>50ml Signature Flacon:</span>
                  <strong className="text-[#9A752C]">₹999 <s className="text-[#524E48]/70 font-normal">₹1,399</s></strong>
                </div>
                <div className="flex justify-between">
                  <span>100ml Royal Reserve:</span>
                  <strong className="text-[#1A1513]">₹1,699 <s className="text-[#524E48]/70 font-normal">₹2,299</s></strong>
                </div>
              </div>
            </div>
          </aside>

          {/* Product Grid */}
          <div className="lg:col-span-9">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[#524E48]">
              <span>
                Showing{' '}
                <strong className="text-[#1A1513] font-mono-tabular">
                  {displayedPerfumes.length}
                </strong>{' '}
                of <strong className="text-[#1A1513] font-mono-tabular">{filteredAndSortedPerfumes.length}</strong> matching creations (Total Vault: {perfumes.length})
              </span>
              <span>Click 20ml, 50ml, or 100ml on any card to preview bottle &amp; price</span>
            </div>

            {filteredAndSortedPerfumes.length === 0 ? (
              <div className="bg-white border border-[#E6DCB8] rounded-lg p-12 text-center luxury-shadow">
                <h2 className="font-serif-luxury text-2xl font-bold text-[#1A1513] mb-2">
                  No Creations Match Your Current Filter Combination
                </h2>
                <p className="text-sm text-[#524E48] max-w-md mx-auto mb-6">
                  Try clearing one of your filters or search terms to explore our full vault of 83 Arabian Extraits de Parfum.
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
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {displayedPerfumes.map((perfume) => (
                    <ProductCard key={perfume.id} perfume={perfume} />
                  ))}
                </div>

                {/* Smooth Load More / Show All Pagination */}
                {visibleCount < filteredAndSortedPerfumes.length && (
                  <div className="mt-10 pt-6 border-t border-[#E6DCB8] flex flex-col sm:flex-row items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => setVisibleCount((prev) => prev + ITEMS_PER_BATCH)}
                      className="px-7 py-3.5 rounded-full gold-foil-btn text-white text-xs font-semibold uppercase tracking-wider flex items-center gap-2 cursor-pointer"
                    >
                      <span>
                        Load More Flacons ({filteredAndSortedPerfumes.length - visibleCount} remaining)
                      </span>
                      <ChevronDown className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setVisibleCount(filteredAndSortedPerfumes.length)}
                      className="px-6 py-3.5 rounded-full bg-white hover:bg-[#F8F5EE] border border-[#C5A059] text-[#1A1513] text-xs font-semibold uppercase tracking-wider cursor-pointer transition-colors"
                    >
                      Show All ({filteredAndSortedPerfumes.length})
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
