import React from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, Mail, MapPin, Phone, Instagram, Lock, User } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { BrandCrest } from './BrandCrest';

export const Footer: React.FC = () => {
  const { storeSettings, getFormattedWhatsAppNumber, currentCustomer } = useStore();

  const whatsappUrl = `https://wa.me/${getFormattedWhatsAppNumber()}?text=${encodeURIComponent(
    `Salam & Greetings ${storeSettings.store_name}, I would like assistance choosing a signature fragrance.`
  )}`;

  return (
    <footer className="bg-[#F8F5EE] border-t border-[#E6DCB8] text-[#524E48] relative">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Column 1: Official Brand Logo & Identity */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-3.5 group">
              <BrandCrest
                alt={storeSettings.store_name}
                className="w-14 h-14 shrink-0"
              />
              <div>
                <span className="font-serif-luxury text-xl font-bold tracking-[0.14em] text-[#1A1513] block">
                  {storeSettings.store_name}
                </span>
                <span className="text-[11px] uppercase tracking-widest text-[#9A752C] font-semibold">
                  Haute Parfumerie Orientale
                </span>
              </div>
            </Link>
            <p className="text-sm leading-relaxed text-[#524E48]">
              Crafting 83+ small-batch Extraits de Parfum, pure non-alcoholic Dehn Al Oudh reserves, and first-harvest Taif Damask rose distillations in 20ml, 50ml, and 100ml crystal flacons.
            </p>
            <div className="pt-1 flex flex-wrap items-center gap-4">
              <a
                href={storeSettings.instagram_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9A752C] hover:underline"
              >
                <Instagram className="w-4 h-4" />
                <span>@alazharperfumes.official</span>
              </a>
              <Link
                to={currentCustomer ? '/account' : '/account/login'}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1A1513] hover:text-[#9A752C]"
              >
                <User className="w-3.5 h-3.5 text-[#9A752C]" />
                <span>{currentCustomer ? 'My Patron Account' : 'Customer Sign In'}</span>
              </Link>
            </div>
          </div>

          {/* Column 2: Curated Collections */}
          <div>
            <h3 className="font-serif-luxury text-lg font-bold text-[#1A1513] mb-4">
              Fragrance Houses
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/shop?family=Woody+%26+Oudh" className="hover:text-[#9A752C] transition-colors">
                  Woody &amp; Oudh
                </Link>
              </li>
              <li>
                <Link to="/shop?family=Fresh+%26+Aquatic" className="hover:text-[#9A752C] transition-colors">
                  Fresh &amp; Aquatic
                </Link>
              </li>
              <li>
                <Link to="/shop?family=Amber+%26+Oriental" className="hover:text-[#9A752C] transition-colors">
                  Amber &amp; Oriental
                </Link>
              </li>
              <li>
                <Link to="/shop?family=Floral+%26+Musky" className="hover:text-[#9A752C] transition-colors">
                  Floral &amp; Musky
                </Link>
              </li>
              <li>
                <Link to="/shop?family=Sweet+%26+Gourmand" className="hover:text-[#9A752C] transition-colors">
                  Sweet &amp; Gourmand
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Legal & Compliance Policies */}
          <div>
            <h3 className="font-serif-luxury text-lg font-bold text-[#1A1513] mb-4">
              Legal &amp; Patron Policies
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/privacy-policy" className="hover:text-[#9A752C] transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms-and-conditions" className="hover:text-[#9A752C] transition-colors">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link to="/shipping-policy" className="hover:text-[#9A752C] transition-colors">
                  Shipping &amp; Delivery Policy
                </Link>
              </li>
              <li>
                <Link to="/refund-policy" className="hover:text-[#9A752C] transition-colors">
                  Refund &amp; Cancellation Policy
                </Link>
              </li>
              <li>
                <Link to="/faq" className="hover:text-[#9A752C] transition-colors">
                  Frequently Asked Questions
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#9A752C] transition-colors">
                  Heritage &amp; Art of Distillation
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Private Concierge */}
          <div className="space-y-3.5">
            <h3 className="font-serif-luxury text-lg font-bold text-[#1A1513] mb-4">
              Private Fragrance Concierge
            </h3>
            <div className="space-y-2 text-sm">
              <p className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#C5A059] shrink-0 mt-1" />
                <span>Royal Heritage Atelier · Pan-India Insured Express Dispatch</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#C5A059] shrink-0" />
                <span className="font-mono-tabular font-medium text-[#1A1513]">
                  +91 {storeSettings.whatsapp_number}
                </span>
              </p>
              <p className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#C5A059] shrink-0" />
                <span className="truncate">{storeSettings.contact_email}</span>
              </p>
            </div>

            <div className="pt-2">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-[#C5A059] hover:bg-[#B38E46] text-white text-xs font-semibold tracking-wider uppercase transition-colors luxury-shadow"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Order via WhatsApp</span>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Discrete Management Access */}
        <div className="mt-12 pt-8 border-t border-[#E6DCB8] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#524E48]">
          <p>© {new Date().getFullYear()} {storeSettings.store_name}. All Rights Reserved.</p>
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            <Link to="/privacy-policy" className="hover:text-[#9A752C]">
              Privacy
            </Link>
            <span>·</span>
            <Link to="/terms-and-conditions" className="hover:text-[#9A752C]">
              Terms
            </Link>
            <span>·</span>
            <Link to="/shipping-policy" className="hover:text-[#9A752C]">
              Shipping
            </Link>
            <span>·</span>
            <Link to="/refund-policy" className="hover:text-[#9A752C]">
              Refunds
            </Link>
            <span>·</span>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1 text-[#524E48]/75 hover:text-[#9A752C] transition-colors"
              title="Management Portal"
            >
              <Lock className="w-3 h-3" />
              <span>Management</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Subtle Floating Bottom-Right Management Icon */}
      <Link
        to="/admin"
        aria-label="Management Portal"
        title="Management Portal"
        className="fixed bottom-4 right-4 z-30 w-9 h-9 rounded-full bg-white/90 hover:bg-[#F8F5EE] border border-[#E6DCB8] hover:border-[#C5A059] text-[#524E48] hover:text-[#9A752C] flex items-center justify-center shadow-sm transition-all opacity-75 hover:opacity-100"
      >
        <Lock className="w-3.5 h-3.5" />
      </Link>
    </footer>
  );
};
