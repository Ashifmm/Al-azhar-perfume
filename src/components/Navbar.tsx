import React, { useState, useEffect, useMemo } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Search, ShoppingBag, Menu, X, ArrowRight, User } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { PerfumeBottleDisplay } from './PerfumeBottleDisplay';
import { BrandCrest } from './BrandCrest';

export const Navbar: React.FC = React.memo(() => {
  const {
    perfumes,
    storeSettings,
    totalItems,
    setIsCartOpen,
    isSearchOpen,
    setIsSearchOpen,
    formatINR,
    currentCustomer
  } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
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

  // Automatically close mobile menu whenever route or query changes
  useEffect(() => {
    setMobileMenuOpen(false);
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

  const filteredSearch = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return perfumes.slice(0, 4);
    return perfumes.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.family.toLowerCase().includes(q) ||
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

  const navLinks = [
    { label: 'Collection (83)', path: '/shop' },
    { label: 'Oudh Reserve', path: '/shop?family=Woody+%26+Oudh' },
    { label: 'Royal Editions', path: '/shop?tier=Royal+Editions' },
    { label: 'Heritage', path: '/about' },
    { label: 'Concierge', path: '/contact' }
  ];

  const customerTargetRoute = currentCustomer ? '/account' : '/account/login';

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
                  Haute Parfumerie Orientale
                </span>
              </div>
            </Link>
          </div>

          {/* Zone 2: Desktop Customer Navigation Links */}
          <nav className="hidden lg:flex items-center gap-8 text-sm font-medium text-[#524E48]">
            {navLinks.map((link) => {
              const isActive =
                location.pathname + location.search === link.path ||
                (link.path === '/shop' && location.pathname === '/shop' && !location.search);
              return (
                <Link
                  key={link.label}
                  to={link.path}
                  className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                    isActive
                      ? 'text-[#1A1513] border-[#C5A059] font-semibold'
                      : 'border-transparent hover:text-[#1A1513] hover:border-[#C5A059]/50'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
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
              aria-label={currentCustomer ? 'My Account' : 'Sign In'}
              title={currentCustomer ? `Account (${currentCustomer.fullName})` : 'Customer Sign In'}
              className="min-w-[42px] min-h-[42px] px-2 flex items-center justify-center gap-1.5 text-[#1A1513] hover:text-[#C5A059] transition-colors rounded"
            >
              <User className="w-5 h-5 text-[#9A752C]" />
              <span className="hidden xl:inline text-xs font-semibold text-[#1A1513]">
                {currentCustomer ? currentCustomer.fullName.split(' ')[0] : 'Sign In'}
              </span>
            </Link>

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
                      Haute Parfumerie Orientale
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
              <div className="mt-4">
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
                          ? `My Account (${currentCustomer.fullName.split(' ')[0]})`
                          : 'Patron Sign In / Register'}
                      </span>
                      <span className="text-[11px] text-[#524E48] block">
                        {currentCustomer
                          ? 'View Order History & Receipts'
                          : 'Track Orders & Download Receipts'}
                      </span>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#9A752C] shrink-0" />
                </Link>
              </div>

              {/* Primary Navigation Links */}
              <nav className="mt-4 flex flex-col divide-y divide-[#E6DCB8]/70">
                {navLinks.map((link) => (
                  <Link
                    key={link.label}
                    to={link.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className="py-3.5 px-2 text-base font-medium text-[#1A1513] hover:text-[#C5A059] flex items-center justify-between transition-colors min-h-[48px]"
                  >
                    <span>{link.label}</span>
                    <ArrowRight className="w-4 h-4 text-[#C5A059]" />
                  </Link>
                ))}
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
                Explore 83 Flacons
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
                placeholder="Search 83 perfumes by name, Oudh, Taif Rose, Amber, Saffron..."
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
                  No fragrances matched "{searchQuery}". Try searching for Oudh, Amber, Rose, or Musk.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-80 overflow-y-auto pr-1">
                  {filteredSearch.map((item) => (
                    <Link
                      key={item.id}
                      to={`/product/${item.slug}`}
                      onClick={() => setIsSearchOpen(false)}
                      className="flex items-center gap-3.5 p-2.5 rounded bg-[#F8F5EE] hover:bg-[#F3EFE4] border border-[#E6DCB8] transition-colors"
                    >
                      <div className="w-14 h-14 rounded overflow-hidden shrink-0 bg-white border border-[#E6DCB8]">
                        <PerfumeBottleDisplay perfumeName={item.name} sizeMl={50} compact />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-serif-luxury text-base font-semibold text-[#1A1513] truncate">
                          {item.name}
                        </p>
                        <p className="text-xs text-[#524E48] truncate">
                          {item.family} · {item.longevity}
                        </p>
                        <p className="text-xs font-mono-tabular font-semibold text-[#9A752C] mt-0.5">
                          From {formatINR(item.variants[0]?.price || 499)}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
});
