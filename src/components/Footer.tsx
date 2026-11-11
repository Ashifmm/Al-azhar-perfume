import React from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, Mail, MapPin, Phone, Instagram, Shield } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const Footer: React.FC = () => {
  const { storeSettings, getFormattedWhatsAppNumber } = useStore();

  const whatsappUrl = `https://wa.me/${getFormattedWhatsAppNumber()}?text=${encodeURIComponent(
    `Salam & Greetings ${storeSettings.store_name}, I would like assistance choosing a signature fragrance.`
  )}`;

  return (
    <footer className="bg-[#F8F5EE] border-t border-[#E6DCB8] text-[#524E48]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Column 1: Brand Identity */}
          <div className="space-y-4">
            <Link
              to="/"
              className="font-serif-luxury text-2xl font-bold tracking-[0.14em] text-[#1A1513] block"
            >
              {storeSettings.store_name}
            </Link>
            <p className="text-sm leading-relaxed text-[#524E48]">
              Haute French-Arabian Parfumerie dedicated to small-batch Extraits de Parfum, vintage Dehn Al Oudh reserves, and first-harvest Taif Damask rose distillations.
            </p>
            <div className="pt-1 flex items-center gap-3">
              <a
                href={storeSettings.instagram_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9A752C] hover:underline"
              >
                <Instagram className="w-4 h-4" />
                <span>@alazharperfumes.official</span>
              </a>
            </div>
          </div>

          {/* Column 2: Curated Collections */}
          <div>
            <h3 className="font-serif-luxury text-lg font-bold text-[#1A1513] mb-4">
              Fragrance Houses
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/shop?family=Woody+Oudh" className="hover:text-[#9A752C] transition-colors">
                  Woody Oudh & Agarwood
                </Link>
              </li>
              <li>
                <Link to="/shop?family=Oriental+Amber" className="hover:text-[#9A752C] transition-colors">
                  Oriental Amber & Resins
                </Link>
              </li>
              <li>
                <Link to="/shop?family=Floral" className="hover:text-[#9A752C] transition-colors">
                  Taif & Damascus Florals
                </Link>
              </li>
              <li>
                <Link to="/shop?family=Fresh+Musks" className="hover:text-[#9A752C] transition-colors">
                  Royal White Tahara Musks
                </Link>
              </li>
              <li>
                <Link to="/shop?tier=Royal+Editions" className="hover:text-[#9A752C] transition-colors">
                  Sovereign Royal Editions
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Maison & Policies */}
          <div>
            <h3 className="font-serif-luxury text-lg font-bold text-[#1A1513] mb-4">
              The Maison & Policies
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/about" className="hover:text-[#9A752C] transition-colors">
                  Heritage & Art of Distillation
                </Link>
              </li>
              <li>
                <Link to="/faq" className="hover:text-[#9A752C] transition-colors">
                  Frequently Asked Questions
                </Link>
              </li>
              <li>
                <Link to="/policies/shipping" className="hover:text-[#9A752C] transition-colors">
                  Shipping & Express Delivery Policy
                </Link>
              </li>
              <li>
                <Link to="/policies/returns" className="hover:text-[#9A752C] transition-colors">
                  Returns & Authenticity Guarantee
                </Link>
              </li>
              <li>
                <Link to="/admin" className="inline-flex items-center gap-1.5 text-[#9A752C] font-medium hover:underline">
                  <Shield className="w-3.5 h-3.5" />
                  <span>Executive Admin Portal</span>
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
                <span>Order on WhatsApp</span>
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-[#E6DCB8] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#524E48]">
          <p>© {new Date().getFullYear()} {storeSettings.store_name}. All Rights Reserved.</p>
          <div className="flex flex-wrap items-center gap-4">
            <span>Razorpay Verified</span>
            <span>·</span>
            <span>Free Shipping Above ₹{storeSettings.free_shipping_threshold}</span>
            <span>·</span>
            <span>Cash on Delivery Across India</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
