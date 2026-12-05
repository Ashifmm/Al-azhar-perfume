import React, { useState, useEffect, useRef } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  CheckCircle2,
  Truck,
  CreditCard,
  Banknote,
  ArrowLeft,
  MessageCircle,
  Printer,
  User,
  AlertCircle,
  Lock,
  RefreshCw
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { supabase } from '../lib/supabase';
import {
  INDIAN_STATES,
  getCustomUploadedImages,
  isDefaultPlaceholderImageUrl
} from '../data/storeDefaults';
import { ShippingAddress, ConfirmedOrder, PaymentMethodType } from '../types/perfume';
import { PerfumeBottleDisplay } from '../components/PerfumeBottleDisplay';
import { OrderReceiptModal } from '../components/OrderReceiptModal';
import { CustomerAuthCard } from '../components/CustomerAuthCard';

export const CheckoutPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const processedReturnRef = useRef<string | null>(null);
  const submitLockRef = useRef<boolean>(false);
  const pendingRazorpayOrderRef = useRef<{
    id: string;
    orderNumber: string;
    fingerprint: string;
  } | null>(null);

  const {
    perfumes,
    allPerfumesAdmin,
    isLoadingData,
    cart,
    subtotal,
    discountAmount,
    couponCode,
    couponError,
    applyCoupon,
    removeCoupon,
    clearCart,
    calculateOrderPricing,
    placeOrder,
    confirmRazorpayOrderPayment,
    fetchPaidOrderIfReady,
    formatINR,
    buildWhatsAppOrderConfirmUrl,
    getFormattedWhatsAppNumber,
    currentCustomer,
    paymentSettings,
    shippingPaymentSettings
  } = useStore();

  const isRazorpayEnabled = paymentSettings?.enable_razorpay !== false;
  const isCodEnabled = shippingPaymentSettings.cod_enabled;

  const [address, setAddress] = useState<ShippingAddress>({
    fullName: currentCustomer?.fullName || '',
    phone: currentCustomer?.phone || '',
    email: currentCustomer?.email || '',
    addressLine1: currentCustomer?.address || '',
    landmark: currentCustomer?.landmark || '',
    pinCode: currentCustomer?.pincode || '',
    city: currentCustomer?.city || '',
    state: currentCustomer?.state || 'Maharashtra'
  });

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>(() =>
    isRazorpayEnabled ? 'Razorpay' : 'COD'
  );

  const {
    prepaidDiscount,
    shippingFee: dynamicShippingFee,
    totalAmount: dynamicTotalAmount
  } = calculateOrderPricing(paymentMethod);
  const [couponInput, setCouponInput] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isConfirmingReturn, setIsConfirmingReturn] = useState(false);
  const [showSlowVerifyHint, setShowSlowVerifyHint] = useState(false);
  const [verificationError, setVerificationError] = useState<string | null>(null);
  const [verificationMeta, setVerificationMeta] = useState<{
    orderId: string;
    paymentId: string;
  } | null>(null);
  const [retryCounter, setRetryCounter] = useState(0);
  const [confirmedOrderState, setConfirmedOrderState] = useState<ConfirmedOrder | null>(null);
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [failedSummaryImgUrls, setFailedSummaryImgUrls] = useState<Record<string, boolean>>({});

  const catalogPool = allPerfumesAdmin.length > 0 ? allPerfumesAdmin : perfumes;

  // Keep latest callbacks in refs so StoreContext background refreshes never abort in-flight payment verification
  const confirmPaymentRef = useRef(confirmRazorpayOrderPayment);
  confirmPaymentRef.current = confirmRazorpayOrderPayment;
  const fetchPaidOrderRef = useRef(fetchPaidOrderIfReady);
  fetchPaidOrderRef.current = fetchPaidOrderIfReady;
  const clearCartRef = useRef(clearCart);
  clearCartRef.current = clearCart;
  const navigateRef = useRef(navigate);
  navigateRef.current = navigate;

  // Confirm Razorpay Payment Link callback return (?payment_success=true&order_id=...&razorpay_payment_id=...)
  useEffect(() => {
    const paymentSuccess = searchParams.get('payment_success');
    const returnedOrderId = searchParams.get('order_id') || '';
    const razorpayPaymentId = searchParams.get('razorpay_payment_id') || '';
    const paymentLinkId = searchParams.get('razorpay_payment_link_id') || '';
    const paymentLinkRefId = searchParams.get('razorpay_payment_link_reference_id') || '';
    const linkStatus = (searchParams.get('razorpay_payment_link_status') || '').toLowerCase();
    const razorpaySignature = searchParams.get('razorpay_signature') || '';

    if (paymentSuccess !== 'true' || !returnedOrderId) {
      return;
    }

    const returnKey = `${returnedOrderId}:${razorpayPaymentId}:${paymentLinkId}:${linkStatus}:r${retryCounter}`;
    if (processedReturnRef.current === returnKey) {
      return;
    }
    processedReturnRef.current = returnKey;

    if ((linkStatus && linkStatus !== 'paid') || (!razorpayPaymentId && !paymentLinkId)) {
      setIsConfirmingReturn(false);
      setVerificationError(null);
      setFormError('Payment was cancelled or incomplete. Your cart items are safe.');
      navigateRef.current('/checkout', { replace: true });
      return;
    }

    let cancelled = false;
    let completed = false;
    const verifyController = new AbortController();
    let timedOut = false;

    setIsConfirmingReturn(true);
    setVerificationError(null);
    setShowSlowVerifyHint(false);
    setVerificationMeta({
      orderId: returnedOrderId,
      paymentId: razorpayPaymentId
    });

    const slowHintTimer = window.setTimeout(() => {
      if (!cancelled) {
        setShowSlowVerifyHint(true);
      }
    }, 3500);

    const verifyTimeoutId = window.setTimeout(() => {
      timedOut = true;
      verifyController.abort();
    }, 7500);

    let expectedAmount: number | undefined;
    let cachedPendingOrder: ConfirmedOrder | null = null;
    try {
      const cachedRaw = sessionStorage.getItem(`al_azhar_pending_order_${returnedOrderId}`);
      if (cachedRaw) {
        cachedPendingOrder = JSON.parse(cachedRaw) as ConfirmedOrder;
        if (Number.isFinite(Number(cachedPendingOrder?.totalAmount))) {
          expectedAmount = Number(cachedPendingOrder.totalAmount);
        }
      }
    } catch {
      // ignore
    }

    (async () => {
      try {
        let accessToken = '';
        try {
          const sessRes = await Promise.race([
            supabase.auth.getSession(),
            new Promise<null>((resolve) => window.setTimeout(() => resolve(null), 800))
          ]);
          accessToken = sessRes?.data?.session?.access_token || '';
        } catch {
          accessToken = '';
        }

        const verifyRes = await fetch('/api/verify-payment', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {})
          },
          signal: verifyController.signal,
          body: JSON.stringify({
            orderId: returnedOrderId,
            paymentId: razorpayPaymentId,
            paymentLinkId,
            paymentLinkReferenceId: paymentLinkRefId,
            paymentLinkStatus: linkStatus,
            signature: razorpaySignature,
            expectedAmount,
            ...(cachedPendingOrder ? { orderPayload: cachedPendingOrder } : {})
          })
        });

        window.clearTimeout(verifyTimeoutId);

        const verifyData = (await verifyRes.json().catch(() => ({}))) as {
          verified?: boolean;
          paymentId?: string;
          amount?: number;
          serverSynced?: boolean;
          error?: string;
        };

        if (!verifyRes.ok || verifyData?.verified !== true || !verifyData?.paymentId) {
          // If server verification failed/5xx, check once whether webhook/DB already recorded Paid
          if (verifyRes.status >= 500) {
            const alreadyPaid = await fetchPaidOrderRef.current(returnedOrderId);
            if (!cancelled && alreadyPaid) {
              completed = true;
              setIsConfirmingReturn(false);
              setConfirmedOrderState(alreadyPaid);
              setVerificationError(null);
              setFormError(null);
              window.scrollTo(0, 0);
              navigateRef.current('/checkout', { replace: true });
              return;
            }
          }

          if (!cancelled) {
            completed = true;
            setIsConfirmingReturn(false);
            setVerificationError(
              verifyData?.error ||
                'Payment verification could not be confirmed automatically. If your amount was debited, you can retry verification or check My Orders.'
            );
          }
          return;
        }

        // Bound Supabase order confirmation to 5.5s so slow DB/auth never stalls the receipt
        let confirmed: ConfirmedOrder | null = null;
        try {
          confirmed = await Promise.race([
            confirmPaymentRef.current(returnedOrderId, verifyData.paymentId, {
              serverSynced: Boolean(verifyData.serverSynced)
            }),
            new Promise<null>((resolve) => window.setTimeout(() => resolve(null), 5500))
          ]);
        } catch {
          confirmed = null;
        }

        if (!confirmed && cachedPendingOrder) {
          confirmed = {
            ...cachedPendingOrder,
            paymentMethod: 'Razorpay',
            paymentStatus: 'Paid',
            orderStatus: 'Confirmed',
            paymentId: verifyData.paymentId
          };
          clearCartRef.current();
          try {
            sessionStorage.removeItem(`al_azhar_pending_order_${returnedOrderId}`);
          } catch {
            // ignore
          }
        }

        if (!confirmed) {
          // Minimal verified fallback receipt so a verified Razorpay payment never traps the user
          const fallbackTotal =
            typeof verifyData.amount === 'number' && verifyData.amount > 0
              ? Math.round(verifyData.amount / 100)
              : expectedAmount || 0;
          confirmed = {
            id: returnedOrderId,
            orderNumber:
              paymentLinkRefId ||
              `AZ-${returnedOrderId.replace(/[^a-zA-Z0-9]/g, '').slice(0, 6).toUpperCase()}`,
            createdAt: new Date().toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            }),
            customerName: 'Valued Patron',
            email: '',
            phone: '',
            shippingAddress: 'Saved to your Al Azhar Perfumes account',
            city: 'India',
            state: '',
            pincode: '',
            items: [],
            orderItems: [],
            subtotal: fallbackTotal,
            discountAmount: 0,
            couponCode: null,
            shippingFee: 0,
            totalAmount: fallbackTotal,
            paymentMethod: 'Razorpay',
            paymentStatus: 'Paid',
            paymentId: verifyData.paymentId,
            orderStatus: 'Confirmed'
          };
          clearCartRef.current();
        }

        if (cancelled) return;
        completed = true;
        setIsConfirmingReturn(false);
        setVerificationError(null);
        setConfirmedOrderState(confirmed);
        setFormError(null);
        window.scrollTo(0, 0);
        navigateRef.current('/checkout', { replace: true });
      } catch (err: any) {
        window.clearTimeout(verifyTimeoutId);
        if (cancelled && !timedOut) return;

        // Check if Supabase already has this order marked Paid via webhook/background sync
        const alreadyPaid = await fetchPaidOrderRef.current(returnedOrderId);
        if (!cancelled && alreadyPaid) {
          completed = true;
          setIsConfirmingReturn(false);
          setConfirmedOrderState(alreadyPaid);
          setVerificationError(null);
          setFormError(null);
          window.scrollTo(0, 0);
          navigateRef.current('/checkout', { replace: true });
          return;
        }

        if (!cancelled) {
          completed = true;
          setIsConfirmingReturn(false);
          setVerificationError(
            timedOut || err?.name === 'AbortError'
              ? 'Payment verification is taking longer than expected due to a network delay. Please tap Retry Verification or check My Orders to view your receipt.'
              : 'Unable to reach our verification service right now. Please tap Retry Verification or check My Orders.'
          );
        }
      } finally {
        window.clearTimeout(slowHintTimer);
        window.clearTimeout(verifyTimeoutId);
      }
    })();

    return () => {
      cancelled = true;
      window.clearTimeout(slowHintTimer);
      window.clearTimeout(verifyTimeoutId);
      verifyController.abort();
      if (!completed) {
        processedReturnRef.current = null;
      }
    };
  }, [searchParams, retryCounter]);

  // Keep selected paymentMethod synchronized with Admin payment gateway toggles
  useEffect(() => {
    if (!isRazorpayEnabled && isCodEnabled) {
      setPaymentMethod('COD');
    } else if (isRazorpayEnabled && !isCodEnabled) {
      setPaymentMethod('Razorpay');
    }
  }, [isRazorpayEnabled, isCodEnabled]);

  // Auto-fill contact & saved shipping address whenever currentCustomer signs in or loads
  useEffect(() => {
    if (currentCustomer) {
      setAddress((prev) => ({
        ...prev,
        fullName: prev.fullName || currentCustomer.fullName || '',
        email: prev.email || currentCustomer.email || '',
        phone: prev.phone || currentCustomer.phone || '',
        addressLine1: prev.addressLine1 || currentCustomer.address || '',
        landmark: prev.landmark || currentCustomer.landmark || '',
        city: prev.city || currentCustomer.city || '',
        state:
          prev.state && prev.state !== 'Maharashtra'
            ? prev.state
            : currentCustomer.state || prev.state || 'Maharashtra',
        pinCode: prev.pinCode || currentCustomer.pincode || ''
      }));
    }
  }, [currentCustomer]);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setAddress((prev) => ({ ...prev, [name]: value }));
  };

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await applyCoupon(couponInput);
    if (ok) {
      setCouponInput('');
    }
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitLockRef.current || isSubmitting) {
      return;
    }
    setFormError(null);

    if (!isRazorpayEnabled && !isCodEnabled) {
      setFormError('No payment method is currently active. Please contact concierge support.');
      return;
    }

    if (!address.fullName.trim() || address.fullName.trim().length < 2) {
      setFormError('Please enter your full name for delivery verification.');
      return;
    }
    const cleanedPhone = address.phone.replace(/\D/g, '');
    if (cleanedPhone.length < 10) {
      setFormError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (!address.addressLine1.trim()) {
      setFormError('Please enter your complete street address and building details.');
      return;
    }
    const cleanedPin = address.pinCode.replace(/\D/g, '');
    if (cleanedPin.length !== 6) {
      setFormError('Please enter a valid 6-digit Indian Postal PIN code.');
      return;
    }
    if (!address.city.trim()) {
      setFormError('Please enter your city or district.');
      return;
    }

    const normalizedAddress: ShippingAddress = {
      ...address,
      fullName: address.fullName.trim(),
      email: address.email.trim(),
      phone: cleanedPhone.slice(-10),
      pinCode: cleanedPin
    };

    if (!currentCustomer) {
      setFormError('Please sign in or create an account before placing your order.');
      return;
    }

    if (paymentMethod === 'COD') {
      if (!isCodEnabled) {
        setFormError('Cash on Delivery is currently disabled. Please select Online Payment.');
        return;
      }
      submitLockRef.current = true;
      setIsSubmitting(true);
      try {
        const order = await placeOrder(normalizedAddress, 'COD');
        setConfirmedOrderState(order);
        window.scrollTo(0, 0);
      } catch (err: any) {
        setFormError(err?.message || 'Unable to place your order. Please try again.');
      } finally {
        submitLockRef.current = false;
        setIsSubmitting(false);
      }
      return;
    }

    // Razorpay Hosted Payment Link Flow
    if (!isRazorpayEnabled) {
      setFormError('Online payment is currently disabled. Please select Cash on Delivery.');
      return;
    }

    submitLockRef.current = true;
    setIsSubmitting(true);

    const cleanPhone = String(normalizedAddress.phone || '')
      .replace(/\D/g, '')
      .slice(-10);
    const rawEmail = String(normalizedAddress.email || '').trim();
    const cleanEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail)
      ? rawEmail
      : 'order@alazharperfume.com';
    const cleanName = String(normalizedAddress.fullName || 'Customer').trim() || 'Customer';

    try {
      const cartFingerprint = `${dynamicTotalAmount}:${cleanPhone}:${cart
        .map((c) => `${c.perfume.id}:${c.selectedSize}:${c.quantity}`)
        .join('|')}`;
      const reusable =
        pendingRazorpayOrderRef.current?.fingerprint === cartFingerprint
          ? pendingRazorpayOrderRef.current
          : null;

      // 1. Record order in Supabase with payment_status: 'Pending' (preserving cart until paid)
      const pendingOrder = await placeOrder(normalizedAddress, 'Razorpay', {
        paymentStatus: 'Pending',
        orderStatus: 'Pending',
        skipClearCart: true,
        ...(reusable
          ? { existingOrderId: reusable.id, existingOrderNumber: reusable.orderNumber }
          : {})
      });

      pendingRazorpayOrderRef.current = {
        id: pendingOrder.id,
        orderNumber: pendingOrder.orderNumber,
        fingerprint: cartFingerprint
      };

      try {
        sessionStorage.setItem(
          `al_azhar_pending_order_${pendingOrder.id}`,
          JSON.stringify(pendingOrder)
        );
      } catch {
        // ignore storage errors
      }

      const callbackUrl = `${window.location.origin}/checkout?payment_success=true&order_id=${encodeURIComponent(
        pendingOrder.id
      )}`;

      // 2. Create official Razorpay Hosted Payment Link via serverless endpoint
      const linkResponse = await fetch('/api/create-payment-link', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify({
          amount: dynamicTotalAmount,
          customerName: cleanName,
          customerEmail: cleanEmail,
          customerPhone: cleanPhone,
          orderNumber: pendingOrder.orderNumber,
          orderId: pendingOrder.id,
          callbackUrl
        })
      });

      const linkData = (await linkResponse.json().catch(() => ({}))) as {
        paymentUrl?: string;
        short_url?: string;
        url?: string;
        payment_link?: string;
        paymentLinkId?: string;
        key_id?: string;
        razorpay_error?: string;
        error?: string;
      };

      const activeRazorpayKeyId = (
        linkData?.key_id ||
        import.meta.env?.VITE_RAZORPAY_KEY_ID ||
        ''
      ).trim();

      const resolvedPaymentUrl =
        linkData?.paymentUrl ||
        linkData?.short_url ||
        linkData?.url ||
        linkData?.payment_link ||
        '';

      if (!linkResponse.ok || !resolvedPaymentUrl) {
        submitLockRef.current = false;
        setIsSubmitting(false);
        const detailedError =
          linkData?.error ||
          linkData?.razorpay_error ||
          `Unable to create Razorpay payment link (HTTP ${linkResponse.status}). Please try again or choose Cash on Delivery.`;
        setFormError(
          activeRazorpayKeyId && !detailedError.includes(activeRazorpayKeyId)
            ? `${detailedError} (Key: ${activeRazorpayKeyId})`
            : detailedError
        );
        return;
      }

      const parsedPaymentUrl = new URL(resolvedPaymentUrl);
      const isTrustedRazorpayHost =
        parsedPaymentUrl.hostname === 'rzp.io' ||
        parsedPaymentUrl.hostname.endsWith('.razorpay.com');
      if (parsedPaymentUrl.protocol !== 'https:' || !isTrustedRazorpayHost) {
        submitLockRef.current = false;
        setIsSubmitting(false);
        setFormError('Invalid payment URL returned by Razorpay. Please try again.');
        return;
      }

      // 3. Redirect directly to Razorpay Hosted Payment page
      window.location.href = parsedPaymentUrl.toString();
    } catch (err: any) {
      submitLockRef.current = false;
      setIsSubmitting(false);
      setFormError(
        err?.message
          ? `Unable to start Razorpay payment: ${err.message}`
          : 'Unable to start Razorpay payment. Please try again or choose Cash on Delivery.'
      );
    }
  };

  const isReturningFromPayment =
    searchParams.get('payment_success') === 'true' && Boolean(searchParams.get('order_id'));

  // Loading state while verifying return redirect from Razorpay Hosted Payment page (strictly timeout-bounded)
  if (isConfirmingReturn || (isReturningFromPayment && !verificationError && !confirmedOrderState && !formError)) {
    return (
      <div className="bg-[#FAF9F6] min-h-[70vh] text-[#1A1513] flex flex-col items-center justify-center p-8 text-center space-y-4">
        <div className="w-10 h-10 rounded-full border-2 border-[#C5A059] border-t-transparent animate-spin" />
        <h1 className="font-serif-luxury text-3xl font-bold text-[#1A1513]">
          Confirming Your Royal Payment
        </h1>
        <p className="text-sm text-[#524E48] max-w-md">
          Verifying your Razorpay transaction and preparing your official order receipt...
        </p>
        {showSlowVerifyHint && (
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/orders"
              className="px-4 py-2 bg-white border border-[#C5A059] text-[#1A1513] text-xs font-semibold uppercase tracking-wider rounded hover:bg-[#F8F5EE] transition-colors"
            >
              Check My Orders
            </Link>
          </div>
        )}
      </div>
    );
  }

  // Non-blocking Payment Verification Recovery View (shown on timeout/error instead of hanging)
  if (verificationError && !confirmedOrderState) {
    const waSupportText = encodeURIComponent(
      `Assalamu Alaikum AL AZHAR PERFUMES,\nI completed a Razorpay payment and need confirmation help.\nOrder Ref: ${
        verificationMeta?.orderId || 'N/A'
      }\nPayment ID: ${verificationMeta?.paymentId || 'N/A'}`
    );
    const waSupportUrl = `https://wa.me/${getFormattedWhatsAppNumber()}?text=${waSupportText}`;

    return (
      <div className="bg-[#FAF9F6] min-h-[70vh] text-[#1A1513] py-14 px-4 sm:px-8 flex items-center justify-center">
        <div className="max-w-lg w-full bg-white border border-[#C5A059] rounded-lg p-7 sm:p-9 space-y-5 text-center luxury-shadow-lg">
          <div className="w-12 h-12 rounded-full bg-[#F8F5EE] border border-[#C5A059] flex items-center justify-center mx-auto">
            <AlertCircle className="w-6 h-6 text-[#9A752C]" />
          </div>
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#9A752C]">
              Payment Status Check
            </p>
            <h1 className="font-serif-luxury text-2xl sm:text-3xl font-bold text-[#1A1513]">
              Confirmation Delayed or Incomplete
            </h1>
            <p className="text-xs sm:text-sm text-[#524E48] leading-relaxed">
              {verificationError}
            </p>
          </div>

          {(verificationMeta?.orderId || verificationMeta?.paymentId) && (
            <div className="p-3.5 rounded bg-[#F8F5EE] border border-[#E6DCB8] text-xs text-left space-y-1">
              {verificationMeta?.orderId && (
                <p className="text-[#524E48]">
                  Order Ref:{' '}
                  <span className="font-mono-tabular font-semibold text-[#1A1513] break-all">
                    {verificationMeta.orderId}
                  </span>
                </p>
              )}
              {verificationMeta?.paymentId && (
                <p className="text-[#524E48]">
                  Razorpay Payment ID:{' '}
                  <span className="font-mono-tabular font-semibold text-[#9A752C] break-all">
                    {verificationMeta.paymentId}
                  </span>
                </p>
              )}
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-1">
            {isReturningFromPayment && (
              <button
                type="button"
                onClick={() => {
                  processedReturnRef.current = null;
                  setRetryCounter((c) => c + 1);
                }}
                className="px-5 py-3 bg-[#C5A059] hover:bg-[#B38E46] text-white font-semibold text-xs uppercase tracking-wider rounded flex items-center justify-center gap-2 transition-colors cursor-pointer luxury-shadow"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Retry Verification</span>
              </button>
            )}

            <Link
              to="/orders"
              className="px-5 py-3 bg-[#1A1513] hover:bg-[#2E2622] text-[#F3E5AB] border border-[#C5A059] font-semibold text-xs uppercase tracking-wider rounded flex items-center justify-center gap-2 transition-colors"
            >
              <User className="w-4 h-4 text-[#C5A059]" />
              <span>View My Orders</span>
            </Link>

            <a
              href={waSupportUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-3 bg-[#F8F5EE] hover:bg-[#EFE9DA] border border-[#E6DCB8] text-[#1A1513] font-semibold text-xs uppercase tracking-wider rounded flex items-center justify-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-[#9A752C]" />
              <span>WhatsApp Concierge</span>
            </a>
          </div>

          <button
            type="button"
            onClick={() => {
              setVerificationError(null);
              setFormError(null);
              navigate('/checkout', { replace: true });
            }}
            className="text-xs text-[#524E48] hover:text-[#1A1513] underline cursor-pointer pt-1"
          >
            Return to Checkout Form
          </button>
        </div>
      </div>
    );
  }

  // Order Success Confirmation View
  if (confirmedOrderState && (cart.length === 0 || confirmedOrderState.paymentStatus === 'Paid')) {
    const waConfirmUrl = buildWhatsAppOrderConfirmUrl(confirmedOrderState);
    const isCodOrder = confirmedOrderState.paymentMethod === 'COD';

    return (
      <div className="bg-[#FAF9F6] min-h-screen text-[#1A1513] py-14 px-4 sm:px-8">
        <div className="max-w-2xl mx-auto bg-white border border-[#C5A059] rounded-lg p-8 sm:p-10 space-y-6 luxury-shadow-lg">
          <div className="flex items-center gap-3 text-[#9A752C]">
            <CheckCircle2 className="w-8 h-8 shrink-0 text-emerald-700" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#9A752C]">
                Royal Dispatch Confirmed
              </p>
              <h1 className="font-serif-luxury text-3xl font-bold text-[#1A1513]">
                Order {confirmedOrderState.orderNumber} — Preparing Shipment
              </h1>
            </div>
          </div>

          <p className="text-sm text-[#524E48] leading-relaxed">
            Thank you, <strong className="text-[#1A1513]">{confirmedOrderState.customerName}</strong>. Your order has been recorded in our database and your flacons are being prepared for dispatch to{' '}
            <strong className="text-[#1A1513]">
              {confirmedOrderState.city} ({confirmedOrderState.pincode})
            </strong>.
          </p>

          {/* Order Metadata Summary */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 p-4 rounded bg-[#F8F5EE] border border-[#E6DCB8] text-xs">
            <div>
              <span className="text-[#524E48] block">Order ID</span>
              <span className="font-mono-tabular font-bold text-[#9A752C]">
                {confirmedOrderState.orderNumber}
              </span>
            </div>
            <div>
              <span className="text-[#524E48] block">Payment Mode</span>
              <span className="font-semibold text-[#1A1513] block">
                {isCodOrder ? 'Cash on Delivery (COD)' : 'Razorpay Online (Paid)'}
              </span>
              {confirmedOrderState.paymentId && (
                <span className="font-mono-tabular text-[11px] text-emerald-700 font-semibold block mt-0.5 break-all">
                  Payment ID: {confirmedOrderState.paymentId}
                </span>
              )}
            </div>
            <div>
              <span className="text-[#524E48] block">Total Amount</span>
              <span className="font-mono-tabular font-bold text-[#1A1513]">
                {formatINR(confirmedOrderState.totalAmount)}
              </span>
            </div>
          </div>

          {/* Itemized Receipt */}
          <div className="space-y-3 pt-2">
            <h2 className="font-serif-luxury text-lg font-bold text-[#1A1513]">
              Itemized Vault Receipt
            </h2>
            <div className="divide-y divide-[#E6DCB8] border-t border-b border-[#E6DCB8]">
              {confirmedOrderState.orderItems.map((item, idx) => {
                const liveProduct = catalogPool.find(
                  (p) =>
                    (item.productId && (p.id === item.productId || p.slug === item.productId)) ||
                    (item.sku && p.variants.some((v) => v.sku === item.sku)) ||
                    p.name.trim().toLowerCase() === item.productTitle.trim().toLowerCase()
                );
                const liveImgs = getCustomUploadedImages(liveProduct);
                const savedFallback =
                  item.imageUrl && !isDefaultPlaceholderImageUrl(item.imageUrl)
                    ? item.imageUrl
                    : '';
                const receiptImg = liveImgs[0] || savedFallback;
                const canShowReceiptImg =
                  Boolean(receiptImg) && !failedSummaryImgUrls[receiptImg];

                return (
                  <div
                    key={idx}
                    className="py-3 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-12 h-12 rounded overflow-hidden bg-[#F8F5EE] shrink-0 border border-[#E6DCB8]">
                        {canShowReceiptImg ? (
                          <img
                            key={receiptImg}
                            src={receiptImg}
                            alt={item.productTitle}
                            width={48}
                            height={48}
                            loading="eager"
                            decoding="sync"
                            onError={() =>
                              setFailedSummaryImgUrls((prev) => ({
                                ...prev,
                                [receiptImg]: true
                              }))
                            }
                            className="w-full h-full object-cover"
                          />
                        ) : isLoadingData && !receiptImg ? (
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
                        <p className="text-sm font-semibold text-[#1A1513] truncate">
                          {item.productTitle} ({item.sizeMl}ml) × {item.quantity}
                        </p>
                        {item.sku && (
                          <p className="text-[#524E48] font-mono-tabular">
                            SKU: {item.sku}
                          </p>
                        )}
                      </div>
                    </div>
                    <span className="font-mono-tabular text-[#9A752C] font-bold shrink-0">
                      {formatINR(item.price * item.quantity)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Delivery Address */}
          <div className="text-xs text-[#524E48] space-y-1">
            <p className="text-[#9A752C] uppercase tracking-wider font-semibold">
              Shipping Destination
            </p>
            <p className="text-[#1A1513] font-medium">
              {confirmedOrderState.shippingAddress}
            </p>
            <p>
              {confirmedOrderState.city}, {confirmedOrderState.state} —{' '}
              <span className="font-mono-tabular">{confirmedOrderState.pincode}</span>
            </p>
            <p className="font-mono-tabular">Mobile: +91 {confirmedOrderState.phone}</p>
          </div>

          {/* 1-Click Receipt Print/Download & WhatsApp Confirmation */}
          <div className="pt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setShowReceiptModal(true)}
              className="px-5 py-3.5 bg-[#F8F5EE] hover:bg-[#EFE9DA] border border-[#C5A059] text-[#1A1513] font-semibold text-xs uppercase tracking-wider rounded flex items-center gap-2 transition-colors cursor-pointer luxury-shadow"
            >
              <Printer className="w-4 h-4 text-[#9A752C]" />
              <span>Download / Print Receipt</span>
            </button>

            <a
              href={waConfirmUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-3.5 bg-[#C5A059] hover:bg-[#B38E46] text-white font-semibold text-xs uppercase tracking-wider rounded flex items-center gap-2 transition-colors luxury-shadow"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Confirm on WhatsApp</span>
            </a>

            <Link
              to="/orders"
              className="px-5 py-3.5 bg-white hover:bg-[#FAF9F6] border border-[#E6DCB8] text-[#1A1513] text-xs font-semibold uppercase tracking-wider rounded flex items-center gap-1.5 transition-colors"
            >
              <User className="w-4 h-4 text-[#9A752C]" />
              <span>View in My Orders</span>
            </Link>
          </div>
        </div>

        <OrderReceiptModal
          order={showReceiptModal ? confirmedOrderState : null}
          onClose={() => setShowReceiptModal(false)}
        />
      </div>
    );
  }

  // Empty cart state if user visits /checkout directly with no items
  if (cart.length === 0) {
    return (
      <div className="bg-[#FAF9F6] min-h-[70vh] text-[#1A1513] flex flex-col items-center justify-center p-8 text-center">
        <h1 className="font-serif-luxury text-3xl font-bold text-[#1A1513] mb-2">
          Your Royal Bag is Empty
        </h1>
        <p className="text-sm text-[#524E48] max-w-md mb-6">
          Select an Extrait de Parfum or Pure Dehn Al Oudh reserve before proceeding to checkout.
        </p>
        <Link
          to="/shop"
          className="px-7 py-3 bg-[#C5A059] text-white font-semibold text-xs uppercase tracking-wider rounded hover:bg-[#B38E46] transition-colors luxury-shadow"
        >
          Browse Collection
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-[#FAF9F6] min-h-screen text-[#1A1513] py-10 lg:py-14">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
        <div className="mb-8">
          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#524E48] hover:text-[#9A752C] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Fragrance Vault</span>
          </Link>
          <h1 className="font-serif-luxury text-3xl sm:text-4xl font-bold text-[#1A1513] mt-2">
            Royal Concierge Checkout
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Column: Require Login Gate OR Indian Address & Payment Form */}
          {!currentCustomer ? (
            <div className="lg:col-span-7 space-y-6">
              <div className="p-4 sm:p-5 rounded-lg bg-[#F8F5EE] border border-[#C5A059] flex items-start gap-3">
                <Lock className="w-5 h-5 text-[#9A752C] shrink-0 mt-0.5" />
                <div className="text-xs text-[#524E48] space-y-1">
                  <p className="font-semibold text-sm text-[#1A1513]">
                    Sign In Required to Place Your Order
                  </p>
                  <p>
                    Your shopping bag ({cart.reduce((a, b) => a + b.quantity, 0)} item
                    {cart.reduce((a, b) => a + b.quantity, 0) === 1 ? '' : 's'}) is safely preserved. Sign in with your email or 10-digit mobile number, or create a free account in seconds so your shipping details and order receipts are saved permanently.
                  </p>
                </div>
              </div>

              <CustomerAuthCard
                eyebrow="Step 1 · Account Verification"
                title="Sign In or Create a Free Account"
                subtitle="Sign in with your Email or 10-digit Mobile Number to unlock instant checkout and permanent order tracking."
                showCrest={false}
                showFooterShopLink={false}
              />
            </div>
          ) : (
            <form onSubmit={handleSubmitOrder} className="lg:col-span-7 space-y-8">
              <div className="p-4 rounded-lg bg-[#F8F5EE] border border-[#E6DCB8] flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 text-[#1A1513]">
                  <User className="w-4 h-4 text-[#9A752C]" />
                  <span>
                    Signed in as <strong>{currentCustomer.fullName}</strong> ({currentCustomer.email})
                  </span>
                </div>
                <span className="text-[#9A752C] font-medium">
                  Shipping address &amp; order saved to your account
                </span>
              </div>

              {formError && (
                <div className="p-4 rounded bg-red-50 border border-red-300 text-xs text-red-800 font-medium">
                  {formError}
                </div>
              )}

              {/* Step 1: Patron Contact & Indian Shipping Address */}
              <div className="bg-white border border-[#E6DCB8] rounded-lg p-6 sm:p-8 space-y-5 luxury-shadow">
                <div className="flex items-center justify-between pb-3 border-b border-[#E6DCB8]">
                  <h2 className="font-serif-luxury text-2xl font-bold text-[#1A1513]">
                    01. Delivery Destination (India)
                  </h2>
                  <span className="text-xs font-semibold text-[#9A752C] flex items-center gap-1.5">
                    <Truck className="w-4 h-4" />
                    Insured White-Glove Courier
                  </span>
                </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#524E48] mb-1.5">
                    Patron Full Name *
                  </label>
                  <input
                    type="text"
                    name="fullName"
                    required
                    value={address.fullName}
                    onChange={handleInputChange}
                    placeholder="e.g. Nawabzada Tariq Khan"
                    className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-3.5 py-2.5 text-sm text-[#1A1513] placeholder-[#524E48]/50 focus:outline-none focus:border-[#C5A059]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#524E48] mb-1.5">
                    Mobile Number (+91) *
                  </label>
                  <div className="flex">
                    <span className="inline-flex items-center px-3 bg-[#F8F5EE] border border-r-0 border-[#E6DCB8] rounded-l text-xs font-mono-tabular font-semibold text-[#9A752C]">
                      +91
                    </span>
                    <input
                      type="tel"
                      name="phone"
                      required
                      maxLength={10}
                      value={address.phone}
                      onChange={handleInputChange}
                      placeholder="8171540259"
                      className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded-r px-3.5 py-2.5 text-sm font-mono-tabular text-[#1A1513] placeholder-[#524E48]/50 focus:outline-none focus:border-[#C5A059]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#524E48] mb-1.5">
                    Email Address (For Invoice)
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={address.email}
                    onChange={handleInputChange}
                    placeholder="patron@domain.com"
                    className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-3.5 py-2.5 text-sm text-[#1A1513] placeholder-[#524E48]/50 focus:outline-none focus:border-[#C5A059]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#524E48] mb-1.5">
                    House / Flat No., Building Name & Street Address *
                  </label>
                  <input
                    type="text"
                    name="addressLine1"
                    required
                    value={address.addressLine1}
                    onChange={handleInputChange}
                    placeholder="e.g. Villa 14, Carmichael Road, Malabar Hill"
                    className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-3.5 py-2.5 text-sm text-[#1A1513] placeholder-[#524E48]/50 focus:outline-none focus:border-[#C5A059]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#524E48] mb-1.5">
                    Landmark (Optional)
                  </label>
                  <input
                    type="text"
                    name="landmark"
                    value={address.landmark}
                    onChange={handleInputChange}
                    placeholder="Near Taj Mahal Palace"
                    className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-3.5 py-2.5 text-sm text-[#1A1513] placeholder-[#524E48]/50 focus:outline-none focus:border-[#C5A059]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#524E48] mb-1.5">
                    6-Digit PIN Code *
                  </label>
                  <input
                    type="text"
                    name="pinCode"
                    required
                    maxLength={6}
                    value={address.pinCode}
                    onChange={handleInputChange}
                    placeholder="400001"
                    className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-3.5 py-2.5 text-sm font-mono-tabular text-[#1A1513] placeholder-[#524E48]/50 focus:outline-none focus:border-[#C5A059]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#524E48] mb-1.5">
                    City / District *
                  </label>
                  <input
                    type="text"
                    name="city"
                    required
                    value={address.city}
                    onChange={handleInputChange}
                    placeholder="Mumbai"
                    className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-3.5 py-2.5 text-sm text-[#1A1513] placeholder-[#524E48]/50 focus:outline-none focus:border-[#C5A059]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#524E48] mb-1.5">
                    State / Union Territory *
                  </label>
                  <select
                    name="state"
                    value={address.state}
                    onChange={handleInputChange}
                    className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-3.5 py-2.5 text-sm text-[#1A1513] focus:outline-none focus:border-[#C5A059]"
                  >
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Step 2: Payment Method Selection */}
            <div className="bg-white border border-[#E6DCB8] rounded-lg p-6 sm:p-8 space-y-5 luxury-shadow">
              <div className="pb-3 border-b border-[#E6DCB8]">
                <h2 className="font-serif-luxury text-2xl font-bold text-[#1A1513]">
                  02. Payment Preference
                </h2>
              </div>

              {!isRazorpayEnabled && !isCodEnabled ? (
                <div className="p-4 rounded bg-amber-50 border border-amber-300 text-xs text-amber-900 flex items-center gap-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0 text-amber-700" />
                  <span>
                    Checkout payment methods are temporarily unavailable. Please reach out via WhatsApp concierge to place your order.
                  </span>
                </div>
              ) : (
                <div
                  className={`grid grid-cols-1 ${
                    isRazorpayEnabled && isCodEnabled ? 'sm:grid-cols-2' : ''
                  } gap-4`}
                >
                  {isRazorpayEnabled && (
                    <button
                      type="button"
                      onClick={() => {
                        setPaymentMethod('Razorpay');
                        setFormError(null);
                      }}
                      className={`p-4 rounded border text-left transition-all cursor-pointer ${
                        paymentMethod === 'Razorpay'
                          ? 'bg-[#F8F5EE] border-[#C5A059] ring-1 ring-[#C5A059]/40'
                          : 'bg-[#FAF9F6] border-[#E6DCB8] hover:border-[#C5A059]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="text-sm font-semibold text-[#1A1513] flex items-center gap-2">
                          <CreditCard className="w-4 h-4 text-[#9A752C] shrink-0" />
                          <span>Pay Online (Razorpay)</span>
                        </span>
                        {shippingPaymentSettings.online_discount_enabled &&
                        shippingPaymentSettings.online_discount_value > 0 ? (
                          <span className="text-[11px] font-semibold text-emerald-700 shrink-0">
                            Save{' '}
                            {shippingPaymentSettings.online_discount_type === 'percentage'
                              ? `${shippingPaymentSettings.online_discount_value}%`
                              : formatINR(shippingPaymentSettings.online_discount_value)}{' '}
                            Prepaid
                          </span>
                        ) : (
                          <span className="text-[11px] font-semibold text-[#9A752C] shrink-0">
                            Priority Dispatch
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#524E48]">
                        UPI, Cards, Netbanking &amp; Wallets — Powered by Razorpay.
                        {shippingPaymentSettings.online_shipping_enabled &&
                        subtotal < shippingPaymentSettings.online_free_shipping_above
                          ? ` (${formatINR(shippingPaymentSettings.online_shipping_charge)} shipping · Free above ${formatINR(shippingPaymentSettings.online_free_shipping_above)})`
                          : ' (Complimentary Shipping)'}
                      </p>
                    </button>
                  )}

                  {isCodEnabled && (
                    <button
                      type="button"
                      onClick={() => {
                        setPaymentMethod('COD');
                        setFormError(null);
                      }}
                      className={`p-4 rounded border text-left transition-all cursor-pointer ${
                        paymentMethod === 'COD'
                          ? 'bg-[#F8F5EE] border-[#C5A059] ring-1 ring-[#C5A059]/40'
                          : 'bg-[#FAF9F6] border-[#E6DCB8] hover:border-[#C5A059]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="text-sm font-semibold text-[#1A1513] flex items-center gap-2">
                          <Banknote className="w-4 h-4 text-[#9A752C] shrink-0" />
                          <span>Cash on Delivery (COD)</span>
                        </span>
                        <span
                          className={`text-[11px] font-semibold shrink-0 ${
                            !shippingPaymentSettings.cod_shipping_enabled ||
                            subtotal >= shippingPaymentSettings.cod_free_shipping_above
                              ? 'text-emerald-700'
                              : 'text-[#9A752C]'
                          }`}
                        >
                          {!shippingPaymentSettings.cod_shipping_enabled ||
                          subtotal >= shippingPaymentSettings.cod_free_shipping_above
                            ? 'Free Delivery'
                            : `+${formatINR(shippingPaymentSettings.cod_shipping_charge)} Shipping`}
                        </span>
                      </div>
                      <p className="text-xs text-[#524E48]">
                        Pay in cash or via UPI at your doorstep upon receiving your sealed coffret.
                        {shippingPaymentSettings.cod_shipping_enabled &&
                          subtotal < shippingPaymentSettings.cod_free_shipping_above &&
                          ` (Free COD above ${formatINR(shippingPaymentSettings.cod_free_shipping_above)})`}
                      </p>
                    </button>
                  )}
                </div>
              )}

              {formError && (
                <div className="p-3.5 rounded bg-red-50 border border-red-300 text-xs text-red-800 font-medium flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-red-700" />
                  <span>{formError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting || (!isRazorpayEnabled && !isCodEnabled)}
                className="w-full py-4 px-6 bg-[#C5A059] hover:bg-[#B38E46] disabled:opacity-60 text-white font-semibold text-xs uppercase tracking-wider rounded transition-colors cursor-pointer luxury-shadow"
              >
                {isSubmitting
                  ? paymentMethod === 'COD'
                    ? 'Recording Order in Vault...'
                    : 'Redirecting to Razorpay Payment...'
                  : paymentMethod === 'COD'
                  ? `Place Cash on Delivery Order · ${formatINR(dynamicTotalAmount)}`
                  : `Place Order & Pay Online · ${formatINR(dynamicTotalAmount)}`}
              </button>
            </div>
          </form>
          )}

          {/* Right Column: Order Summary & Privilege Code */}
          <aside className="lg:col-span-5 bg-white border border-[#E6DCB8] rounded-lg p-6 sm:p-8 space-y-6 lg:sticky lg:top-28 luxury-shadow">
            <h2 className="font-serif-luxury text-2xl font-bold text-[#1A1513] pb-3 border-b border-[#E6DCB8]">
              Order Summary ({cart.reduce((a, b) => a + b.quantity, 0)} Flacons)
            </h2>

            <div className="space-y-4 max-h-80 overflow-y-auto pr-1">
              {cart.map((item) => {
                const liveProduct = catalogPool.find(
                  (p) =>
                    p.id === item.perfume.id ||
                    p.slug === item.perfume.slug ||
                    (item.variant?.sku && p.variants.some((v) => v.sku === item.variant.sku))
                );
                const resolvedProduct = liveProduct || item.perfume;
                const customImgs = getCustomUploadedImages(resolvedProduct);
                const primaryImg = customImgs[0] || '';
                const canShowImg = Boolean(primaryImg) && !failedSummaryImgUrls[primaryImg];

                return (
                  <div
                    key={`${item.perfume.id}-${item.selectedSize}`}
                    className="flex items-center gap-3.5"
                  >
                    <div className="w-16 h-16 rounded overflow-hidden bg-[#F8F5EE] shrink-0 border border-[#E6DCB8]">
                      {canShowImg ? (
                        <img
                          key={primaryImg}
                          src={primaryImg}
                          alt={resolvedProduct.name}
                          width={64}
                          height={64}
                          loading="eager"
                          decoding="sync"
                          onError={() =>
                            setFailedSummaryImgUrls((prev) => ({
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
                          perfumeName={resolvedProduct.name}
                          sizeMl={item.selectedSize}
                          mainCategory={resolvedProduct.mainCategory}
                          subCategory={resolvedProduct.subCategory || resolvedProduct.family}
                          productId={resolvedProduct.id}
                          keyNotes={resolvedProduct.keyNotes}
                          compact
                        />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-serif-luxury text-base font-bold text-[#1A1513] truncate">
                        {resolvedProduct.name}
                      </p>
                      <p className="text-xs text-[#524E48]">
                        {item.selectedSize} · Qty: {item.quantity} ·{' '}
                        <span className="font-mono-tabular">{item.variant.sku}</span>
                      </p>
                    </div>
                    <span className="font-mono-tabular text-sm text-[#1A1513] font-bold">
                      {formatINR(item.variant.price * item.quantity)}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Coupon Code Box */}
            <div className="pt-4 border-t border-[#E6DCB8]">
              {couponCode ? (
                <div className="flex items-center justify-between px-3.5 py-2.5 rounded bg-[#F8F5EE] border border-[#C5A059] text-xs">
                  <span className="text-[#9A752C] font-semibold">
                    Code <strong className="font-mono-tabular">{couponCode}</strong> Applied
                  </span>
                  <button
                    type="button"
                    onClick={removeCoupon}
                    className="text-[#524E48] hover:text-[#1A1513] underline cursor-pointer"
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
                    className="px-4 py-2 bg-[#F8F5EE] border border-[#C5A059] text-[#9A752C] text-xs font-semibold rounded hover:bg-[#EFE9DA] transition-colors cursor-pointer"
                  >
                    Apply
                  </button>
                </form>
              )}
              {couponError && (
                <p className="text-[11px] text-red-700 mt-1.5">{couponError}</p>
              )}
            </div>

            {/* Pricing Breakdown */}
            <div className="space-y-2 text-xs pt-4 border-t border-[#E6DCB8]">
              <div className="flex justify-between text-[#524E48]">
                <span>Subtotal</span>
                <span className="font-mono-tabular font-medium text-[#1A1513]">
                  {formatINR(subtotal)}
                </span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-[#9A752C] font-medium">
                  <span>Privilege Discount ({couponCode})</span>
                  <span className="font-mono-tabular">-{formatINR(discountAmount)}</span>
                </div>
              )}
              {paymentMethod === 'Razorpay' && prepaidDiscount > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>
                    Prepaid Discount (
                    {shippingPaymentSettings.online_discount_type === 'percentage'
                      ? `${shippingPaymentSettings.online_discount_value}%`
                      : `-${formatINR(prepaidDiscount)}`}
                    )
                  </span>
                  <span className="font-mono-tabular">-{formatINR(prepaidDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#524E48]">
                <span>Insured White-Glove Shipping</span>
                <span className="font-mono-tabular font-medium text-[#1A1513]">
                  {dynamicShippingFee === 0 ? 'Complimentary' : formatINR(dynamicShippingFee)}
                </span>
              </div>
              <div className="flex justify-between text-base font-bold text-[#1A1513] pt-3 border-t border-[#E6DCB8]">
                <span>Total Amount</span>
                <span className="font-mono-tabular text-lg text-[#9A752C]">
                  {formatINR(dynamicTotalAmount)}
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded bg-[#F8F5EE] border border-[#E6DCB8] flex items-center gap-2.5 text-xs text-[#524E48]">
              <ShieldCheck className="w-5 h-5 text-[#C5A059] shrink-0" />
              <span>
                Every order includes two complimentary 2ml Extrait sample vials from our Royal Reserve.
              </span>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};
