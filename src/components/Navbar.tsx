import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Search, ShoppingBag, Menu, X, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { LuxuryImage } from './LuxuryImage';
import brandLogo from '../assets/images/file_00000000c25c72069f91852668cddd92.png';

export const Navbar: React.FC = () => {
  const {
    perfumes,
    storeSettings,
    totalItems,
    setIsCartOpen,
    isSearchOpen,
    setIsSearchOpen,
    formatINR
  } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [bannerVisible, setBannerVisible] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const location = useLocation();
  const navigate = useNavigate();

  const filteredSearch = searchQuery.trim()
    ? perfumes.filter(
        (p) =>
          p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.subtitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.family.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.keyNotes.some((n) => n.toLowerCase().includes(searchQuery.toLowerCase()))
      )
    : perfumes.slice(0, 4);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setIsSearchOpen(false);
      navigate(`/shop?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  // Purely customer-facing navigation links (Admin removed from main navbar)
  const navLinks = [
    { label: 'Collection', path: '/shop' },
    { label: 'Oudh Reserve', path: '/shop?family=Woody+Oudh' },
    { label: 'Royal Editions', path: '/shop?tier=Royal+Editions' },
    { label: 'Heritage', path: '/about' },
    { label: 'Concierge', path: '/contact' }
  ];

  return (
    <>
      <div className="sticky top-0 z-40 w-full">
        {/* Slim dismissible announcement bar (<= 36px height) */}
        {bannerVisible && (
          <div className="bg-[#F8F5EE] border-b border-[#E6DCB8] text-[#1A1513] h-9 px-4 flex items-center justify-between text-xs">
            <div className="w-5 hidden sm:block" />
            <p className="truncate text-center tracking-wide text-[#524E48]">
              Complimentary Insured Royal Express Delivery Above{' '}
              <span className="font-mono-tabular font-semibold text-[#1A1513]">
                {formatINR(storeSettings.free_shipping_threshold)}
              </span>{' '}
              · Privilege Code{' '}
              <span className="font-mono-tabular text-[#9A752C] font-semibold">WELCOME10</span> or{' '}
              <span className="font-mono-tabular text-[#9A752C] font-semibold">ROYAL200</span>
            </p>
            <button
              onClick={() => setBannerVisible(false)}
              aria-label="Dismiss announcement"
              className="text-[#524E48] hover:text-[#1A1513] p-1 transition-colors shrink-0 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* 3-Zone Top Bar Contract */}
        <header className="bg-white/95 backdrop-blur-md border-b border-[#E6DCB8] luxury-shadow">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-8 h-18 sm:h-22 flex items-center justify-between gap-8">
            {/* Zone 1: Brand Logo + Single-line Wordmark */}
            <div className="flex items-center gap-3 shrink-0">
              <button
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open menu"
                className="lg:hidden p-2 -ml-2 text-[#1A1513] hover:text-[#C5A059] transition-colors cursor-pointer"
              >
                <Menu className="w-5 h-5" />
              </button>
              <Link
                to="/"
                className="flex items-center gap-3.5 group shrink-0"
              >
                <div className="w-11 h-11 sm:w-13 sm:h-13 rounded-md overflow-hidden border border-[#C5A059] bg-[#0B0B0B] flex items-center justify-center shrink-0 shadow-xs group-hover:border-[#D4AF37] transition-colors">
                  <img
                    src={brandLogo}
                    alt={storeSettings.store_name}
                    className="w-full h-full object-contain p-0.5"
                  />
                </div>
                <span className="font-serif-luxury text-lg sm:text-2xl font-bold tracking-[0.14em] text-[#1A1513] whitespace-nowrap shrink-0">
                  {storeSettings.store_name}
                </span>
              </Link>
            </div>

            {/* Zone 2: 5 concise single-line customer navigation links */}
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

            {/* Zone 3: Primary Action Zone */}
            <div className="flex items-center gap-3 shrink-0">
              <button
                onClick={() => setIsSearchOpen(true)}
                aria-label="Search fragrances"
                className="p-2.5 text-[#1A1513] hover:text-[#C5A059] transition-colors cursor-pointer"
              >
                <Search className="w-5 h-5" />
              </button>

              <button
                onClick={() => setIsCartOpen(true)}
                className="flex items-center gap-2.5 px-4 py-2.5 bg-[#C5A059] hover:bg-[#B38E46] text-white rounded text-xs font-semibold tracking-wider uppercase transition-colors whitespace-nowrap shrink-0 cursor-pointer luxury-shadow"
              >
                <ShoppingBag className="w-4 h-4 text-white" />
                <span>Royal Bag</span>
                <span className="font-mono-tabular">({totalItems})</span>
              </button>
            </div>
          </div>
        </header>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#1A1513]/40 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-80 max-w-[85vw] bg-[#FAF9F6] border-r border-[#E6DCB8] h-full flex flex-col justify-between p-6 z-10 luxury-shadow-lg">
            <div>
              <div className="flex items-center justify-between pb-5 border-b border-[#E6DCB8]">
                <Link
                  to="/"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3"
                >
                  <div className="w-11 h-11 rounded-md overflow-hidden border border-[#C5A059] bg-[#0B0B0B] flex items-center justify-center shrink-0">
                    <img
                      src={brandLogo}
                      alt={storeSettings.store_name}
                      className="w-full h-full object-contain p-0.5"
                    />
                  </div>
                  <span className="font-serif-luxury text-base font-bold tracking-[0.12em] text-[#1A1513]">
                    {storeSettings.store_name}
                  </span>
                </Link>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close menu"
                  className="p-2 text-[#524E48] hover:text-[#1A1513]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="mt-6 flex flex-col space-y-1">
                {navLinks.map((link) => (
                  <Link
                    key={link.label}
                    to={link.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className="py-3 px-2 text-base font-medium text-[#1A1513] hover:text-[#C5A059] border-b border-[#E6DCB8]/60 flex items-center justify-between transition-colors"
                  >
                    <span>{link.label}</span>
                    <ArrowRight className="w-4 h-4 text-[#C5A059]" />
                  </Link>
                ))}
                <Link
                  to="/faq"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-3 px-2 text-base font-medium text-[#1A1513] hover:text-[#C5A059] border-b border-[#E6DCB8]/60 flex items-center justify-between transition-colors"
                >
                  <span>FAQ & Care Guide</span>
                  <ArrowRight className="w-4 h-4 text-[#C5A059]" />
                </Link>
              </nav>
            </div>

            <div className="pt-6 border-t border-[#E6DCB8] space-y-3">
              <p className="text-xs text-[#524E48]">
                Haute Arabian Parfumerie · Free Insured Express Delivery Above{' '}
                {formatINR(storeSettings.free_shipping_threshold)}
              </p>
              <Link
                to="/shop"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full py-3 px-4 bg-[#C5A059] text-white font-semibold text-xs tracking-wider uppercase text-center rounded block hover:bg-[#B38E46] transition-colors"
              >
                Explore Fragrances
              </Link>
            </div>
          </aside>
        </div>
      )}

      {/* Search Overlay Drawer */}
      {isSearchOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4">
          <div
            className="fixed inset-0 bg-[#1A1513]/45 backdrop-blur-xs"
            onClick={() => setIsSearchOpen(false)}
          />
          <div className="relative w-full max-w-2xl bg-white border border-[#E6DCB8] rounded-lg p-6 luxury-shadow-lg z-10">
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
                placeholder="Search by fragrance name, Oudh, Taif Rose, Amber, Saffron..."
                className="w-full bg-transparent text-[#1A1513] placeholder-[#524E48]/60 text-sm focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setIsSearchOpen(false)}
                className="p-1.5 text-[#524E48] hover:text-[#1A1513]"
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
                  No fragrances matched "{searchQuery}". Try searching for Oudh, Amber, Rose, or Sandalwood.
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
                        <LuxuryImage src={item.images[0]} alt={item.name} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-serif-luxury text-base font-semibold text-[#1A1513] truncate">
                          {item.name}
                        </p>
                        <p className="text-xs text-[#524E48] truncate">
                          {item.family} · {item.longevity}
                        </p>
                        <p className="text-xs font-mono-tabular font-semibold text-[#9A752C] mt-0.5">
                          From {formatINR(item.variants[0]?.price || 4490)}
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
};
