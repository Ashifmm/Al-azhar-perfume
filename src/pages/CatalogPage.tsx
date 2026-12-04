import React, { useState, useEffect, useMemo } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  SlidersHorizontal,
  RotateCcw,
  Search,
  Sparkles,
  Droplets,
  ChevronDown
} from 'lucide-react';
import {
  MainCategory,
  SubCategory,
  PERFUME_SUBCATEGORIES,
  ATTAR_SUBCATEGORIES,
  GenderCategory,
  CollectionTier
} from '../types/perfume';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';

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

const LONGEVITIES: ('10-14 Hours' | '12-16 Hours' | '14+ Hours' | '18+ Hours')[] = [
  '10-14 Hours',
  '12-16 Hours',
  '14+ Hours',
  '18+ Hours'
];

const GENDERS: GenderCategory[] = ['Unisex', 'Men', 'Women'];

type SortOption = 'CATALOG_ORDER' | 'BESTSELLING' | 'NAME_ASC' | 'RATING_DESC';

const ITEMS_PER_BATCH = 20;

interface CatalogPageProps {
  forcedMainCategory?: 'ALL' | MainCategory;
}

export const CatalogPage: React.FC<CatalogPageProps> = ({ forcedMainCategory }) => {
  const {
    perfumes,
    storeSettings,
    isLoadingData,
    cloudSyncError,
    refreshStoreData
  } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [selectedMainCategory, setSelectedMainCategory] = useState<'ALL' | MainCategory>(() => {
    const categoryParam = searchParams.get('category');
    const subCategoryParam = searchParams.get('subCategory') || searchParams.get('family');
    if (categoryParam === 'Perfume' || categoryParam === 'Attar') return categoryParam;
    if (forcedMainCategory) return forcedMainCategory;
    if (
      subCategoryParam &&
      ATTAR_SUBCATEGORIES.some((s) => s.toLowerCase() === subCategoryParam.toLowerCase())
    ) {
      return 'Attar';
    }
    return 'ALL';
  });
  const [selectedSubCategory, setSelectedSubCategory] = useState<'ALL' | SubCategory>(() => {
    const subCategoryParam = searchParams.get('subCategory') || searchParams.get('family');
    if (!subCategoryParam) return 'ALL';
    const allKnownSubs = [...PERFUME_SUBCATEGORIES, ...ATTAR_SUBCATEGORIES];
    const matchedSub = allKnownSubs.find(
      (s) =>
        s.toLowerCase() === subCategoryParam.toLowerCase() ||
        s.toLowerCase().includes(subCategoryParam.toLowerCase().split(' ')[0])
    );
    return matchedSub || subCategoryParam;
  });
  const [selectedNote, setSelectedNote] = useState<string>(
    () => searchParams.get('note') || 'ALL'
  );
  const [selectedLongevity, setSelectedLongevity] = useState<string>('ALL');
  const [selectedGender, setSelectedGender] = useState<GenderCategory | 'ALL'>('ALL');
  const [selectedTier, setSelectedTier] = useState<CollectionTier | 'ALL'>(() => {
    const tierParam = searchParams.get('tier') as CollectionTier | null;
    return tierParam && ['Bestsellers', 'Royal Editions', 'New Arrivals'].includes(tierParam)
      ? tierParam
      : 'ALL';
  });
  const [sortBy, setSortBy] = useState<SortOption>('CATALOG_ORDER');
  const [searchQuery, setSearchQuery] = useState<string>(() => searchParams.get('q') || '');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState<number>(ITEMS_PER_BATCH);

  useEffect(() => {
    const categoryParam = searchParams.get('category');
    const subCategoryParam = searchParams.get('subCategory') || searchParams.get('family');
    const tierParam = searchParams.get('tier') as CollectionTier | null;
    const noteParam = searchParams.get('note');
    const queryParam = searchParams.get('q');

    if (categoryParam === 'Perfume' || categoryParam === 'Attar') {
      setSelectedMainCategory(categoryParam);
    } else if (forcedMainCategory) {
      setSelectedMainCategory(forcedMainCategory);
    } else if (subCategoryParam) {
      // Infer mainCategory if user clicked a specific Attar sub-category
      const isAttarSub = ATTAR_SUBCATEGORIES.some(
        (s) => s.toLowerCase() === subCategoryParam.toLowerCase()
      );
      if (isAttarSub) {
        setSelectedMainCategory('Attar');
      } else {
        setSelectedMainCategory('ALL');
      }
    } else {
      setSelectedMainCategory('ALL');
    }

    if (subCategoryParam) {
      const allKnownSubs = [
        ...PERFUME_SUBCATEGORIES,
        ...ATTAR_SUBCATEGORIES,
        ...Array.from(new Set(perfumes.map((p) => p.subCategory || p.family)))
      ];
      const matchedSub = allKnownSubs.find(
        (s) =>
          s.toLowerCase() === subCategoryParam.toLowerCase() ||
          s.toLowerCase().includes(subCategoryParam.toLowerCase().split(' ')[0])
      );
      setSelectedSubCategory(matchedSub || subCategoryParam);
    } else {
      setSelectedSubCategory('ALL');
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
  }, [searchParams, perfumes, forcedMainCategory]);

  // Reset visible count whenever filters change so user sees top results cleanly
  useEffect(() => {
    setVisibleCount(ITEMS_PER_BATCH);
  }, [
    selectedMainCategory,
    selectedSubCategory,
    selectedNote,
    selectedLongevity,
    selectedGender,
    selectedTier,
    searchQuery,
    sortBy
  ]);

  const handleMainCategorySwitch = (nextCat: 'ALL' | MainCategory) => {
    setSelectedMainCategory(nextCat);
    setSelectedSubCategory('ALL');

    if (location.pathname === '/perfumes' || location.pathname === '/attars') {
      const qSuffix = searchQuery.trim() ? `?q=${encodeURIComponent(searchQuery.trim())}` : '';
      const targetPath =
        nextCat === 'Perfume'
          ? `/perfumes${qSuffix}`
          : nextCat === 'Attar'
          ? `/attars${qSuffix}`
          : `/collections${qSuffix}`;
      navigate(targetPath);
      return;
    }

    const nextParams: Record<string, string> = {};
    if (nextCat !== 'ALL') {
      nextParams.category = nextCat;
    }
    if (searchQuery.trim()) {
      nextParams.q = searchQuery.trim();
    }
    setSearchParams(nextParams);
  };

  const handleSubCategorySelect = (sub: 'ALL' | SubCategory) => {
    setSelectedSubCategory(sub);
    if (sub === 'Royal Reserves') {
      setSelectedTier('Royal Editions');
    } else if (selectedTier === 'Royal Editions' && selectedSubCategory === 'Royal Reserves') {
      setSelectedTier('ALL');
    }
  };

  const handleResetFilters = () => {
    setSelectedMainCategory('ALL');
    setSelectedSubCategory('ALL');
    setSelectedNote('ALL');
    setSelectedLongevity('ALL');
    setSelectedGender('ALL');
    setSelectedTier('ALL');
    setSortBy('CATALOG_ORDER');
    setSearchQuery('');
    setSearchParams({});
  };

  // Main category counts
  const mainCategoryCounts = useMemo(() => {
    const perfumeItems = perfumes.filter((p) => (p.mainCategory || 'Perfume') === 'Perfume');
    const attarItems = perfumes.filter((p) => p.mainCategory === 'Attar');
    return {
      ALL: perfumes.length,
      Perfume: perfumeItems.length,
      Attar: attarItems.length
    };
  }, [perfumes]);

  // Dynamic Sub-Category list based on selectedMainCategory
  const availableSubCategories = useMemo(() => {
    const customPerfumeSubs = perfumes
      .filter((p) => (p.mainCategory || 'Perfume') === 'Perfume')
      .map((p) => p.subCategory || p.family)
      .filter((s) => s && !PERFUME_SUBCATEGORIES.includes(s as any));

    const customAttarSubs = perfumes
      .filter((p) => p.mainCategory === 'Attar')
      .map((p) => p.subCategory || p.family)
      .filter((s) => s && !ATTAR_SUBCATEGORIES.includes(s as any));

    if (selectedMainCategory === 'Perfume') {
      return Array.from(new Set([...PERFUME_SUBCATEGORIES, ...customPerfumeSubs]));
    }
    if (selectedMainCategory === 'Attar') {
      return Array.from(new Set([...ATTAR_SUBCATEGORIES, ...customAttarSubs]));
    }
    return Array.from(
      new Set([
        ...PERFUME_SUBCATEGORIES,
        ...ATTAR_SUBCATEGORIES,
        ...customPerfumeSubs,
        ...customAttarSubs
      ])
    );
  }, [selectedMainCategory, perfumes]);

  const subCategoryCounts = useMemo(() => {
    const basePool =
      selectedMainCategory === 'ALL'
        ? perfumes
        : perfumes.filter((p) => (p.mainCategory || 'Perfume') === selectedMainCategory);

    const counts: Record<string, number> = { ALL: basePool.length };
    for (const sub of availableSubCategories) {
      if (sub === 'Royal Reserves') {
        counts[sub] = basePool.filter(
          (p) =>
            (p.subCategory || p.family) === 'Royal Reserves' ||
            p.collectionTier === 'Royal Editions'
        ).length;
      } else {
        counts[sub] = basePool.filter((p) => (p.subCategory || p.family) === sub).length;
      }
    }
    return counts;
  }, [perfumes, selectedMainCategory, availableSubCategories]);

  const filteredAndSortedPerfumes = useMemo(() => {
    return perfumes
      .filter((perfume) => {
        const prodMain = perfume.mainCategory || 'Perfume';
        const prodSub = perfume.subCategory || perfume.family;

        if (selectedMainCategory !== 'ALL' && prodMain !== selectedMainCategory) {
          return false;
        }

        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchesName = perfume.name.toLowerCase().includes(q);
          const matchesSubTitle = perfume.subtitle.toLowerCase().includes(q);
          const matchesCat = prodMain.toLowerCase().includes(q);
          const matchesSubCat = prodSub.toLowerCase().includes(q);
          const matchesNote = perfume.keyNotes.some((n) => n.toLowerCase().includes(q));
          if (!matchesName && !matchesSubTitle && !matchesCat && !matchesSubCat && !matchesNote) {
            return false;
          }
        }

        if (selectedSubCategory !== 'ALL') {
          if (selectedSubCategory === 'Royal Reserves') {
            if (prodSub !== 'Royal Reserves' && perfume.collectionTier !== 'Royal Editions') {
              return false;
            }
          } else if (prodSub !== selectedSubCategory) {
            return false;
          }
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
    selectedMainCategory,
    selectedSubCategory,
    searchQuery,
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
    selectedMainCategory !== 'ALL',
    selectedSubCategory !== 'ALL',
    selectedTier !== 'ALL',
    selectedNote !== 'ALL',
    selectedLongevity !== 'ALL',
    selectedGender !== 'ALL',
    searchQuery.trim() !== ''
  ].filter(Boolean).length;

  return (
    <div className="bg-[#FAF9F6] min-h-screen text-[#1A1513] py-8 lg:py-12">
      <div className="max-w-7xl mx-auto px-4">
        {/* Catalog Header */}
        <div className="pb-6 border-b border-[#E6DCB8] flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#9A752C] tracking-widest uppercase">
              <span>{storeSettings.store_name}</span>
              <span aria-hidden="true">·</span>
              <span>
                {selectedMainCategory === 'Attar'
                  ? '100% Non-Alcoholic Roll-On Attars (3ml · 6ml · 12ml)'
                  : selectedMainCategory === 'Perfume'
                  ? 'Extrait de Parfum Flacons (20ml · 50ml · 100ml)'
                  : 'Haute Parfumerie & Pure Royal Attars'}
              </span>
            </div>
            <h1 className="font-serif-luxury text-3xl sm:text-5xl font-bold text-[#1A1513] mt-1">
              {selectedSubCategory !== 'ALL'
                ? `${selectedSubCategory} (${filteredAndSortedPerfumes.length})`
                : selectedMainCategory === 'Perfume'
                ? `Haute Parfumerie — Perfumes (${mainCategoryCounts.Perfume})`
                : selectedMainCategory === 'Attar'
                ? `Pure Royal Attars (${mainCategoryCounts.Attar})`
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
                placeholder="Instant search Perfumes, Attars, or notes..."
                className="w-full bg-white border border-[#C5A059]/75 rounded pl-9 pr-3 py-2 text-xs text-[#1A1513] placeholder-[#524E48]/65 focus:outline-none focus:border-[#C5A059] shadow-2xs"
              />
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort fragrances"
              className="bg-white border border-[#E6DCB8] rounded px-3.5 py-2 text-xs text-[#1A1513] focus:outline-none focus:border-[#C5A059] cursor-pointer"
            >
              <option value="CATALOG_ORDER">Sort: Official Catalog Order</option>
              <option value="BESTSELLING">Sort: Iconic Bestsellers First</option>
              <option value="RATING_DESC">Sort: Highest Collector Rating</option>
              <option value="NAME_ASC">Sort: Alphabetical (A–Z)</option>
            </select>

            <button
              type="button"
              onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
              className="xl:hidden px-3.5 py-2 bg-[#F8F5EE] border border-[#C5A059] rounded text-xs font-semibold text-[#9A752C] flex items-center gap-2 cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filters ({activeFilterCount})</span>
            </button>
          </div>
        </div>

        {/* STEP 1: Main Category Switcher Tabs (All | Perfumes | Attars) */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-1.5 p-1.5 bg-white border border-[#C5A059] rounded-xl luxury-shadow overflow-x-auto max-w-full">
            <button
              type="button"
              onClick={() => handleMainCategorySwitch('ALL')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                selectedMainCategory === 'ALL'
                  ? 'gold-foil-btn text-white shadow-2xs'
                  : 'text-[#524E48] hover:text-[#1A1513] hover:bg-[#FAF9F6]'
              }`}
            >
              All Creations ({mainCategoryCounts.ALL})
            </button>

            <button
              type="button"
              onClick={() => handleMainCategorySwitch('Perfume')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer ${
                selectedMainCategory === 'Perfume'
                  ? 'gold-foil-btn text-white shadow-2xs'
                  : 'text-[#524E48] hover:text-[#1A1513] hover:bg-[#FAF9F6]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Perfumes ({mainCategoryCounts.Perfume})</span>
            </button>

            <button
              type="button"
              onClick={() => handleMainCategorySwitch('Attar')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer ${
                selectedMainCategory === 'Attar'
                  ? 'gold-foil-btn text-white shadow-2xs'
                  : 'text-[#524E48] hover:text-[#1A1513] hover:bg-[#FAF9F6]'
              }`}
            >
              <Droplets className="w-3.5 h-3.5" />
              <span>Attars ({mainCategoryCounts.Attar})</span>
            </button>
          </div>

          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="text-xs font-semibold text-[#9A752C] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Clear Active Filters ({activeFilterCount})</span>
            </button>
          )}
        </div>

        {/* STEP 2: Dynamic Sub-Category Filter Pills Bar (Updates dynamically for All / Perfumes / Attars) */}
        <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-2">
          <button
            type="button"
            onClick={() => handleSubCategorySelect('ALL')}
            className={`px-4 py-2 rounded-full text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer border ${
              selectedSubCategory === 'ALL'
                ? 'bg-[#1A1513] text-[#F3E5AB] border-[#C5A059]'
                : 'bg-white text-[#524E48] hover:text-[#1A1513] border-[#E6DCB8] hover:border-[#C5A059]'
            }`}
          >
            {selectedMainCategory === 'Perfume'
              ? `All Perfume Sub-Categories (${subCategoryCounts.ALL || 0})`
              : selectedMainCategory === 'Attar'
              ? `All Attar Sub-Categories (${subCategoryCounts.ALL || 0})`
              : `All Sub-Categories (${subCategoryCounts.ALL || 0})`}
          </button>

          {availableSubCategories.map((sub) => {
            const active = selectedSubCategory === sub;
            return (
              <button
                key={sub}
                type="button"
                onClick={() => handleSubCategorySelect(sub)}
                className={`px-4 py-2 rounded-full text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer border ${
                  active
                    ? 'bg-[#1A1513] text-[#F3E5AB] border-[#C5A059]'
                    : 'bg-white text-[#524E48] hover:text-[#1A1513] border-[#E6DCB8] hover:border-[#C5A059]'
                }`}
              >
                {sub} ({subCategoryCounts[sub] || 0})
              </button>
            );
          })}
        </div>

        {/* Main Layout: Sidebar + Product Grid */}
        <div className="mt-6 grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Filter Sidebar */}
          <aside
            className={`xl:col-span-3 bg-white border border-[#E6DCB8] rounded-lg p-5 space-y-6 luxury-shadow ${
              mobileFiltersOpen ? 'block' : 'hidden xl:block'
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

            {/* Sidebar Filter 1: Main Category */}
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#9A752C]">
                Main Category
              </p>
              <div className="space-y-1.5">
                {(
                  [
                    { id: 'ALL', label: 'All (Perfumes & Attars)', count: mainCategoryCounts.ALL },
                    { id: 'Perfume', label: 'Perfumes (Spray / Extrait)', count: mainCategoryCounts.Perfume },
                    { id: 'Attar', label: 'Attars (Non-Alcoholic Roll-On)', count: mainCategoryCounts.Attar }
                  ] as const
                ).map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleMainCategorySwitch(cat.id)}
                    className={`w-full text-left px-3 py-2 rounded text-xs transition-colors flex items-center justify-between cursor-pointer ${
                      selectedMainCategory === cat.id
                        ? 'bg-[#F8F5EE] text-[#1A1513] border border-[#C5A059] font-semibold'
                        : 'text-[#524E48] hover:text-[#1A1513]'
                    }`}
                  >
                    <span>{cat.label}</span>
                    <span className="font-mono-tabular text-[11px] text-[#9A752C]">
                      {cat.count}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Sidebar Filter 2: Sub-Category (Dynamically updates based on Main Category) */}
            <div className="space-y-2 pt-4 border-t border-[#E6DCB8]">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#9A752C]">
                {selectedMainCategory === 'Attar'
                  ? 'Attar Sub-Category'
                  : selectedMainCategory === 'Perfume'
                  ? 'Perfume Sub-Category'
                  : 'Sub-Category / Family'}
              </p>
              <div className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
                <button
                  type="button"
                  onClick={() => handleSubCategorySelect('ALL')}
                  className={`w-full text-left px-3 py-1.5 rounded text-xs transition-colors flex items-center justify-between cursor-pointer ${
                    selectedSubCategory === 'ALL'
                      ? 'bg-[#F8F5EE] text-[#1A1513] border border-[#C5A059] font-semibold'
                      : 'text-[#524E48] hover:text-[#1A1513]'
                  }`}
                >
                  <span>All Sub-Categories</span>
                  <span className="font-mono-tabular text-[11px] text-[#9A752C]">
                    {subCategoryCounts.ALL || 0}
                  </span>
                </button>

                {availableSubCategories.map((sub) => (
                  <button
                    key={sub}
                    type="button"
                    onClick={() => handleSubCategorySelect(sub)}
                    className={`w-full text-left px-3 py-1.5 rounded text-xs transition-colors flex items-center justify-between cursor-pointer ${
                      selectedSubCategory === sub
                        ? 'bg-[#F8F5EE] text-[#1A1513] border border-[#C5A059] font-semibold'
                        : 'text-[#524E48] hover:text-[#1A1513]'
                    }`}
                  >
                    <span className="truncate pr-2">{sub}</span>
                    <span className="font-mono-tabular text-[11px] text-[#9A752C] shrink-0">
                      {subCategoryCounts[sub] || 0}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Sidebar Filter 3: Collection Tier */}
            <div className="space-y-2 pt-4 border-t border-[#E6DCB8]">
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

            {/* Sidebar Filter 4: Key Botanical Notes */}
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

            {/* Sidebar Filter 5: Gender Profile */}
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

            {/* Sidebar Filter 6: Longevity */}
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

            {/* Luxury Formats Info Card */}
            <div className="p-3.5 rounded bg-[#F8F5EE] border border-[#C5A059]/60 space-y-1.5 text-xs">
              <p className="font-semibold text-[#1A1513] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#9A752C]" />
                <span>Perfumes &amp; Royal Attars</span>
              </p>
              <div className="text-[11px] text-[#524E48] space-y-1 font-mono-tabular">
                <div className="flex justify-between">
                  <span>Perfume Flacons:</span>
                  <strong className="text-[#1A1513]">20ml · 50ml · 100ml</strong>
                </div>
                <div className="flex justify-between">
                  <span>Pure Attar Tolas:</span>
                  <strong className="text-[#9A752C]">3ml · 6ml · 12ml</strong>
                </div>
              </div>
            </div>
          </aside>

          {/* Product Grid */}
          <div className="xl:col-span-9">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[#524E48]">
              <span>
                Showing{' '}
                <strong className="text-[#1A1513] font-mono-tabular">
                  {displayedPerfumes.length}
                </strong>{' '}
                of{' '}
                <strong className="text-[#1A1513] font-mono-tabular">
                  {filteredAndSortedPerfumes.length}
                </strong>{' '}
                matching creations (Total Vault: {perfumes.length})
              </span>
              <span>Click any bottle/tola size on a card to preview bottle &amp; price</span>
            </div>

            {isLoadingData && perfumes.length === 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-4 gap-4 md:gap-5">
                {Array.from({ length: 8 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="bg-white border border-[#E6DCB8] rounded-xl overflow-hidden p-3 sm:p-4 space-y-3 luxury-shadow"
                  >
                    <div className="aspect-square w-full rounded-lg bg-[#F5EFE2] animate-pulse" />
                    <div className="space-y-2">
                      <div className="h-3 w-20 rounded bg-[#E6DCB8]/80 animate-pulse" />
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
            ) : cloudSyncError && perfumes.length === 0 ? (
              <div className="bg-white border border-[#E6DCB8] rounded-lg p-12 text-center luxury-shadow">
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#9A752C] mb-2">
                  AL AZHAR PERFUMES
                </p>
                <h2 className="font-serif-luxury text-2xl font-bold text-[#1A1513] mb-2">
                  Unable to Load Fragrance Vault
                </h2>
                <p className="text-sm text-[#524E48] max-w-md mx-auto mb-6">
                  {cloudSyncError}
                </p>
                <button
                  type="button"
                  onClick={() => refreshStoreData()}
                  className="px-6 py-2.5 bg-[#C5A059] text-white font-semibold text-xs uppercase tracking-wider rounded hover:bg-[#B38E46] transition-colors cursor-pointer"
                >
                  Retry Loading Catalog
                </button>
              </div>
            ) : filteredAndSortedPerfumes.length === 0 ? (
              <div className="bg-white border border-[#E6DCB8] rounded-lg p-12 text-center luxury-shadow">
                <h2 className="font-serif-luxury text-2xl font-bold text-[#1A1513] mb-2">
                  No Creations Match Your Current Filter Combination
                </h2>
                <p className="text-sm text-[#524E48] max-w-md mx-auto mb-6">
                  Try clearing one of your filters or switching between All, Perfumes, and Attars to explore our full vault.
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
                <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-4 gap-4 md:gap-5">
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
                        Load More Creations ({filteredAndSortedPerfumes.length - visibleCount}{' '}
                        remaining)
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
