import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight, MessageCircle, Check } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { getCustomUploadedImages } from '../data/storeDefaults';
import { PerfumeBottleDisplay } from './PerfumeBottleDisplay';

export const CartDrawer: React.FC = () => {
  const {
    perfumes,
    allPerfumesAdmin,
    isLoadingData,
    cart,
    storeSettings,
    paymentSettings,
    shippingPaymentSettings,
    isCartOpen,
    setIsCartOpen,
    removeFromCart,
    updateQuantity,
    couponCode,
    couponError,
    applyCoupon,
    removeCoupon,
    subtotal,
    discountAmount,
    shippingFee,
    totalAmount,
    formatINR,
    buildWhatsAppCartUrl
  } = useStore();

  const [couponInput, setCouponInput] = useState('');
  const [applying, setApplying] = useState(false);
  const [failedImageUrls, setFailedImageUrls] = useState<Record<string, boolean>>({});
  const navigate = useNavigate();

  if (!isCartOpen) return null;

  const catalogPool = allPerfumesAdmin.length > 0 ? allPerfumesAdmin : perfumes;

  const isOnlineDefault = paymentSettings?.enable_razorpay !== false;
  const shippingDisabledForDefault = isOnlineDefault
    ? !shippingPaymentSettings.online_shipping_enabled
    : !shippingPaymentSettings.cod_shipping_enabled;
  const threshold = isOnlineDefault
    ? shippingPaymentSettings.online_free_shipping_above || storeSettings.free_shipping_threshold || 999
    : shippingPaymentSettings.cod_free_shipping_above || storeSettings.free_shipping_threshold || 1499;
  const amountRemainingForFreeShipping = shippingDisabledForDefault
    ? 0
    : Math.max(0, threshold - subtotal);
  const shippingProgressPct =
    shippingDisabledForDefault || threshold <= 0
      ? 100
      : Math.min(100, Math.round((subtotal / threshold) * 100));

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setApplying(true);
    const ok = await applyCoupon(couponInput);
    setApplying(false);
    if (ok) {
      setCouponInput('');
    }
  };

  const handleProceedToCheckout = () => {
    setIsCartOpen(false);
    navigate('/checkout');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-[#1A1513]/40 backdrop-blur-xs transition-opacity"
        onClick={() => setIsCartOpen(false)}
      />

      <aside className="relative w-full max-w-md bg-[#FAF9F6] border-l border-[#E6DCB8] h-full flex flex-col justify-between z-10 luxury-shadow-lg">
        {/* Top Drawer Header */}
        <div className="p-6 bg-white border-b border-[#E6DCB8]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <ShoppingBag className="w-5 h-5 text-[#C5A059]" />
              <h2 className="font-serif-luxury text-2xl font-bold text-[#1A1513]">
                Your Royal Bag
              </h2>
            </div>
            <button
              onClick={() => setIsCartOpen(false)}
              aria-label="Close bag"
              className="p-2 text-[#524E48] hover:text-[#1A1513] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Free Shipping Progress Bar */}
          <div className="mt-4 bg-[#F8F5EE] p-3.5 rounded border border-[#E6DCB8]">
            <div className="flex items-center justify-between text-xs mb-2">
              {amountRemainingForFreeShipping === 0 ? (
                <span className="text-[#9A752C] font-semibold flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5" />
                  Complimentary Insured Express Delivery Unlocked
                </span>
              ) : (
                <span className="text-[#1A1513]">
                  Add{' '}
                  <span className="font-mono-tabular text-[#9A752C] font-semibold">
                    {formatINR(amountRemainingForFreeShipping)}
                  </span>{' '}
                  more for Free Shipping (Threshold: {formatINR(threshold)})
                </span>
              )}
              <span className="font-mono-tabular text-[#524E48]">{shippingProgressPct}%</span>
            </div>
            <div className="w-full h-1.5 bg-[#E6DCB8]/60 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#C5A059] to-[#D4AF37] transition-all duration-300"
                style={{ width: `${shippingProgressPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Cart Items List */}
        {cart.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <ShoppingBag className="w-12 h-12 text-[#C5A059] mb-4" />
            <h3 className="font-serif-luxury text-2xl font-semibold text-[#1A1513] mb-2">
              Your Selection is Empty
            </h3>
            <p className="text-sm text-[#524E48] max-w-xs mb-6">
              Discover our artisanal extraits de parfum, aged Cambodian oudh reserves, and Taif rose creations.
            </p>
            <Link
              to="/shop"
              onClick={() => setIsCartOpen(false)}
              className="px-6 py-3 bg-[#C5A059] hover:bg-[#B38E46] text-white font-semibold text-xs tracking-wider uppercase rounded transition-colors luxury-shadow"
            >
              Explore Collection
            </Link>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {cart.map((item) => {
                const liveProduct = catalogPool.find(
                  (p) =>
                    p.id === item.perfume.id ||
                    p.slug === item.perfume.slug ||
                    (item.variant?.sku && p.variants.some((v) => v.sku === item.variant.sku))
                );
                const resolvedProduct = liveProduct || item.perfume;
                const customImgs = getCustomUploadedImages(resolvedProduct);
                const primaryCustomImg = customImgs[0] || '';
                const showCustomImg =
                  Boolean(primaryCustomImg) && !failedImageUrls[primaryCustomImg];
                return (
                <div
                  key={`${item.perfume.id}-${item.selectedSize}`}
                  className="flex gap-4 p-3.5 rounded bg-white border border-[#E6DCB8] hover:border-[#C5A059] transition-colors luxury-shadow"
                >
                  <Link
                    to={`/product/${resolvedProduct.slug}`}
                    onClick={() => setIsCartOpen(false)}
                    className="w-20 h-24 rounded overflow-hidden shrink-0 bg-[#F8F5EE] border border-[#E6DCB8]"
                  >
                    {showCustomImg ? (
                      <img
                        key={primaryCustomImg}
                        src={primaryCustomImg}
                        alt={resolvedProduct.name}
                        width={80}
                        height={96}
                        loading="eager"
                        decoding="sync"
                        onError={() =>
                          setFailedImageUrls((prev) => ({
                            ...prev,
                            [primaryCustomImg]: true
                          }))
                        }
                        className="w-full h-full object-cover"
                      />
                    ) : isLoadingData && !primaryCustomImg ? (
                      <div className="w-full h-full bg-[#EFE8D5] animate-pulse" />
                    ) : (
                      <PerfumeBottleDisplay
                        perfumeName={resolvedProduct.name}
                        sizeMl={item.selectedSize}
                        mainCategory={resolvedProduct.mainCategory}
                        subCategory={resolvedProduct.subCategory || resolvedProduct.family}
                        productId={resolvedProduct.id}
                        keyNotes={resolvedProduct.keyNotes}
                        compact
                      />
                    )}
                  </Link>

                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          to={`/product/${resolvedProduct.slug}`}
                          onClick={() => setIsCartOpen(false)}
                          className="font-serif-luxury text-lg font-bold text-[#1A1513] hover:text-[#9A752C] truncate transition-colors"
                        >
                          {resolvedProduct.name}
                        </Link>
                        <button
                          onClick={() => removeFromCart(item.perfume.id, item.selectedSize)}
                          aria-label="Remove item"
                          className="text-[#524E48] hover:text-red-600 p-1 transition-colors shrink-0 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-xs text-[#524E48] mt-0.5">
                        Size: {item.selectedSize} · SKU:{' '}
                        <span className="font-mono-tabular">{item.variant.sku}</span>
                      </p>
                    </div>

                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center border border-[#E6DCB8] rounded bg-[#FAF9F6]">
                        <button
                          onClick={() =>
                            updateQuantity(item.perfume.id, item.selectedSize, item.quantity - 1)
                          }
                          aria-label="Decrease quantity"
                          className="p-1.5 text-[#524E48] hover:text-[#1A1513] transition-colors cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-3 text-xs font-mono-tabular font-semibold text-[#1A1513]">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() =>
                            updateQuantity(item.perfume.id, item.selectedSize, item.quantity + 1)
                          }
                          aria-label="Increase quantity"
                          className="p-1.5 text-[#524E48] hover:text-[#1A1513] transition-colors cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="text-right">
                        <p className="text-sm font-mono-tabular font-bold text-[#1A1513]">
                          {formatINR(item.variant.price * item.quantity)}
                        </p>
                        {item.variant.originalPrice > item.variant.price && (
                          <p className="text-[11px] font-mono-tabular text-[#524E48] line-through">
                            {formatINR(item.variant.originalPrice * item.quantity)}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
                );
              })}
            </div>

            {/* Footer Summary & Coupon */}
            <div className="p-6 bg-white border-t border-[#E6DCB8] space-y-4">
              {/* Privilege Coupon Input */}
              <div>
                {couponCode ? (
                  <div className="flex items-center justify-between px-3.5 py-2 rounded bg-[#F8F5EE] border border-[#C5A059] text-xs">
                    <span className="text-[#9A752C] font-semibold">
                      Privilege Code <strong className="font-mono-tabular">{couponCode}</strong> Applied
                    </span>
                    <button
                      onClick={removeCoupon}
                      className="text-[#524E48] hover:text-[#1A1513] underline ml-2 cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCoupon} className="flex gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="Coupon code (WELCOME10, ROYAL200)"
                      className="flex-1 bg-[#FAF9F6] border border-[#E6DCB8] rounded px-3 py-2 text-xs text-[#1A1513] placeholder-[#524E48]/60 focus:outline-none focus:border-[#C5A059]"
                    />
                    <button
                      type="submit"
                      disabled={applying}
                      className="px-4 py-2 bg-[#F8F5EE] hover:bg-[#EFE9DA] border border-[#C5A059] text-[#9A752C] text-xs font-semibold rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {applying ? '...' : 'Apply'}
                    </button>
                  </form>
                )}
                {couponError && (
                  <p className="text-[11px] text-red-700 mt-1.5">{couponError}</p>
                )}
              </div>

              {/* Totals Breakdown */}
              <div className="space-y-1.5 text-xs border-t border-[#E6DCB8] pt-3">
                <div className="flex justify-between text-[#524E48]">
                  <span>Subtotal</span>
                  <span className="font-mono-tabular font-medium text-[#1A1513]">
                    {formatINR(subtotal)}
                  </span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-[#9A752C] font-medium">
                    <span>Privilege Savings ({couponCode})</span>
                    <span className="font-mono-tabular">-{formatINR(discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#524E48]">
                  <span>Insured Express Shipping</span>
                  <span className="font-mono-tabular font-medium text-[#1A1513]">
                    {shippingFee === 0 ? 'Complimentary' : formatINR(shippingFee)}
                  </span>
                </div>
                <div className="flex justify-between text-sm font-bold text-[#1A1513] pt-2 border-t border-[#E6DCB8]">
                  <span>Total Payable</span>
                  <span className="font-mono-tabular text-base text-[#9A752C]">
                    {formatINR(totalAmount)}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2.5 pt-1">
                <button
                  onClick={handleProceedToCheckout}
                  className="w-full py-3.5 px-4 bg-[#C5A059] hover:bg-[#B38E46] text-white font-semibold text-xs tracking-wider uppercase rounded flex items-center justify-center gap-2 transition-colors cursor-pointer luxury-shadow"
                >
                  <span>Proceed to Royal Checkout (COD / Online)</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <a
                  href={buildWhatsAppCartUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 px-4 bg-white hover:bg-[#F8F5EE] border border-[#C5A059] text-[#1A1513] text-xs font-semibold rounded flex items-center justify-center gap-2 transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[#9A752C]" />
                  <span>Instant Order via WhatsApp Concierge</span>
                </a>
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  );
};
