/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { StoreProvider } from './context/StoreContext';
import { Navbar } from './components/Navbar';
import { CartDrawer } from './components/CartDrawer';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { CatalogPage } from './pages/CatalogPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { AboutPage, FaqPage, ContactPage, PolicyPage } from './pages/StaticPages';
import { CustomerAuthPage, CustomerAccountPage } from './pages/CustomerAccountPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

const ScrollAndSeoManager: React.FC = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);

    const baseTitle = 'AL AZHAR PERFUMES | Luxury Extrait de Parfum, Oudh & Royal Attars';
    if (pathname === '/' || pathname === '') {
      document.title = baseTitle;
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
    } else if (pathname === '/account') {
      document.title = 'My Patron Account & Order Receipts | AL AZHAR PERFUMES';
    } else if (pathname === '/account/login') {
      document.title = 'Patron Sign In & Registration | AL AZHAR PERFUMES';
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

export default function App() {
  return (
    <StoreProvider>
      <Router>
        <ScrollAndSeoManager />
        <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#1A1513] overflow-x-hidden">
          <Navbar />
          <CartDrawer />
          <main className="flex-1 overflow-x-hidden">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/shop" element={<CatalogPage />} />
              <Route path="/collections" element={<CatalogPage />} />
              <Route path="/product/:slug" element={<ProductDetailPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/faq" element={<FaqPage />} />
              <Route path="/contact" element={<ContactPage />} />

              {/* Customer Account & Order History Routes */}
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
          </main>
          <Footer />
        </div>
      </Router>
    </StoreProvider>
  );
}
