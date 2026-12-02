/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { StoreProvider } from './context/StoreContext';
import { Navbar } from './components/Navbar';
import { CartDrawer } from './components/CartDrawer';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';

const CatalogPage = lazy(() =>
  import('./pages/CatalogPage').then((m) => ({ default: m.CatalogPage }))
);
const ProductDetailPage = lazy(() =>
  import('./pages/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage }))
);
const CheckoutPage = lazy(() =>
  import('./pages/CheckoutPage').then((m) => ({ default: m.CheckoutPage }))
);
const AboutPage = lazy(() =>
  import('./pages/StaticPages').then((m) => ({ default: m.AboutPage }))
);
const FaqPage = lazy(() =>
  import('./pages/StaticPages').then((m) => ({ default: m.FaqPage }))
);
const ContactPage = lazy(() =>
  import('./pages/StaticPages').then((m) => ({ default: m.ContactPage }))
);
const PolicyPage = lazy(() =>
  import('./pages/StaticPages').then((m) => ({ default: m.PolicyPage }))
);
const CustomerAuthPage = lazy(() =>
  import('./pages/CustomerAccountPage').then((m) => ({ default: m.CustomerAuthPage }))
);
const CustomerAccountPage = lazy(() =>
  import('./pages/CustomerAccountPage').then((m) => ({ default: m.CustomerAccountPage }))
);
const ResetPasswordPage = lazy(() =>
  import('./pages/ResetPasswordPage').then((m) => ({ default: m.ResetPasswordPage }))
);
const AdminLoginPage = lazy(() =>
  import('./pages/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage }))
);
const AdminDashboardPage = lazy(() =>
  import('./pages/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);

const RouteLoadingFallback: React.FC = () => (
  <div className="min-h-[60vh] bg-[#FAF9F6] flex items-center justify-center px-6 py-16">
    <div className="w-full max-w-md space-y-4 text-center">
      <div className="mx-auto w-10 h-10 rounded-full border-2 border-[#E6DCB8] border-t-[#C5A059] animate-spin" />
      <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-[#9A752C]">
        AL AZHAR PERFUMES
      </p>
      <div className="h-2.5 w-48 mx-auto rounded-full bg-[#EFE8D5] animate-pulse" />
    </div>
  </div>
);

const ScrollAndSeoManager: React.FC = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);

    const baseTitle = 'AL AZHAR PERFUMES | Luxury Extrait de Parfum, Oudh & Royal Attars';
    if (pathname === '/' || pathname === '') {
      document.title = baseTitle;
    } else if (pathname.startsWith('/perfumes')) {
      document.title = 'Luxury Perfumes — Extrait de Parfum | AL AZHAR PERFUMES';
    } else if (pathname.startsWith('/attars')) {
      document.title = 'Pure Royal Attars — 100% Non-Alcoholic | AL AZHAR PERFUMES';
    } else if (pathname.startsWith('/shop') || pathname.startsWith('/collections')) {
      document.title = '83 Luxury Fragrances (20ml, 50ml, 100ml) | AL AZHAR PERFUMES';
    } else if (pathname.startsWith('/product/')) {
      const slugTitle = pathname
        .replace('/product/', '')
        .replace(/-/g, ' ')
        .replace(/\b\w/g, (l) => l.toUpperCase());
      document.title = `${slugTitle} — Extrait de Parfum | AL AZHAR PERFUMES`;
    } else if (pathname === '/checkout') {
      document.title = 'Royal Concierge Checkout | AL AZHAR PERFUMES';
    } else if (pathname === '/orders' || pathname === '/account' || pathname === '/track-order') {
      document.title = 'My Account & Order History | AL AZHAR PERFUMES';
    } else if (pathname === '/login' || pathname === '/account/login') {
      document.title = 'Customer Sign In & Registration | AL AZHAR PERFUMES';
    } else if (pathname === '/reset-password') {
      document.title = 'Reset Password | AL AZHAR PERFUMES';
    } else if (pathname === '/privacy-policy') {
      document.title = 'Privacy Policy | AL AZHAR PERFUMES';
    } else if (pathname === '/terms-and-conditions') {
      document.title = 'Terms & Conditions | AL AZHAR PERFUMES';
    } else if (pathname === '/shipping-policy') {
      document.title = 'Shipping & Delivery Policy | AL AZHAR PERFUMES';
    } else if (pathname === '/refund-policy') {
      document.title = 'Refund & Cancellation Policy | AL AZHAR PERFUMES';
    } else if (pathname === '/about') {
      document.title = 'Heritage & Art of Distillation | AL AZHAR PERFUMES';
    } else if (pathname === '/contact') {
      document.title = 'Fragrance Concierge & Salon | AL AZHAR PERFUMES';
    } else if (pathname === '/faq') {
      document.title = 'Frequently Asked Questions | AL AZHAR PERFUMES';
    } else if (pathname.startsWith('/admin')) {
      document.title = 'Executive Suite | AL AZHAR PERFUMES';
    } else {
      document.title = baseTitle;
    }
  }, [pathname]);

  return null;
};

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    const message =
      error instanceof Error ? error.message : 'An unexpected rendering error occurred.';
    return { hasError: true, errorMessage: message };
  }

  override componentDidCatch(error: unknown) {
    console.error('Storefront error boundary caught:', error);
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#FAF9F6] text-[#1A1513] px-6 py-12">
          <div className="max-w-md w-full bg-white border border-[#C5A059] rounded-lg p-8 text-center space-y-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#9A752C]">
              AL AZHAR PERFUMES
            </p>
            <h1 className="font-serif text-2xl font-bold text-[#1A1513]">
              We encountered a temporary issue
            </h1>
            <p className="text-sm text-[#524E48]">
              {this.state.errorMessage || 'Please refresh the page to continue browsing.'}
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-5 py-2.5 bg-[#C5A059] hover:bg-[#B38E46] text-white text-xs font-semibold uppercase tracking-wider rounded cursor-pointer"
              >
                Reload Page
              </button>
              <a
                href="/"
                className="px-5 py-2.5 bg-[#F8F5EE] border border-[#E6DCB8] text-[#1A1513] text-xs font-semibold uppercase tracking-wider rounded"
              >
                Return Home
              </a>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default function App() {
  return (
    <AppErrorBoundary>
      <StoreProvider>
        <Router>
          <ScrollAndSeoManager />
          <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#1A1513] overflow-x-hidden">
            <Navbar />
            <CartDrawer />
            <main className="flex-1 overflow-x-hidden">
              <Suspense fallback={<RouteLoadingFallback />}>
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/shop" element={<CatalogPage />} />
                  <Route path="/perfumes" element={<CatalogPage forcedMainCategory="Perfume" />} />
                  <Route path="/attars" element={<CatalogPage forcedMainCategory="Attar" />} />
                  <Route path="/collections" element={<CatalogPage />} />
                  <Route path="/product/:slug" element={<ProductDetailPage />} />
                  <Route path="/checkout" element={<CheckoutPage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/faq" element={<FaqPage />} />
                  <Route path="/contact" element={<ContactPage />} />

                  {/* Customer Authentication, Password Reset & Order History Routes */}
                  <Route path="/login" element={<CustomerAuthPage />} />
                  <Route path="/reset-password" element={<ResetPasswordPage />} />
                  <Route path="/orders" element={<CustomerAccountPage />} />
                  <Route path="/account" element={<CustomerAccountPage />} />
                  <Route path="/account/login" element={<CustomerAuthPage />} />
                  <Route path="/track-order" element={<CustomerAccountPage />} />

                  {/* 4 Legal & Razorpay Compliance Policy Routes */}
                  <Route path="/privacy-policy" element={<PolicyPage forcedPolicy="privacy" />} />
                  <Route path="/terms-and-conditions" element={<PolicyPage forcedPolicy="terms" />} />
                  <Route path="/shipping-policy" element={<PolicyPage forcedPolicy="shipping" />} />
                  <Route path="/refund-policy" element={<PolicyPage forcedPolicy="refund" />} />
                  <Route path="/policies/:policyType" element={<PolicyPage />} />

                  {/* Admin Portal Routes */}
                  <Route path="/admin/login" element={<AdminLoginPage />} />
                  <Route path="/admin" element={<AdminDashboardPage />} />
                  <Route path="/admin/*" element={<AdminDashboardPage />} />
                  <Route path="*" element={<HomePage />} />
                </Routes>
              </Suspense>
            </main>
            <Footer />
          </div>
        </Router>
      </StoreProvider>
    </AppErrorBoundary>
  );
}
