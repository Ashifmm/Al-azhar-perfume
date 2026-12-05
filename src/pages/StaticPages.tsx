import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ChevronDown,
  MessageCircle,
  Mail,
  Phone,
  Clock,
  CheckCircle2,
  ArrowRight,
  Instagram
} from 'lucide-react';
import { FAQ_ITEMS, HERITAGE_IMAGE } from '../data/storeDefaults';
import { useStore } from '../context/StoreContext';
import { LuxuryImage } from '../components/LuxuryImage';

export const AboutPage: React.FC = () => {
  const { storeSettings } = useStore();

  return (
    <div className="bg-[#FAF9F6] min-h-screen text-[#1A1513] py-12 lg:py-20">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 space-y-16">
        {/* Header */}
        <div className="max-w-3xl space-y-4">
          <p className="text-xs font-semibold text-[#9A752C] tracking-widest uppercase">
            Haute Parfumerie Royale · Grasse · Muscat · India
          </p>
          <h1 className="font-serif-luxury text-4xl sm:text-5xl font-bold text-[#1A1513] text-balance">
            Preserving the Sacred Alchemy of Arabian Haute Parfumerie
          </h1>
          <p className="text-base text-[#524E48] leading-relaxed">
            {storeSettings.store_name} serves private collectors, royal households, and connoisseurs of rare Dehn Al Oudh and high-concentration Extraits de Parfum.
          </p>
        </div>

        {/* Heritage Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-7 rounded-lg overflow-hidden border border-[#E6DCB8] bg-[#F8F5EE] min-h-[340px] luxury-shadow">
            <LuxuryImage
              src={HERITAGE_IMAGE}
              alt="AL AZHAR PERFUMES Master Distillery Atelier"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-5 bg-white border border-[#E6DCB8] rounded-lg p-8 flex flex-col justify-center space-y-5 luxury-shadow">
            <span className="text-xs font-semibold text-[#9A752C] uppercase tracking-wider">
              Chapter 1: Raw Botanical Provenance
            </span>
            <h2 className="font-serif-luxury text-3xl font-bold text-[#1A1513]">
              Direct from Harvest to Copper Alembic
            </h2>
            <p className="text-sm text-[#524E48] leading-relaxed">
              Every flacon begins with wild-harvested botanicals sourced directly from multigenerational growers: resin-dense Aquilaria heartwood from Koh Kong and Upper Assam, thirty-petal Damask roses from the 2,000-metre peaks of Taif, and sacred green Hojari frankincense tears from Oman.
            </p>
            <p className="text-sm text-[#524E48] leading-relaxed">
              We reject synthetic aroma-chemical shortcuts. Our oils are aged in hand-blown crystal and seasoned oak casks for 120 to 270 days before bottling.
            </p>
          </div>
        </div>

        {/* Three Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t border-[#E6DCB8]">
          <div className="p-6 rounded-lg bg-white border border-[#E6DCB8] space-y-2 luxury-shadow">
            <p className="font-mono-tabular text-2xl font-bold text-[#9A752C]">
              01. 30%–45% Oil
            </p>
            <h3 className="font-serif-luxury text-xl font-bold text-[#1A1513]">
              True Extrait Concentration
            </h3>
            <p className="text-xs text-[#524E48] leading-relaxed">
              Three times the aromatic density of conventional department-store Eau de Parfum sprays, ensuring 14 to 18+ hours of skin presence.
            </p>
          </div>

          <div className="p-6 rounded-lg bg-white border border-[#E6DCB8] space-y-2 luxury-shadow">
            <p className="font-mono-tabular text-2xl font-bold text-[#9A752C]">
              02. Deg-Bhapka Craft
            </p>
            <h3 className="font-serif-luxury text-xl font-bold text-[#1A1513]">
              Traditional Hydro-Distillation
            </h3>
            <p className="text-xs text-[#524E48] leading-relaxed">
              Our pure attars and oudh reserves are co-distilled into aged Mysore sandalwood oil over slow wood fires for unmatched depth.
            </p>
          </div>

          <div className="p-6 rounded-lg bg-white border border-[#E6DCB8] space-y-2 luxury-shadow">
            <p className="font-mono-tabular text-2xl font-bold text-[#9A752C]">
              03. Bespoke Crystal
            </p>
            <h3 className="font-serif-luxury text-xl font-bold text-[#1A1513]">
              Heirloom Flacons
            </h3>
            <p className="text-xs text-[#524E48] leading-relaxed">
              Housed in UV-protective heavy cut-crystal flacons with solid gold-plated stoppers to shield delicate botanicals from light degradation.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export const FaqPage: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="bg-[#FAF9F6] min-h-screen text-[#1A1513] py-12 lg:py-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-8 space-y-10">
        <div>
          <p className="text-xs font-semibold text-[#9A752C] tracking-widest uppercase">
            Patron Knowledge Base
          </p>
          <h1 className="font-serif-luxury text-4xl font-bold text-[#1A1513] mt-1">
            Frequently Asked Questions
          </h1>
          <p className="text-sm text-[#524E48] mt-2">
            Everything you need to know about our Extrait concentrations, maceration, Cash on Delivery, and Pan-India insured shipping.
          </p>
        </div>

        <div className="space-y-3">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={idx}
                className="rounded-lg bg-white border border-[#E6DCB8] overflow-hidden luxury-shadow"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-[#F8F5EE] transition-colors cursor-pointer"
                >
                  <span className="font-serif-luxury text-xl font-bold text-[#1A1513]">
                    {item.question}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-[#C5A059] shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 pt-2 text-sm text-[#524E48] leading-relaxed border-t border-[#E6DCB8]">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="p-6 rounded-lg bg-[#F8F5EE] border border-[#C5A059] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-serif-luxury text-2xl font-bold text-[#1A1513]">
              Need a Personal Scent Consultation?
            </h2>
            <p className="text-xs text-[#524E48] mt-1">
              Our Senior Oudh Sommelier is available on WhatsApp to guide your selection.
            </p>
          </div>
          <Link
            to="/contact"
            className="px-5 py-2.5 bg-[#C5A059] text-white font-semibold text-xs uppercase tracking-wider rounded hover:bg-[#B38E46] transition-colors whitespace-nowrap shrink-0"
          >
            Contact Concierge
          </Link>
        </div>
      </div>
    </div>
  );
};

export const ContactPage: React.FC = () => {
  const { storeSettings, getFormattedWhatsAppNumber } = useStore();
  const [submitted, setSubmitted] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [inquiry, setInquiry] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim() && inquiry.trim()) {
      setSubmitted(true);
    }
  };

  const directWaUrl = `https://wa.me/${getFormattedWhatsAppNumber()}?text=${encodeURIComponent(
    `Salam & Greetings ${storeSettings.store_name} Concierge, I would like a personal fragrance consultation.`
  )}`;

  return (
    <div className="bg-[#FAF9F6] min-h-screen text-[#1A1513] py-12 lg:py-20">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column: Direct Channels */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="text-xs font-semibold text-[#9A752C] tracking-widest uppercase">
                Private Client Services
              </p>
              <h1 className="font-serif-luxury text-4xl font-bold text-[#1A1513] mt-1">
                Fragrance Concierge & Salon
              </h1>
              <p className="text-sm text-[#524E48] mt-2 leading-relaxed">
                Whether you are seeking a bespoke bridal trousseau box, royal gifting, or guidance on aged Dehn Al Oudh, our sommeliers are at your service.
              </p>
            </div>

            <div className="space-y-4 pt-2">
              <div className="p-4 rounded bg-white border border-[#E6DCB8] flex items-start gap-3.5 luxury-shadow">
                <Phone className="w-5 h-5 text-[#C5A059] shrink-0 mt-0.5" />
                <div className="text-xs space-y-1">
                  <p className="text-[#1A1513] font-semibold text-sm">
                    Direct Telephone & WhatsApp Concierge
                  </p>
                  <a
                    href={`tel:${(storeSettings.whatsapp_number || '8171540259').replace(/\D/g, '').slice(-10) || '8171540259'}`}
                    className="inline-block font-mono-tabular font-semibold text-[#9A752C] hover:underline"
                  >
                    {(storeSettings.whatsapp_number || '8171540259').replace(/\D/g, '').slice(-10) || '8171540259'}
                  </a>
                </div>
              </div>

              <div className="p-4 rounded bg-white border border-[#E6DCB8] flex items-start gap-3.5 luxury-shadow">
                <Mail className="w-5 h-5 text-[#C5A059] shrink-0 mt-0.5" />
                <div className="text-xs space-y-1">
                  <p className="text-[#1A1513] font-semibold text-sm">
                    Electronic Correspondence
                  </p>
                  <p className="text-[#524E48]">{storeSettings.contact_email}</p>
                </div>
              </div>

              <div className="p-4 rounded bg-white border border-[#E6DCB8] flex items-start gap-3.5 luxury-shadow">
                <Instagram className="w-5 h-5 text-[#C5A059] shrink-0 mt-0.5" />
                <div className="text-xs space-y-1">
                  <p className="text-[#1A1513] font-semibold text-sm">
                    Official Instagram Salon
                  </p>
                  <a
                    href={storeSettings.instagram_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#9A752C] hover:underline"
                  >
                    @alazharperfumes.official
                  </a>
                </div>
              </div>

              <div className="p-4 rounded bg-white border border-[#E6DCB8] flex items-start gap-3.5 luxury-shadow">
                <Clock className="w-5 h-5 text-[#C5A059] shrink-0 mt-0.5" />
                <div className="text-xs space-y-1">
                  <p className="text-[#1A1513] font-semibold text-sm">
                    Salon & Concierge Hours
                  </p>
                  <p className="text-[#524E48]">
                    Monday to Sunday · 10:30 AM – 9:30 PM IST
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap gap-3">
              <a
                href={directWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3.5 bg-[#C5A059] hover:bg-[#B38E46] text-white font-semibold text-xs uppercase tracking-wider rounded flex items-center gap-2 transition-colors luxury-shadow"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Chat on WhatsApp Now</span>
              </a>
              <a
                href={`mailto:${storeSettings.contact_email}`}
                className="px-6 py-3.5 bg-white hover:bg-[#F8F5EE] border border-[#C5A059] text-[#1A1513] font-semibold text-xs uppercase tracking-wider rounded flex items-center gap-2 transition-colors"
              >
                <Mail className="w-4 h-4 text-[#9A752C]" />
                <span>Send Direct Email</span>
              </a>
            </div>
          </div>

          {/* Right Column: Private Inquiry Form */}
          <div className="lg:col-span-7 bg-white border border-[#E6DCB8] rounded-lg p-8 luxury-shadow-lg">
            {submitted ? (
              <div className="py-12 text-center space-y-4">
                <CheckCircle2 className="w-12 h-12 text-emerald-700 mx-auto" />
                <h2 className="font-serif-luxury text-3xl font-bold text-[#1A1513]">
                  Your Inquiry Has Been Registered
                </h2>
                <p className="text-sm text-[#524E48] max-w-md mx-auto">
                  Thank you, <strong className="text-[#1A1513]">{name}</strong>. Our Senior Fragrance Sommelier will contact you within 2 business hours.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setName('');
                    setPhone('');
                    setInquiry('');
                  }}
                  className="px-6 py-2.5 bg-[#F8F5EE] border border-[#C5A059] text-[#9A752C] font-semibold text-xs uppercase tracking-wider rounded cursor-pointer"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <h2 className="font-serif-luxury text-2xl font-bold text-[#1A1513] pb-3 border-b border-[#E6DCB8]">
                  Request a Bespoke Consultation
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#524E48] mb-1.5">
                      Your Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Ayesha Kidwai"
                      className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-3.5 py-2.5 text-sm text-[#1A1513] focus:outline-none focus:border-[#C5A059]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#524E48] mb-1.5">
                      Mobile / WhatsApp Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder={
                        (storeSettings.whatsapp_number || '8171540259').replace(/\D/g, '').slice(-10) ||
                        '8171540259'
                      }
                      className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-3.5 py-2.5 text-sm font-mono-tabular text-[#1A1513] focus:outline-none focus:border-[#C5A059]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#524E48] mb-1.5">
                    Preferred Olfactory Profile or Inquiry *
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={inquiry}
                    onChange={(e) => setInquiry(e.target.value)}
                    placeholder="Tell us about your favorite notes (e.g. Cambodian Oudh, Taif Rose, Mysore Sandalwood) or gifting requirements..."
                    className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded p-3.5 text-sm text-[#1A1513] focus:outline-none focus:border-[#C5A059]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 bg-[#C5A059] hover:bg-[#B38E46] text-white font-semibold text-xs uppercase tracking-wider rounded transition-colors cursor-pointer luxury-shadow"
                >
                  Submit Private Inquiry
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export const PolicyPage: React.FC<{ forcedPolicy?: 'privacy' | 'terms' | 'shipping' | 'refund' }> = ({
  forcedPolicy
}) => {
  const { policyType } = useParams<{ policyType: string }>();
  const { storeSettings, formatINR } = useStore();

  const resolvedKey: 'privacy' | 'terms' | 'shipping' | 'refund' = forcedPolicy
    ? forcedPolicy
    : policyType === 'privacy' || policyType === 'privacy-policy'
    ? 'privacy'
    : policyType === 'terms' || policyType === 'terms-and-conditions'
    ? 'terms'
    : policyType === 'returns' || policyType === 'refund' || policyType === 'refund-policy'
    ? 'refund'
    : 'shipping';

  const policies: Record<
    'privacy' | 'terms' | 'shipping' | 'refund',
    { title: string; subtitle: string; lastUpdated: string; sections: { heading: string; body: string }[] }
  > = {
    privacy: {
      title: 'Privacy Policy',
      subtitle: 'Data protection, customer confidentiality, cookies, and contact information for Al Azhar Perfumes.',
      lastUpdated: 'November 2026',
      sections: [
        {
          heading: '1. Information We Collect',
          body: `${storeSettings.store_name} collects personal details that you voluntarily provide when creating a patron account, placing an order, or contacting our fragrance concierge—including your Full Name, Email Address, 10-Digit Mobile Number, and Indian Postal Delivery Address.`
        },
        {
          heading: '2. How We Use & Protect Your Data',
          body: 'Your information is used strictly to fulfill and deliver your perfume orders, generate official order receipts, send WhatsApp/SMS dispatch updates, and provide personalized olfactory recommendations. We never sell, rent, or trade customer data to third-party marketers.'
        },
        {
          heading: '3. Payment Security & Cookies',
          body: 'All online payments are processed through industry-standard 256-bit SSL-encrypted payment gateways (Razorpay / UPI / Cards). We do not store card numbers or banking passwords on our servers. Essential browser storage and cookies are used solely to preserve your shopping bag and active patron session.'
        },
        {
          heading: '4. Privacy Officer & Contact Details',
          body: `For any privacy inquiries, account updates, or data deletion requests, please contact ${storeSettings.store_name} Concierge at ${storeSettings.contact_email} or via WhatsApp/Phone at ${storeSettings.whatsapp_number}.`
        }
      ]
    },
    terms: {
      title: 'Terms & Conditions',
      subtitle: 'Governing website usage, intellectual property, INR pricing, and order acceptance.',
      lastUpdated: 'November 2026',
      sections: [
        {
          heading: '1. Acceptance of Terms & Website Usage',
          body: `By accessing and placing an order on the official ${storeSettings.store_name} website, you agree to abide by these Terms & Conditions. You confirm that all delivery and contact details provided at checkout are accurate and complete.`
        },
        {
          heading: '2. Intellectual Property & Brand Assets',
          body: `All fragrance formulations, crest emblems, bottle photographs, label artwork, and editorial descriptions are the exclusive intellectual property of ${storeSettings.store_name}. Unauthorized reproduction or commercial redistribution is strictly prohibited.`
        },
        {
          heading: '3. Standardized Pricing in INR (₹)',
          body: 'All prices across our 83+ Extrait de Parfum creations are listed in Indian Rupees (₹)—standardized at ₹499 for 20ml Travel Flacons, ₹999 for 50ml Signature Flacons, and ₹1,699 for 100ml Royal Reserve Flacons unless otherwise specified during special atelier promotions.'
        },
        {
          heading: '4. Order Acceptance & Verification',
          body: `${storeSettings.store_name} reserves the right to verify Cash on Delivery (COD) orders via phone or WhatsApp prior to dispatch and to cancel fraudulent or duplicate test orders.`
        }
      ]
    },
    shipping: {
      title: 'Shipping & Delivery Policy',
      subtitle: 'Fast 24–48 hour dispatch and insured pan-India courier delivery.',
      lastUpdated: 'November 2026',
      sections: [
        {
          heading: '1. Dispatch Within 24–48 Hours',
          body: 'Every flacon is freshly inspected, cushioned in protective luxury packaging, and dispatched from our atelier within 24 to 48 hours of order confirmation.'
        },
        {
          heading: '2. Standard 3–5 Business Day Pan-India Delivery',
          body: 'Once dispatched, standard insured delivery takes 3 to 5 business days across metropolitan cities and major Indian PIN codes (5–7 business days for remote regions).'
        },
        {
          heading: '3. Prepaid & Cash on Delivery (COD) Shipping Terms',
          body: `Orders equal to or above ${formatINR(storeSettings.free_shipping_threshold)} enjoy complimentary insured shipping across India. Orders below ${formatINR(storeSettings.free_shipping_threshold)} carry a nominal shipping fee of ${formatINR(storeSettings.shipping_charge)}. Both Prepaid (Razorpay / UPI / Cards) and Cash on Delivery (COD) options are supported nationwide.`
        },
        {
          heading: '4. Live Order Tracking',
          body: `Patrons can view real-time order status inside the "My Orders" portal (/orders) or request instant courier tracking updates on WhatsApp at ${storeSettings.whatsapp_number}.`
        }
      ]
    },
    refund: {
      title: 'Refund & Cancellation Policy',
      subtitle: 'Clear cancellation rules, strict hygiene standards, and 48-hour unboxing damage guarantee.',
      lastUpdated: 'November 2026',
      sections: [
        {
          heading: '1. Order Cancellation Before Dispatch',
          body: `You may cancel your order for a full 100% refund at any time before the parcel has been dispatched from our warehouse by contacting us on WhatsApp (${storeSettings.whatsapp_number}) or emailing ${storeSettings.contact_email}.`
        },
        {
          heading: '2. Strict Hygiene Policy: Opened Perfume Bottles Cannot Be Returned',
          body: 'Due to the artisanal nature of high-concentration Extrait de Parfum and strict personal hygiene and authenticity standards, opened, sprayed, or unsealed perfume bottles cannot be returned or exchanged based on personal scent preference.'
        },
        {
          heading: '3. 48-Hour Unboxing Video Replacement Guarantee (Damaged / Leaked Bottles)',
          body: `In the rare event that your perfume bottle arrives damaged, broken, or leaked in transit, ${storeSettings.store_name} provides a 100% free replacement or full refund. Please share a continuous, unedited unboxing video showing the shipping label and seal within 48 hours of delivery via WhatsApp (${storeSettings.whatsapp_number}).`
        },
        {
          heading: '4. Refund Processing Timeline',
          body: 'Approved refunds for pre-dispatch cancellations or verified transit damage claims are initiated within 48 hours and credited back to your original payment method (UPI / Bank Account / Card) within 5–7 business days.'
        }
      ]
    }
  };

  const activePolicy = policies[resolvedKey];

  return (
    <div className="bg-[#FAF9F6] min-h-screen text-[#1A1513] py-12 lg:py-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-8 space-y-8">
        {/* Navigation Pills for all 4 Legal Pages */}
        <div className="flex flex-wrap gap-2 pb-4 border-b border-[#E6DCB8]">
          {[
            { id: 'privacy', label: 'Privacy Policy', path: '/privacy-policy' },
            { id: 'terms', label: 'Terms & Conditions', path: '/terms-and-conditions' },
            { id: 'shipping', label: 'Shipping Policy', path: '/shipping-policy' },
            { id: 'refund', label: 'Refund & Cancellation', path: '/refund-policy' }
          ].map((tab) => (
            <Link
              key={tab.id}
              to={tab.path}
              className={`px-4 py-2 rounded text-xs font-semibold transition-colors ${
                resolvedKey === tab.id
                  ? 'bg-[#C5A059] text-white shadow-xs'
                  : 'bg-white border border-[#E6DCB8] text-[#524E48] hover:text-[#1A1513]'
              }`}
            >
              {tab.label}
            </Link>
          ))}
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#9A752C]">
            Official Legal &amp; Patron Compliance · Updated {activePolicy.lastUpdated}
          </p>
          <h1 className="font-serif-luxury text-3xl sm:text-4xl font-bold text-[#1A1513] mt-1">
            {activePolicy.title}
          </h1>
          <p className="text-sm text-[#524E48] mt-1 font-medium">{activePolicy.subtitle}</p>
        </div>

        <div className="space-y-5">
          {activePolicy.sections.map((sec) => (
            <div
              key={sec.heading}
              className="p-6 rounded-lg bg-white border border-[#E6DCB8] space-y-2 luxury-shadow"
            >
              <h2 className="font-serif-luxury text-xl font-bold text-[#9A752C]">
                {sec.heading}
              </h2>
              <p className="text-sm text-[#524E48] leading-relaxed">{sec.body}</p>
            </div>
          ))}
        </div>

        <div className="pt-4 flex flex-wrap items-center justify-between gap-4 border-t border-[#E6DCB8]">
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#9A752C] hover:underline"
          >
            <span>Return to Fragrance Collection</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/contact"
            className="text-xs font-semibold text-[#524E48] hover:text-[#1A1513]"
          >
            Need Assistance? Contact Concierge →
          </Link>
        </div>
      </div>
    </div>
  );
};

