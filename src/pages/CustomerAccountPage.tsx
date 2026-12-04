import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Package,
  Printer,
  MessageCircle,
  LogOut,
  ShoppingBag,
  ArrowRight,
  Clock,
  MapPin,
  Edit3,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  INDIAN_STATES,
  getCustomUploadedImages,
  isDefaultPlaceholderImageUrl
} from '../data/storeDefaults';
import { ConfirmedOrder } from '../types/perfume';
import { OrderReceiptModal } from '../components/OrderReceiptModal';
import { CustomerAuthCard } from '../components/CustomerAuthCard';
import { PerfumeBottleDisplay } from '../components/PerfumeBottleDisplay';

export const CustomerAuthPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { currentCustomer } = useStore();

  const rawRedirect = searchParams.get('redirect') || '/orders';
  const safeRedirect =
    rawRedirect.startsWith('/') && !rawRedirect.startsWith('//') ? rawRedirect : '/orders';

  useEffect(() => {
    if (currentCustomer) {
      navigate(safeRedirect, { replace: true });
    }
  }, [currentCustomer, navigate, safeRedirect]);

  return (
    <div className="bg-[#FAF9F6] min-h-[82vh] flex items-center justify-center py-12 px-4 sm:px-8">
      <div className="w-full max-w-md">
        <CustomerAuthCard
          onSuccess={() => navigate(safeRedirect, { replace: true })}
        />
      </div>
    </div>
  );
};

export const CustomerAccountPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    perfumes,
    allPerfumesAdmin,
    isLoadingData,
    currentCustomer,
    logoutCustomer,
    saveCustomerAddress,
    orders,
    formatINR,
    buildWhatsAppOrderConfirmUrl
  } = useStore();

  const [selectedReceiptOrder, setSelectedReceiptOrder] = useState<ConfirmedOrder | null>(null);
  const [failedOrderImgUrls, setFailedOrderImgUrls] = useState<Record<string, boolean>>({});
  const catalogPool = allPerfumesAdmin.length > 0 ? allPerfumesAdmin : perfumes;
  const [isEditingAddress, setIsEditingAddress] = useState(false);
  const [addressForm, setAddressForm] = useState({
    fullName: '',
    phone: '',
    addressLine1: '',
    landmark: '',
    city: '',
    state: 'Maharashtra',
    pinCode: ''
  });
  const [savingAddress, setSavingAddress] = useState(false);
  const [addressFeedback, setAddressFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  useEffect(() => {
    if (!currentCustomer) {
      navigate('/login?redirect=/orders', { replace: true });
    } else {
      setAddressForm({
        fullName: currentCustomer.fullName || '',
        phone: currentCustomer.phone || '',
        addressLine1: currentCustomer.address || '',
        landmark: currentCustomer.landmark || '',
        city: currentCustomer.city || '',
        state: currentCustomer.state || 'Maharashtra',
        pinCode: currentCustomer.pincode || ''
      });
    }
  }, [currentCustomer, navigate]);

  if (!currentCustomer) return null;

  const cleanCustomerEmail = currentCustomer.email.trim().toLowerCase();
  const cleanCustomerPhone = currentCustomer.phone.replace(/\D/g, '').slice(-10);

  const myOrders = orders.filter((order) => {
    const orderEmail = (order.email || '').trim().toLowerCase();
    const orderPhone = (order.phone || '').replace(/\D/g, '').slice(-10);
    return (
      (order.userId && order.userId === currentCustomer.id) ||
      (cleanCustomerEmail && orderEmail === cleanCustomerEmail) ||
      (cleanCustomerPhone && orderPhone === cleanCustomerPhone)
    );
  });

  const handleSignOut = async () => {
    await logoutCustomer();
    navigate('/login');
  };

  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddressFeedback(null);
    setSavingAddress(true);
    try {
      const res = await saveCustomerAddress(addressForm);
      setAddressFeedback(res);
      if (res.ok) {
        setIsEditingAddress(false);
      }
    } finally {
      setSavingAddress(false);
    }
  };

  const hasSavedAddress = Boolean(
    currentCustomer.address && currentCustomer.city && currentCustomer.pincode
  );

  return (
    <div className="bg-[#FAF9F6] min-h-screen text-[#1A1513] py-10 lg:py-16">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 space-y-8">
        {/* Top Patron Welcome Banner */}
        <div className="bg-white border border-[#E6DCB8] rounded-lg p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 luxury-shadow">
          <div className="flex items-start sm:items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-[#F8F5EE] border border-[#C5A059] flex items-center justify-center text-[#9A752C] font-serif-luxury text-2xl font-bold shrink-0">
              {currentCustomer.fullName.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#9A752C]">
                My Account &amp; Orders
              </p>
              <h1 className="font-serif-luxury text-3xl sm:text-4xl font-bold text-[#1A1513] mt-0.5">
                Welcome, {currentCustomer.fullName}
              </h1>
              <div className="flex flex-wrap items-center gap-3 text-xs text-[#524E48] mt-1">
                <span>{currentCustomer.email}</span>
                {currentCustomer.phone && (
                  <>
                    <span>·</span>
                    <span className="font-mono-tabular">+91 {currentCustomer.phone}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/shop"
              className="px-4 py-2.5 bg-[#C5A059] hover:bg-[#B38E46] text-white text-xs font-semibold uppercase tracking-wider rounded flex items-center gap-2 transition-colors min-h-[44px]"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Explore Flacons</span>
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="px-4 py-2.5 bg-white hover:bg-red-50 border border-[#E6DCB8] text-red-700 text-xs font-semibold uppercase tracking-wider rounded flex items-center gap-2 transition-colors cursor-pointer min-h-[44px]"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* Saved Shipping Address Card */}
        <div className="bg-white border border-[#E6DCB8] rounded-lg p-6 sm:p-7 space-y-4 luxury-shadow">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E6DCB8]">
            <div className="flex items-center gap-2.5">
              <MapPin className="w-5 h-5 text-[#9A752C]" />
              <div>
                <h2 className="font-serif-luxury text-xl font-bold text-[#1A1513]">
                  Saved Delivery Address
                </h2>
                <p className="text-xs text-[#524E48]">
                  Automatically pre-filled at checkout for faster ordering.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setIsEditingAddress((v) => !v);
                setAddressFeedback(null);
              }}
              className="px-3.5 py-2 bg-[#F8F5EE] hover:bg-[#EFE9DA] border border-[#C5A059] text-xs font-semibold text-[#1A1513] rounded flex items-center gap-1.5 cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5 text-[#9A752C]" />
              <span>{isEditingAddress ? 'Cancel' : hasSavedAddress ? 'Edit Address' : 'Add Address'}</span>
            </button>
          </div>

          {addressFeedback && (
            <div
              className={`p-3 rounded text-xs font-medium flex items-center gap-2 ${
                addressFeedback.ok
                  ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                  : 'bg-red-50 border border-red-200 text-red-800'
              }`}
            >
              {addressFeedback.ok ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{addressFeedback.message}</span>
            </div>
          )}

          {isEditingAddress ? (
            <form onSubmit={handleSaveAddress} className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div>
                <label className="block text-xs font-medium text-[#524E48] mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={addressForm.fullName}
                  onChange={(e) => setAddressForm((p) => ({ ...p, fullName: e.target.value }))}
                  className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-3.5 py-2 text-sm text-[#1A1513] focus:outline-none focus:border-[#C5A059]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#524E48] mb-1">
                  10-Digit Mobile *
                </label>
                <input
                  type="tel"
                  required
                  maxLength={10}
                  value={addressForm.phone}
                  onChange={(e) =>
                    setAddressForm((p) => ({
                      ...p,
                      phone: e.target.value.replace(/\D/g, '').slice(0, 10)
                    }))
                  }
                  className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-3.5 py-2 text-sm font-mono-tabular text-[#1A1513] focus:outline-none focus:border-[#C5A059]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#524E48] mb-1">
                  House / Flat No., Building &amp; Street Address *
                </label>
                <input
                  type="text"
                  required
                  value={addressForm.addressLine1}
                  onChange={(e) => setAddressForm((p) => ({ ...p, addressLine1: e.target.value }))}
                  placeholder="Enter complete delivery address"
                  className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-3.5 py-2 text-sm text-[#1A1513] focus:outline-none focus:border-[#C5A059]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#524E48] mb-1">
                  Landmark (Optional)
                </label>
                <input
                  type="text"
                  value={addressForm.landmark}
                  onChange={(e) => setAddressForm((p) => ({ ...p, landmark: e.target.value }))}
                  className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-3.5 py-2 text-sm text-[#1A1513] focus:outline-none focus:border-[#C5A059]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#524E48] mb-1">
                  6-Digit PIN Code *
                </label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={addressForm.pinCode}
                  onChange={(e) =>
                    setAddressForm((p) => ({
                      ...p,
                      pinCode: e.target.value.replace(/\D/g, '').slice(0, 6)
                    }))
                  }
                  className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-3.5 py-2 text-sm font-mono-tabular text-[#1A1513] focus:outline-none focus:border-[#C5A059]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#524E48] mb-1">
                  City / District *
                </label>
                <input
                  type="text"
                  required
                  value={addressForm.city}
                  onChange={(e) => setAddressForm((p) => ({ ...p, city: e.target.value }))}
                  className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-3.5 py-2 text-sm text-[#1A1513] focus:outline-none focus:border-[#C5A059]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#524E48] mb-1">State *</label>
                <select
                  value={addressForm.state}
                  onChange={(e) => setAddressForm((p) => ({ ...p, state: e.target.value }))}
                  className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-3.5 py-2 text-sm text-[#1A1513] focus:outline-none focus:border-[#C5A059]"
                >
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2 flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={savingAddress}
                  className="px-6 py-2.5 gold-foil-btn text-white text-xs font-semibold uppercase tracking-wider rounded cursor-pointer disabled:opacity-60"
                >
                  {savingAddress ? 'Saving...' : 'Save Shipping Address'}
                </button>
              </div>
            </form>
          ) : hasSavedAddress ? (
            <div className="text-sm text-[#524E48] space-y-1">
              <p className="font-semibold text-[#1A1513]">
                {currentCustomer.fullName} · +91 {currentCustomer.phone}
              </p>
              <p>
                {currentCustomer.address}
                {currentCustomer.landmark ? `, Near ${currentCustomer.landmark}` : ''}
              </p>
              <p>
                {currentCustomer.city}, {currentCustomer.state} —{' '}
                <span className="font-mono-tabular font-semibold text-[#1A1513]">
                  {currentCustomer.pincode}
                </span>
              </p>
            </div>
          ) : (
            <p className="text-xs text-[#524E48]">
              No saved delivery address yet. Add your address here or it will be saved automatically on your next order.
            </p>
          )}
        </div>

        {/* My Orders History */}
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-serif-luxury text-2xl sm:text-3xl font-bold text-[#1A1513]">
                My Orders &amp; Royal Receipts ({myOrders.length})
              </h2>
              <p className="text-xs text-[#524E48] mt-1">
                Track live shipment status, download official order receipts, or connect with our WhatsApp concierge.
              </p>
            </div>
          </div>

          {myOrders.length === 0 ? (
            <div className="bg-white border border-[#E6DCB8] rounded-lg p-10 text-center space-y-4 luxury-shadow">
              <Package className="w-12 h-12 text-[#C5A059] mx-auto" />
              <h3 className="font-serif-luxury text-2xl font-bold text-[#1A1513]">
                No Orders Recorded Yet
              </h3>
              <p className="text-sm text-[#524E48] max-w-md mx-auto">
                Orders placed while signed into your account (<strong className="text-[#1A1513]">{currentCustomer.email}</strong>) will automatically appear here with instant receipt downloads.
              </p>
              <div className="pt-2">
                <Link
                  to="/shop"
                  className="inline-flex items-center gap-2 px-6 py-3 gold-foil-btn text-white text-xs font-semibold uppercase tracking-wider rounded"
                >
                  <span>Discover Our Luxury Fragrances</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {myOrders.map((order) => {
                const trackWaUrl = buildWhatsAppOrderConfirmUrl(order);
                const statusBadgeStyle =
                  order.orderStatus === 'Delivered'
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                    : order.orderStatus === 'Shipped'
                    ? 'bg-blue-50 text-blue-800 border-blue-300'
                    : order.orderStatus === 'Cancelled'
                    ? 'bg-red-50 text-red-800 border-red-300'
                    : 'bg-[#F8F5EE] text-[#9A752C] border-[#C5A059]';

                return (
                  <div
                    key={order.id}
                    className="bg-white border border-[#E6DCB8] rounded-lg p-6 space-y-5 luxury-shadow"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E6DCB8]">
                      <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="font-mono-tabular text-lg font-bold text-[#9A752C]">
                            {order.orderNumber}
                          </span>
                          <span className="text-xs text-[#524E48] flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-[#C5A059]" />
                            {order.createdAt}
                          </span>
                          <span
                            className={`px-3 py-0.5 rounded-full text-xs font-semibold border ${statusBadgeStyle}`}
                          >
                            {order.orderStatus}
                          </span>
                        </div>
                        <p className="text-xs text-[#524E48] mt-1">
                          Payment:{' '}
                          <strong className="text-[#1A1513]">
                            {order.paymentMethod === 'COD'
                              ? 'Cash on Delivery (COD)'
                              : order.paymentStatus === 'Paid'
                              ? 'Razorpay Online (Paid)'
                              : 'Razorpay Online (Pending)'}
                          </strong>{' '}
                          ({order.paymentStatus})
                          {order.paymentId && (
                            <>
                              {' '}
                              · Payment ID:{' '}
                              <span className="font-mono-tabular font-semibold text-emerald-700">
                                {order.paymentId}
                              </span>
                            </>
                          )}{' '}
                          · Delivery to{' '}
                          <strong className="text-[#1A1513]">
                            {order.city}, {order.state} ({order.pincode})
                          </strong>
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => setSelectedReceiptOrder(order)}
                          className="px-4 py-2.5 bg-[#F8F5EE] hover:bg-[#EFE9DA] border border-[#C5A059] text-[#1A1513] text-xs font-semibold uppercase tracking-wider rounded flex items-center gap-2 transition-colors cursor-pointer min-h-[42px]"
                        >
                          <Printer className="w-4 h-4 text-[#9A752C]" />
                          <span>Download / Print Receipt</span>
                        </button>

                        <a
                          href={trackWaUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-4 py-2.5 bg-[#C5A059] hover:bg-[#B38E46] text-white text-xs font-semibold uppercase tracking-wider rounded flex items-center gap-2 transition-colors min-h-[42px]"
                        >
                          <MessageCircle className="w-4 h-4" />
                          <span>Track on WhatsApp</span>
                        </a>
                      </div>
                    </div>

                    {/* Ordered Perfumes List */}
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start text-xs">
                      <div className="md:col-span-7 space-y-2">
                        <p className="font-semibold uppercase tracking-wider text-[#9A752C]">
                          Ordered Perfumes
                        </p>
                        <div className="divide-y divide-[#E6DCB8] border border-[#E6DCB8] rounded bg-[#FAF9F6] px-4">
                          {order.orderItems.map((item, idx) => {
                            const liveProduct = catalogPool.find(
                              (p) =>
                                (item.productId &&
                                  (p.id === item.productId || p.slug === item.productId)) ||
                                (item.sku && p.variants.some((v) => v.sku === item.sku)) ||
                                p.name.trim().toLowerCase() ===
                                  item.productTitle.trim().toLowerCase()
                            );
                            const liveImgs = getCustomUploadedImages(liveProduct);
                            const savedFallback =
                              item.imageUrl && !isDefaultPlaceholderImageUrl(item.imageUrl)
                                ? item.imageUrl
                                : '';
                            const orderItemImg = liveImgs[0] || savedFallback;
                            const canShowOrderImg =
                              Boolean(orderItemImg) && !failedOrderImgUrls[orderItemImg];

                            return (
                              <div
                                key={idx}
                                className="py-2.5 flex items-center justify-between gap-4"
                              >
                                <div className="flex items-center gap-3 min-w-0">
                                  <div className="w-12 h-12 rounded overflow-hidden bg-[#F8F5EE] shrink-0 border border-[#E6DCB8]">
                                    {canShowOrderImg ? (
                                      <img
                                        key={orderItemImg}
                                        src={orderItemImg}
                                        alt={item.productTitle}
                                        width={48}
                                        height={48}
                                        loading="eager"
                                        decoding="sync"
                                        onError={() =>
                                          setFailedOrderImgUrls((prev) => ({
                                            ...prev,
                                            [orderItemImg]: true
                                          }))
                                        }
                                        className="w-full h-full object-cover"
                                      />
                                    ) : isLoadingData && !orderItemImg ? (
                                      <div className="w-full h-full bg-[#EFE8D5] animate-pulse" />
                                    ) : (
                                      <PerfumeBottleDisplay
                                        perfumeName={item.productTitle}
                                        sizeMl={item.sizeMl}
                                        mainCategory={liveProduct?.mainCategory || 'Perfume'}
                                        subCategory={liveProduct?.subCategory || liveProduct?.family}
                                        productId={liveProduct?.id || item.productId}
                                        keyNotes={liveProduct?.keyNotes}
                                        compact
                                      />
                                    )}
                                  </div>
                                  <div className="min-w-0">
                                    <p className="font-serif-luxury text-base font-bold text-[#1A1513] truncate">
                                      {item.productTitle}
                                    </p>
                                    <p className="text-[#524E48]">
                                      Size: <strong className="font-mono-tabular">{item.sizeMl}ml</strong> · Qty: {item.quantity}
                                    </p>
                                  </div>
                                </div>
                                <span className="font-mono-tabular font-bold text-[#1A1513] shrink-0">
                                  {formatINR(item.price * item.quantity)}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      <div className="md:col-span-5 bg-[#FAF9F6] border border-[#E6DCB8] rounded p-4 space-y-2">
                        <p className="font-semibold uppercase tracking-wider text-[#9A752C]">
                          Order Summary
                        </p>
                        <div className="flex justify-between text-[#524E48]">
                          <span>Items Subtotal</span>
                          <span className="font-mono-tabular text-[#1A1513]">
                            {formatINR(order.subtotal || order.totalAmount)}
                          </span>
                        </div>
                        {order.discountAmount > 0 && (
                          <div className="flex justify-between text-[#9A752C]">
                            <span>Coupon Savings</span>
                            <span className="font-mono-tabular">
                              -{formatINR(order.discountAmount)}
                            </span>
                          </div>
                        )}
                        <div className="flex justify-between text-[#524E48]">
                          <span>Shipping Fee</span>
                          <span className="font-mono-tabular text-[#1A1513]">
                            {order.shippingFee === 0
                              ? 'Complimentary'
                              : formatINR(order.shippingFee)}
                          </span>
                        </div>
                        <div className="pt-2 border-t border-[#E6DCB8] flex justify-between font-bold text-sm text-[#1A1513]">
                          <span>Final Payable Amount</span>
                          <span className="font-mono-tabular text-[#9A752C]">
                            {formatINR(order.totalAmount)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Royal Order Receipt Modal */}
      <OrderReceiptModal
        order={selectedReceiptOrder}
        onClose={() => setSelectedReceiptOrder(null)}
      />
    </div>
  );
};
