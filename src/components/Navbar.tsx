import React, { useState, useEffect, useMemo } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Search,
  ShoppingBag,
  Menu,
  X,
  ArrowRight,
  User,
  ChevronDown,
  Sparkles,
  Droplets,
  LogOut
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  PERFUME_SUBCATEGORIES,
  ATTAR_SUBCATEGORIES
} from '../types/perfume';
import { getCustomUploadedImages } from '../data/storeDefaults';
import { PerfumeBottleDisplay } from './PerfumeBottleDisplay';
import { BrandCrest } from './BrandCrest';

export const Navbar: React.FC = React.memo(() => {
  const {
    perfumes,
    storeSettings,
    isLoadingData,
    totalItems,
    setIsCartOpen,
    isSearchOpen,
    setIsSearchOpen,
    formatINR,
    currentCustomer,
    logoutCustomer
  } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobilePerfumesExpanded, setMobilePerfumesExpanded] = useState(true);
  const [mobileAttarsExpanded, setMobileAttarsExpanded] = useState(false);
  const [desktopDropdown, setDesktopDropdown] = useState<'Perfume' | 'Attar' | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [failedSearchImgUrls, setFailedSearchImgUrls] = useState<Record<string, boolean>>({});
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      const scrolled = window.scrollY > 12;
      setIsScrolled((prev) => (prev !== scrolled ? scrolled : prev));
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Automatically close mobile menu and desktop dropdown whenever route or query changes
  useEffect(() => {
    setMobileMenuOpen(false);
    setDesktopDropdown(null);
  }, [location.pathname, location.search]);

  // Prevent background body scroll when mobile navigation drawer is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  const perfumeCount = useMemo(
    () => perfumes.filter((p) => (p.mainCategory || 'Perfume') === 'Perfume').length,
    [perfumes]
  );

  const attarCount = useMemo(
    () => perfumes.filter((p) => p.mainCategory === 'Attar').length,
    [perfumes]
  );

  const filteredSearch = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return perfumes.slice(0, 4);
    return perfumes.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        (p.subCategory || p.family).toLowerCase().includes(q) ||
        (p.mainCategory || 'Perfume').toLowerCase().includes(q) ||
        p.keyNotes.some((n) => n.toLowerCase().includes(q))
    );
  }, [perfumes, searchQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setIsSearchOpen(false);
      navigate(`/shop?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const customerTargetRoute = currentCustomer ? '/orders' : '/login';

  const handleNavLogout = async () => {
    setMobileMenuOpen(false);
    await logoutCustomer();
    navigate('/');
  };

  return (
    <>
      {/* Floating Navbar with Smooth Frosted Backdrop Blur on Scroll */}
      <header
        className={`sticky top-0 z-40 w-full transition-all duration-300 border-b ${
          isScrolled
            ? 'backdrop-blur-md bg-white/85 border-[#C5A059]/45 luxury-shadow'
            : 'backdrop-blur-sm bg-white/95 border-[#E6DCB8]'
        }`}
      >
        <div className="max-w-[1280px] mx-auto px-3 sm:px-8 h-16 sm:h-20 flex items-center justify-between gap-2 sm:gap-6">
          {/* Zone 1: Hamburger Trigger + Brand Crest + Royal Wordmark */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
              className="lg:hidden min-w-[44px] min-h-[44px] -ml-1 flex items-center justify-center text-[#1A1513] hover:text-[#C5A059] active:scale-95 transition-all cursor-pointer rounded"
            >
              <Menu className="w-6 h-6" />
            </button>
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 sm:gap-3 group min-w-0"
            >
              <BrandCrest
                alt={storeSettings.store_name}
                priority
                className="w-10 h-10 sm:w-13 sm:h-13 shrink-0 group-hover:scale-105 transition-transform duration-300"
              />
              <div className="flex flex-col min-w-0">
                <span className="font-serif-luxury text-sm sm:text-xl font-bold tracking-[0.12em] sm:tracking-[0.14em] text-[#1A1513] truncate leading-none">
                  {storeSettings.store_name}
                </span>
                <span className="text-[9px] sm:text-[10px] uppercase tracking-[0.2em] text-[#9A752C] font-medium mt-0.5 hidden sm:block">
                  Haute Parfumerie &amp; Royal Attars
                </span>
              </div>
            </Link>
          </div>

          {/* Zone 2: Desktop Customer Navigation Links (Perfumes Dropdown + Attars Dropdown + Links) */}
          <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#524E48]">
            {/* 1. PERFUMES WITH SUB-CATEGORY DROPDOWN */}
            <div
              className="relative py-2"
              onMouseEnter={() => setDesktopDropdown('Perfume')}
              onMouseLeave={() => setDesktopDropdown(null)}
            >
              <Link
                to="/shop?category=Perfume"
                className={`inline-flex items-center gap-1 whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  location.pathname === '/shop' &&
                  location.search.includes('category=Perfume')
                    ? 'text-[#1A1513] border-[#C5A059] font-semibold'
                    : 'border-transparent hover:text-[#1A1513] hover:border-[#C5A059]/50'
                }`}
              >
                <span>Perfumes ({perfumeCount})</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-[#9A752C] transition-transform duration-200 ${
                    desktopDropdown === 'Perfume' ? 'rotate-180' : ''
                  }`}
                />
              </Link>

              {desktopDropdown === 'Perfume' && (
                <div className="absolute left-0 top-full pt-1 w-64 z-50">
                  <div className="bg-white border border-[#C5A059] rounded-lg p-2.5 luxury-shadow-lg space-y-1">
                    <Link
                      to="/shop?category=Perfume"
                      onClick={() => setDesktopDropdown(null)}
                      className="flex items-center justify-between px-3 py-2 rounded bg-[#F8F5EE] hover:bg-[#EFE9DA] text-xs font-bold text-[#1A1513] border border-[#E6DCB8] transition-colors"
                    >
                      <span className="flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-[#9A752C]" />
                        <span>All Perfumes ({perfumeCount})</span>
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#9A752C]" />
                    </Link>

                    <div className="pt-1 pb-0.5 px-2 text-[10px] font-semibold uppercase tracking-widest text-[#9A752C]">
                      Perfume Sub-Categories
                    </div>

                    {PERFUME_SUBCATEGORIES.map((sub) => (
                      <Link
                        key={sub}
                        to={
                          sub === 'Royal Reserves'
                            ? '/shop?category=Perfume&tier=Royal+Editions'
                            : `/shop?category=Perfume&subCategory=${encodeURIComponent(sub)}`
                        }
                        onClick={() => setDesktopDropdown(null)}
                        className="flex items-center justify-between px-3 py-2 rounded hover:bg-[#FAF9F6] text-xs text-[#1A1513] hover:text-[#9A752C] transition-colors"
                      >
                        <span>{sub}</span>
                        <ArrowRight className="w-3 h-3 text-[#C5A059]" />
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* 2. ATTARS WITH SUB-CATEGORY DROPDOWN */}
            <div
              className="relative py-2"
              onMouseEnter={() => setDesktopDropdown('Attar')}
              onMouseLeave={() => setDesktopDropdown(null)}
            >
              <Link
                to="/shop?category=Attar"
                className={`inline-flex items-center gap-1 whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  location.pathname === '/shop' &&
                  location.search.includes('category=Attar')
                    ? 'text-[#1A1513] border-[#C5A059] font-semibold'
                    : 'border-transparent hover:text-[#1A1513] hover:border-[#C5A059]/50'
                }`}
              >
                <span>Attars ({attarCount})</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-[#9A752C] transition-transform duration-200 ${
                    desktopDropdown === 'Attar' ? 'rotate-180' : ''
                  }`}
                />
              </Link>

              {desktopDropdown === 'Attar' && (
                <div className="absolute left-0 top-full pt-1 w-64 z-50">
                  <div className="bg-white border border-[#C5A059] rounded-lg p-2.5 luxury-shadow-lg space-y-1">
                    <Link
                      to="/shop?category=Attar"
                      onClick={() => setDesktopDropdown(null)}
                      className="flex items-center justify-between px-3 py-2 rounded bg-[#F8F5EE] hover:bg-[#EFE9DA] text-xs font-bold text-[#1A1513] border border-[#E6DCB8] transition-colors"
                    >
                      <span className="flex items-center gap-1.5">
                        <Droplets className="w-3.5 h-3.5 text-[#9A752C]" />
                        <span>All Royal Attars ({attarCount})</span>
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#9A752C]" />
                    </Link>

                    <div className="pt-1 pb-0.5 px-2 text-[10px] font-semibold uppercase tracking-widest text-[#9A752C]">
                      Attar Sub-Categories
                    </div>

                    {ATTAR_SUBCATEGORIES.map((sub) => (
                      <Link
                        key={sub}
                        to={`/shop?category=Attar&subCategory=${encodeURIComponent(sub)}`}
                        onClick={() => setDesktopDropdown(null)}
                        className="flex items-center justify-between px-3 py-2 rounded hover:bg-[#FAF9F6] text-xs text-[#1A1513] hover:text-[#9A752C] transition-colors"
                      >
                        <span>{sub}</span>
                        <ArrowRight className="w-3 h-3 text-[#C5A059]" />
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* 3. COMPLETE VAULT */}
            <Link
              to="/shop"
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                location.pathname === '/shop' && !location.search
                  ? 'text-[#1A1513] border-[#C5A059] font-semibold'
                  : 'border-transparent hover:text-[#1A1513] hover:border-[#C5A059]/50'
              }`}
            >
              All Collection ({perfumes.length})
            </Link>

            {/* 4. HERITAGE */}
            <Link
              to="/about"
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                location.pathname === '/about'
                  ? 'text-[#1A1513] border-[#C5A059] font-semibold'
                  : 'border-transparent hover:text-[#1A1513] hover:border-[#C5A059]/50'
              }`}
            >
              Heritage
            </Link>

            {/* 5. CONCIERGE */}
            <Link
              to="/contact"
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                location.pathname === '/contact'
                  ? 'text-[#1A1513] border-[#C5A059] font-semibold'
                  : 'border-transparent hover:text-[#1A1513] hover:border-[#C5A059]/50'
              }`}
            >
              Concierge
            </Link>
          </nav>

          {/* Zone 3: Search, Customer Profile & Royal Bag Trigger */}
          <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              aria-label="Search fragrances"
              className="min-w-[42px] min-h-[42px] flex items-center justify-center text-[#1A1513] hover:text-[#C5A059] transition-colors cursor-pointer rounded"
            >
              <Search className="w-5 h-5" />
            </button>

            <Link
              to={customerTargetRoute}
              aria-label={currentCustomer ? 'My Orders' : 'Sign In'}
              title={currentCustomer ? `My Account / Orders (${currentCustomer.fullName})` : 'Customer Sign In'}
              className="min-w-[42px] min-h-[42px] px-2 flex items-center justify-center gap-1.5 text-[#1A1513] hover:text-[#C5A059] transition-colors rounded"
            >
              <User className="w-5 h-5 text-[#9A752C]" />
              <span className="hidden lg:inline text-xs font-semibold text-[#1A1513] whitespace-nowrap">
                {currentCustomer ? 'My Orders' : 'Sign In'}
              </span>
            </Link>

            {currentCustomer && (
              <button
                type="button"
                onClick={handleNavLogout}
                aria-label="Logout"
                title="Sign Out"
                className="hidden sm:flex min-h-[42px] px-2.5 items-center justify-center gap-1 text-xs font-semibold text-[#524E48] hover:text-red-700 transition-colors rounded cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden xl:inline">Logout</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 min-h-[42px] gold-foil-btn text-white rounded text-xs font-semibold tracking-wider uppercase transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4 text-white shrink-0" />
              <span className="hidden sm:inline">Royal Bag</span>
              <span className="font-mono-tabular">({totalItems})</span>
            </button>
          </div>
        </div>
      </header>

      {/* High Z-Index Mobile Navigation Drawer (z-[9999]) */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-[9999] lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation Menu"
        >
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-[#1A1513]/55 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
          />

          {/* Slide-In Drawer Panel */}
          <aside className="relative w-80 max-w-[86vw] bg-[#FAF9F6] border-r border-[#C5A059] h-full flex flex-col justify-between p-5 sm:p-6 z-10 luxury-shadow-lg overflow-y-auto animate-drawer-slide">
            <div>
              {/* Drawer Header */}
              <div className="flex items-center justify-between pb-4 border-b border-[#E6DCB8]">
                <Link
                  to="/"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2.5"
                >
                  <BrandCrest
                    alt={storeSettings.store_name}
                    className="w-10 h-10 shrink-0"
                  />
                  <div>
                    <span className="font-serif-luxury text-base font-bold tracking-[0.12em] text-[#1A1513] block leading-tight">
                      {storeSettings.store_name}
                    </span>
                    <span className="text-[9px] uppercase tracking-[0.2em] text-[#9A752C] block">
                      Haute Parfumerie &amp; Royal Attars
                    </span>
                  </div>
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="min-w-[44px] min-h-[44px] -mr-2 flex items-center justify-center text-[#1A1513] hover:text-[#C5A059] cursor-pointer rounded"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {/* Customer Account / Sign In Card inside Mobile Drawer */}
              <div className="mt-4 space-y-2">
                <Link
                  to={customerTargetRoute}
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full p-3.5 rounded-lg bg-[#F8F5EE] hover:bg-[#EFE9DA] border border-[#C5A059] flex items-center justify-between transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-white border border-[#C5A059] flex items-center justify-center text-[#9A752C] shrink-0">
                      <User className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-[#1A1513] block">
                        {currentCustomer
                          ? `My Orders (${currentCustomer.fullName.split(' ')[0]})`
                          : 'Sign In / Create Account'}
                      </span>
                      <span className="text-[11px] text-[#524E48] block">
                        {currentCustomer
                          ? 'View Order History & Saved Address'
                          : 'Track Orders & Save Shipping Details'}
                      </span>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#9A752C] shrink-0" />
                </Link>
                {currentCustomer && (
                  <button
                    type="button"
                    onClick={handleNavLogout}
                    className="w-full py-2.5 px-3 rounded border border-[#E6DCB8] bg-white hover:bg-red-50 text-red-700 text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Logout</span>
                  </button>
                )}
              </div>

              {/* Primary Navigation Links with Expandable Perfumes & Attars Sub-Categories */}
              <nav className="mt-4 flex flex-col divide-y divide-[#E6DCB8]/70">
                {/* 1. PERFUMES EXPANDABLE SECTION */}
                <div className="py-2">
                  <div className="flex items-center justify-between">
                    <Link
                      to="/shop?category=Perfume"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex-1 py-2 px-2 text-base font-bold text-[#1A1513] hover:text-[#C5A059] flex items-center gap-2"
                    >
                      <Sparkles className="w-4 h-4 text-[#9A752C]" />
                      <span>Perfumes ({perfumeCount})</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => setMobilePerfumesExpanded((v) => !v)}
                      aria-label="Toggle Perfume Sub-Categories"
                      className="p-2 text-[#9A752C] hover:text-[#1A1513] cursor-pointer"
                    >
                      <ChevronDown
                        className={`w-4 h-4 transition-transform ${
                          mobilePerfumesExpanded ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                  </div>

                  {mobilePerfumesExpanded && (
                    <div className="mt-1 ml-4 pl-3 border-l-2 border-[#C5A059]/60 space-y-1">
                      {PERFUME_SUBCATEGORIES.map((sub) => (
                        <Link
                          key={sub}
                          to={
                            sub === 'Royal Reserves'
                              ? '/shop?category=Perfume&tier=Royal+Editions'
                              : `/shop?category=Perfume&subCategory=${encodeURIComponent(sub)}`
                          }
                          onClick={() => setMobileMenuOpen(false)}
                          className="py-2 px-2 text-xs font-medium text-[#524E48] hover:text-[#1A1513] flex items-center justify-between rounded hover:bg-[#F8F5EE]"
                        >
                          <span>{sub}</span>
                          <ArrowRight className="w-3.5 h-3.5 text-[#C5A059]" />
                        </Link>
                      ))}
                    </div>
                  )}
                </div>

                {/* 2. ATTARS EXPANDABLE SECTION */}
                <div className="py-2">
                  <div className="flex items-center justify-between">
                    <Link
                      to="/shop?category=Attar"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex-1 py-2 px-2 text-base font-bold text-[#1A1513] hover:text-[#C5A059] flex items-center gap-2"
                    >
                      <Droplets className="w-4 h-4 text-[#9A752C]" />
                      <span>Pure Royal Attars ({attarCount})</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => setMobileAttarsExpanded((v) => !v)}
                      aria-label="Toggle Attar Sub-Categories"
                      className="p-2 text-[#9A752C] hover:text-[#1A1513] cursor-pointer"
                    >
                      <ChevronDown
                        className={`w-4 h-4 transition-transform ${
                          mobileAttarsExpanded ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                  </div>

                  {mobileAttarsExpanded && (
                    <div className="mt-1 ml-4 pl-3 border-l-2 border-[#C5A059]/60 space-y-1">
                      {ATTAR_SUBCATEGORIES.map((sub) => (
                        <Link
                          key={sub}
                          to={`/shop?category=Attar&subCategory=${encodeURIComponent(sub)}`}
                          onClick={() => setMobileMenuOpen(false)}
                          className="py-2 px-2 text-xs font-medium text-[#524E48] hover:text-[#1A1513] flex items-center justify-between rounded hover:bg-[#F8F5EE]"
                        >
                          <span>{sub}</span>
                          <ArrowRight className="w-3.5 h-3.5 text-[#C5A059]" />
                        </Link>
                      ))}
                    </div>
                  )}
                </div>

                {/* 3. STANDARD PAGES */}
                <Link
                  to="/shop"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-3.5 px-2 text-base font-medium text-[#1A1513] hover:text-[#C5A059] flex items-center justify-between transition-colors min-h-[48px]"
                >
                  <span>Complete Vault ({perfumes.length})</span>
                  <ArrowRight className="w-4 h-4 text-[#C5A059]" />
                </Link>
                <Link
                  to="/about"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-3.5 px-2 text-base font-medium text-[#1A1513] hover:text-[#C5A059] flex items-center justify-between transition-colors min-h-[48px]"
                >
                  <span>Heritage</span>
                  <ArrowRight className="w-4 h-4 text-[#C5A059]" />
                </Link>
                <Link
                  to="/contact"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-3.5 px-2 text-base font-medium text-[#1A1513] hover:text-[#C5A059] flex items-center justify-between transition-colors min-h-[48px]"
                >
                  <span>Concierge</span>
                  <ArrowRight className="w-4 h-4 text-[#C5A059]" />
                </Link>
                <Link
                  to="/faq"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-3.5 px-2 text-base font-medium text-[#1A1513] hover:text-[#C5A059] flex items-center justify-between transition-colors min-h-[48px]"
                >
                  <span>FAQ &amp; Care Guide</span>
                  <ArrowRight className="w-4 h-4 text-[#C5A059]" />
                </Link>
              </nav>

              {/* Legal & Policy Quick Links in Mobile Drawer */}
              <div className="mt-5 pt-4 border-t border-[#E6DCB8] grid grid-cols-2 gap-2 text-xs text-[#524E48]">
                <Link
                  to="/shipping-policy"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-1.5 hover:text-[#9A752C]"
                >
                  Shipping Policy
                </Link>
                <Link
                  to="/refund-policy"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-1.5 hover:text-[#9A752C]"
                >
                  Refund Policy
                </Link>
                <Link
                  to="/privacy-policy"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-1.5 hover:text-[#9A752C]"
                >
                  Privacy Policy
                </Link>
                <Link
                  to="/terms-and-conditions"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-1.5 hover:text-[#9A752C]"
                >
                  Terms &amp; Conditions
                </Link>
              </div>
            </div>

            <div className="pt-5 mt-4 border-t border-[#E6DCB8] space-y-3">
              <p className="text-xs text-[#524E48]">
                Complimentary Express Delivery Above{' '}
                {formatINR(storeSettings.free_shipping_threshold)}
              </p>
              <Link
                to="/shop"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full py-3.5 px-4 gold-foil-btn text-white font-semibold text-xs tracking-wider uppercase text-center rounded block transition-all min-h-[44px]"
              >
                Explore All {perfumes.length} Creations
              </Link>
            </div>
          </aside>
        </div>
      )}

      {/* Search Overlay Drawer */}
      {isSearchOpen && (
        <div className="fixed inset-0 z-[9990] flex items-start justify-center pt-16 sm:pt-24 px-4">
          <div
            className="fixed inset-0 bg-[#1A1513]/45 backdrop-blur-xs"
            onClick={() => setIsSearchOpen(false)}
          />
          <div className="relative w-full max-w-2xl bg-white border border-[#E6DCB8] rounded-lg p-5 sm:p-6 luxury-shadow-lg z-10">
            <form
              onSubmit={handleSearchSubmit}
              className="flex items-center gap-3 pb-4 border-b border-[#E6DCB8]"
            >
              <Search className="w-5 h-5 text-[#C5A059] shrink-0" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Perfumes & Royal Attars by name, Oudh, Ruh Khus, Taif Rose..."
                className="w-full bg-transparent text-[#1A1513] placeholder-[#524E48]/60 text-sm focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setIsSearchOpen(false)}
                className="p-2 text-[#524E48] hover:text-[#1A1513] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </form>

            <div className="mt-5">
              <div className="flex items-center justify-between text-xs text-[#524E48] mb-3">
                <span>
                  {searchQuery.trim()
                    ? `Matching Creations (${filteredSearch.length})`
                    : 'Signature Creations'}
                </span>
                <Link
                  to="/shop"
                  onClick={() => setIsSearchOpen(false)}
                  className="text-[#9A752C] font-semibold hover:underline"
                >
                  View Full Catalog
                </Link>
              </div>

              {filteredSearch.length === 0 ? (
                <p className="text-sm text-[#524E48] py-6 text-center">
                  No creations matched "{searchQuery}". Try searching for Oudh, Attar, Amber, Rose, or Musk.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-80 overflow-y-auto pr-1">
                  {filteredSearch.map((item) => {
                    const customImgs = getCustomUploadedImages(item);
                    const primaryImg = customImgs[0];
                    const showImg = Boolean(primaryImg) && !failedSearchImgUrls[primaryImg];
                    return (
                    <Link
                      key={item.id}
                      to={`/product/${item.slug}`}
                      onClick={() => setIsSearchOpen(false)}
                      className="flex items-center gap-3.5 p-2.5 rounded bg-[#F8F5EE] hover:bg-[#F3EFE4] border border-[#E6DCB8] transition-colors"
                    >
                      <div className="w-14 h-14 rounded overflow-hidden shrink-0 bg-white border border-[#E6DCB8]">
                        {showImg ? (
                          <img
                            key={primaryImg}
                            src={primaryImg}
                            alt={item.name}
                            width={56}
                            height={56}
                            loading="eager"
                            decoding="sync"
                            onError={() =>
                              setFailedSearchImgUrls((prev) => ({
                                ...prev,
                                [primaryImg]: true
                              }))
                            }
                            className="w-full h-full object-cover"
                          />
                        ) : isLoadingData && !primaryImg ? (
                          <div className="w-full h-full bg-[#EFE8D5] animate-pulse" />
                        ) : (
                          <PerfumeBottleDisplay
                            perfumeName={item.name}
                            sizeMl={item.variants[0]?.size || 50}
                            mainCategory={item.mainCategory}
                            subCategory={item.subCategory || item.family}
                            productId={item.id}
                            keyNotes={item.keyNotes}
                            compact
                          />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-serif-luxury text-base font-semibold text-[#1A1513] truncate">
                          {item.name}
                        </p>
                        <p className="text-xs text-[#524E48] truncate">
                          {item.mainCategory} · {item.subCategory || item.family}
                        </p>
                        <p className="text-xs font-mono-tabular font-semibold text-[#9A752C] mt-0.5">
                          From {formatINR(item.variants[0]?.price || 499)}
                        </p>
                      </div>
                    </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
});
