import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Sparkles,
  Package,
  TicketPercent,
  Settings,
  LogOut,
  Plus,
  Trash2,
  Edit3,
  Upload,
  Check,
  MessageCircle,
  ExternalLink,
  X,
  ShieldCheck,
  Search,
  Users,
  Printer,
  AlertTriangle
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  Perfume,
  FragranceFamily,
  GenderCategory,
  OrderStatus,
  SizeVariant,
  StoreSettings,
  ConfirmedOrder,
  CustomerProfile
} from '../types/perfume';
import { supabase } from '../lib/supabase';
import { ADMIN_SESSION_STORAGE_KEY } from './AdminLoginPage';
import { LuxuryImage } from '../components/LuxuryImage';
import { PerfumeBottleDisplay } from '../components/PerfumeBottleDisplay';
import { OrderReceiptModal } from '../components/OrderReceiptModal';

type AdminTab = 'overview' | 'perfumes' | 'orders' | 'customers' | 'coupons' | 'settings';

const FAMILIES: FragranceFamily[] = [
  'Woody & Oudh',
  'Fresh & Aquatic',
  'Amber & Oriental',
  'Floral & Musky',
  'Sweet & Gourmand'
];
const GENDERS: GenderCategory[] = ['Unisex', 'Men', 'Women'];
const LONGEVITIES: ('10-14 Hours' | '12-16 Hours' | '14+ Hours' | '18+ Hours')[] = [
  '10-14 Hours',
  '12-16 Hours',
  '14+ Hours',
  '18+ Hours'
];
const ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled'
];

export const AdminDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    allPerfumesAdmin,
    orders,
    customers,
    coupons,
    storeSettings,
    formatINR,
    savePerfumeAdmin,
    deletePerfumeAdmin,
    togglePerfumeFlagAdmin,
    updateOrderStatusAdmin,
    deleteOrderAdmin,
    deleteCustomerAdmin,
    saveCouponAdmin,
    toggleCouponAdmin,
    deleteCouponAdmin,
    saveStoreSettingsAdmin
  } = useStore();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [adminEmail, setAdminEmail] = useState<string>('');
  const [authChecked, setAuthChecked] = useState<boolean>(false);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  // Customer & Order Modals / Filters
  const [customerSearchQuery, setCustomerSearchQuery] = useState('');
  const [selectedReceiptOrder, setSelectedReceiptOrder] = useState<ConfirmedOrder | null>(null);
  const [customerToDelete, setCustomerToDelete] = useState<CustomerProfile | null>(null);
  const [orderToDelete, setOrderToDelete] = useState<ConfirmedOrder | null>(null);

  // Perfume Editor Modal State
  const [adminSearchQuery, setAdminSearchQuery] = useState('');
  const [isPerfumeModalOpen, setIsPerfumeModalOpen] = useState(false);
  const [editingPerfumeId, setEditingPerfumeId] = useState<string | null>(null);
  const [pTitle, setPTitle] = useState('');
  const [pSlug, setPSlug] = useState('');
  const [pFamily, setPFamily] = useState<FragranceFamily>('Woody & Oudh');
  const [pGender, setPGender] = useState<GenderCategory>('Unisex');
  const [pLongevity, setPLongevity] = useState<'10-14 Hours' | '12-16 Hours' | '14+ Hours' | '18+ Hours'>('12-16 Hours');
  const [pDescription, setPDescription] = useState('');
  const [pIsFeatured, setPIsFeatured] = useState(true);
  const [pIsBestseller, setPIsBestseller] = useState(false);
  const [pStatus, setPStatus] = useState<'active' | 'draft'>('active');
  const [pTopNotes, setPTopNotes] = useState('Kashmiri Saffron, Bergamot');
  const [pHeartNotes, setPHeartNotes] = useState('Aged Cambodian Oudh, Taif Rose');
  const [pBaseNotes, setPBaseNotes] = useState('Royal Ambergris, Mysore Sandalwood');
  const [pImages, setPImages] = useState<string[]>([]);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [pVariants, setPVariants] = useState<SizeVariant[]>([]);

  // Coupon Form State
  const [cCode, setCCode] = useState('');
  const [cType, setCType] = useState<'percentage' | 'fixed'>('percentage');
  const [cValue, setCValue] = useState<number>(10);
  const [cMinOrder, setCMinOrder] = useState<number>(999);
  const [cMaxDiscount, setCMaxDiscount] = useState<number>(2000);

  // Store Settings Form State
  const [settingsForm, setSettingsForm] = useState<StoreSettings>(storeSettings);

  useEffect(() => {
    setSettingsForm(storeSettings);
  }, [storeSettings]);

  // Standard Session Check: Redirect to /admin/login if unauthenticated
  useEffect(() => {
    const verifyAuth = async () => {
      const { data } = await supabase.auth.getSession();
      if (!data.session) {
        localStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
        navigate('/admin/login');
        return;
      }
      if (data.session.user?.email) {
        setAdminEmail(data.session.user.email);
      }
      setAuthChecked(true);
    };
    verifyAuth();
  }, [navigate]);

  const showToast = (msg: string) => {
    setStatusBanner(msg);
    setTimeout(() => setStatusBanner(null), 5000);
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    localStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
    navigate('/admin/login');
  };

  // Open Perfume Editor for Create or Edit
  const openCreatePerfumeModal = () => {
    setEditingPerfumeId(null);
    setPTitle('');
    setPSlug('');
    setPFamily('Woody & Oudh');
    setPGender('Unisex');
    setPLongevity('12-16 Hours');
    setPDescription(
      'Hand-blended Arabian Extrait de Parfum macerated with rare agarwood, saffron, and natural resins.'
    );
    setPIsFeatured(true);
    setPIsBestseller(false);
    setPStatus('active');
    setPTopNotes('Kashmiri Saffron, Black Cardamom');
    setPHeartNotes('Aged Cambodian Oudh, Taif Rose Otto');
    setPBaseNotes('Royal Ambergris, Mysore Sandalwood');
    setPImages(['/src/assets/bottles/bottle-50ml.png']);
    setPVariants([
      {
        size: '20ml',
        sizeMl: 20,
        price: 499,
        originalPrice: 699,
        stockQuantity: 35,
        sku: 'AZ-NEW-020',
        inStock: true,
        concentrationLabel: '20ml Travel Flacon · Extrait de Parfum'
      },
      {
        size: '50ml',
        sizeMl: 50,
        price: 999,
        originalPrice: 1399,
        stockQuantity: 45,
        sku: 'AZ-NEW-050',
        inStock: true,
        concentrationLabel: '50ml Signature Flacon · Extrait de Parfum'
      },
      {
        size: '100ml',
        sizeMl: 100,
        price: 1699,
        originalPrice: 2299,
        stockQuantity: 25,
        sku: 'AZ-NEW-100',
        inStock: true,
        concentrationLabel: '100ml Royal Reserve · Extrait de Parfum'
      }
    ]);
    setIsPerfumeModalOpen(true);
  };

  const openEditPerfumeModal = (perfume: Perfume) => {
    setEditingPerfumeId(perfume.id);
    setPTitle(perfume.name);
    setPSlug(perfume.slug);
    setPFamily(perfume.family);
    setPGender(perfume.gender);
    setPLongevity(perfume.longevity);
    setPDescription(perfume.story || perfume.shortDescription);
    setPIsFeatured(perfume.isFeatured);
    setPIsBestseller(perfume.isBestseller);
    setPStatus(perfume.status === 'draft' ? 'draft' : 'active');
    setPTopNotes(perfume.pyramid.top.map((n) => n.name).join(', '));
    setPHeartNotes(perfume.pyramid.heart.map((n) => n.name).join(', '));
    setPBaseNotes(perfume.pyramid.base.map((n) => n.name).join(', '));
    setPImages(perfume.images);
    setPVariants(
      perfume.variants.map((v) => ({
        ...v,
        sizeMl: v.sizeMl || (parseInt(v.size, 10) as 20 | 50 | 100) || 50
      }))
    );
    setIsPerfumeModalOpen(true);
  };

  const handleVariantChange = (
    idx: number,
    field: 'price' | 'originalPrice' | 'stockQuantity' | 'sku',
    val: string | number
  ) => {
    setPVariants((prev) =>
      prev.map((v, i) => (i === idx ? { ...v, [field]: val } : v))
    );
  };

  const handleImageFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const fileExt = file.name.split('.').pop() || 'jpg';
      const filePath = `perfumes/${Date.now()}-${Math.random().toString(36).slice(2)}.${fileExt}`;
      const { error: uploadError } = await supabase.storage
        .from('product-images')
        .upload(filePath, file, { upsert: true });

      if (uploadError) {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            setPImages((prev) => [reader.result as string, ...prev]);
            showToast('Image added to product gallery.');
          }
        };
        reader.readAsDataURL(file);
      } else {
        const { data: pubUrl } = supabase.storage
          .from('product-images')
          .getPublicUrl(filePath);
        if (pubUrl?.publicUrl) {
          setPImages((prev) => [pubUrl.publicUrl, ...prev]);
          showToast('Image uploaded successfully.');
        }
      }
    } finally {
      setUploadingImage(false);
    }
  };

  const handleAddImageUrl = () => {
    if (!newImageUrl.trim()) return;
    setPImages((prev) => [...prev, newImageUrl.trim()]);
    setNewImageUrl('');
  };

  const handleSavePerfumeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pTitle.trim()) return;

    const topArr = pTopNotes
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const heartArr = pHeartNotes
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const baseArr = pBaseNotes
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const res = await savePerfumeAdmin({
      id: editingPerfumeId || undefined,
      name: pTitle.trim(),
      slug:
        pSlug.trim() ||
        pTitle
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-'),
      family: pFamily,
      gender: pGender,
      longevity: pLongevity,
      story: pDescription,
      shortDescription: pDescription,
      isFeatured: pIsFeatured,
      isBestseller: pIsBestseller,
      status: pStatus,
      images: pImages,
      variants: pVariants,
      pyramid: {
        top: topArr.map((name) => ({
          name,
          origin: 'Select Harvest',
          description: 'Luminous opening note.'
        })),
        heart: heartArr.map((name) => ({
          name,
          origin: 'Royal Atelier Reserve',
          description: 'Rich heart accord.'
        })),
        base: baseArr.map((name) => ({
          name,
          origin: 'Aged Fixative Vault',
          description: 'Long-lasting foundation note.'
        }))
      }
    });

    setIsPerfumeModalOpen(false);
    showToast(res.message);
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cCode.trim()) return;
    const res = await saveCouponAdmin({
      code: cCode.trim().toUpperCase(),
      discount_type: cType,
      discount_value: Number(cValue),
      min_order_value: Number(cMinOrder),
      max_discount: Number(cMaxDiscount),
      is_active: true
    });
    if (res.ok) {
      setCCode('');
      showToast(res.message);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await saveStoreSettingsAdmin(settingsForm);
    showToast(res.message);
  };

  // Dashboard Metrics
  const totalSalesAmount = orders
    .filter((o) => o.orderStatus !== 'Cancelled')
    .reduce((acc, o) => acc + Number(o.totalAmount || 0), 0);
  const totalOrdersCount = orders.length;
  const livePerfumesCount = allPerfumesAdmin.filter((p) => p.status === 'active').length;
  const pendingShipmentsCount = orders.filter(
    (o) => o.orderStatus === 'Pending' || o.orderStatus === 'Processing'
  ).length;

  if (!authChecked) {
    return (
      <div className="bg-[#FAF9F6] min-h-[75vh] flex items-center justify-center text-xs uppercase tracking-widest text-[#9A752C]">
        Verifying Executive Session...
      </div>
    );
  }

  return (
    <div className="bg-[#FAF9F6] min-h-screen text-[#1A1513] py-8 lg:py-12">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 space-y-8">
        {/* Top Executive Bar */}
        <div className="bg-white border border-[#E6DCB8] rounded-lg p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 luxury-shadow">
          <div>
            <p className="text-xs font-semibold text-[#9A752C] uppercase tracking-widest">
              Executive Command Suite
            </p>
            <h1 className="font-serif-luxury text-3xl font-bold text-[#1A1513] mt-1">
              {storeSettings.store_name} — Admin Portal
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/shop"
              className="px-4 py-2 bg-[#F8F5EE] hover:bg-[#EFE9DA] border border-[#E6DCB8] rounded text-xs font-semibold text-[#1A1513] flex items-center gap-1.5 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5 text-[#9A752C]" />
              <span>View Storefront</span>
            </Link>

            <button
              type="button"
              onClick={handleSignOut}
              className="px-4 py-2 bg-white hover:bg-red-50 border border-[#E6DCB8] rounded text-xs font-semibold text-red-700 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out{adminEmail ? ` (${adminEmail.split('@')[0]})` : ''}</span>
            </button>
          </div>
        </div>

        {statusBanner && (
          <div className="p-4 rounded-lg bg-[#F8F5EE] border border-[#C5A059] text-xs font-semibold text-[#1A1513] flex items-center justify-between luxury-shadow">
            <span className="flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>{statusBanner}</span>
            </span>
            <button onClick={() => setStatusBanner(null)} className="text-[#524E48]">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Active Operational Navigation Tabs Only */}
        <div className="flex items-center gap-1.5 p-1.5 bg-white border border-[#E6DCB8] rounded-lg overflow-x-auto luxury-shadow">
          {[
            { id: 'overview', label: 'Overview', icon: LayoutDashboard },
            { id: 'perfumes', label: `Perfumes (${allPerfumesAdmin.length})`, icon: Sparkles },
            { id: 'orders', label: `Orders (${orders.length})`, icon: Package },
            { id: 'customers', label: `Customers (${customers.length})`, icon: Users },
            { id: 'coupons', label: `Coupons (${coupons.length})`, icon: TicketPercent },
            { id: 'settings', label: 'Store Settings', icon: Settings }
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as AdminTab)}
                className={`px-4 py-2.5 rounded text-xs font-semibold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#C5A059] text-white shadow-xs'
                    : 'text-[#524E48] hover:text-[#1A1513] hover:bg-[#FAF9F6]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* =================================================================== */}
        {/* TAB 1: DASHBOARD OVERVIEW */}
        {/* =================================================================== */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* 4 Executive Metric Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white border border-[#E6DCB8] rounded-lg p-6 luxury-shadow">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#524E48]">
                  Total Sales Revenue
                </p>
                <p className="font-mono-tabular text-3xl font-bold text-[#9A752C] mt-2">
                  {formatINR(totalSalesAmount)}
                </p>
                <p className="text-xs text-[#524E48] mt-1">
                  Excludes cancelled orders
                </p>
              </div>

              <div className="bg-white border border-[#E6DCB8] rounded-lg p-6 luxury-shadow">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#524E48]">
                  Total Orders
                </p>
                <p className="font-mono-tabular text-3xl font-bold text-[#1A1513] mt-2">
                  {totalOrdersCount}
                </p>
                <p className="text-xs text-[#524E48] mt-1">
                  COD &amp; Razorpay combined
                </p>
              </div>

              <div className="bg-white border border-[#E6DCB8] rounded-lg p-6 luxury-shadow">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#524E48]">
                  Active Perfumes
                </p>
                <p className="font-mono-tabular text-3xl font-bold text-[#1A1513] mt-2">
                  {livePerfumesCount}
                </p>
                <p className="text-xs text-[#524E48] mt-1">
                  Active with 20ml / 50ml / 100ml variants
                </p>
              </div>

              <div className="bg-white border border-[#E6DCB8] rounded-lg p-6 luxury-shadow">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#524E48]">
                  Pending Shipments
                </p>
                <p className="font-mono-tabular text-3xl font-bold text-amber-700 mt-2">
                  {pendingShipmentsCount}
                </p>
                <p className="text-xs text-[#524E48] mt-1">
                  Awaiting dispatch confirmation
                </p>
              </div>
            </div>

            {/* Recent Orders Table */}
            <div className="bg-white border border-[#E6DCB8] rounded-lg p-6 space-y-4 luxury-shadow">
              <div className="flex items-center justify-between">
                <h2 className="font-serif-luxury text-2xl font-bold text-[#1A1513]">
                  Recent Patron Orders
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('orders')}
                  className="text-xs font-semibold text-[#9A752C] hover:underline cursor-pointer"
                >
                  Manage All Orders →
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#E6DCB8] text-[#524E48] uppercase">
                      <th className="py-3 px-3">Order ID</th>
                      <th className="py-3 px-3">Customer</th>
                      <th className="py-3 px-3">Items</th>
                      <th className="py-3 px-3">Total</th>
                      <th className="py-3 px-3">Payment</th>
                      <th className="py-3 px-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E6DCB8]">
                    {orders.slice(0, 8).map((o) => (
                      <tr key={o.id} className="hover:bg-[#FAF9F6]">
                        <td className="py-3 px-3 font-mono-tabular font-bold text-[#9A752C]">
                          {o.orderNumber}
                        </td>
                        <td className="py-3 px-3">
                          <p className="font-semibold text-[#1A1513]">{o.customerName}</p>
                          <p className="text-[#524E48]">
                            {o.city} · +91 {o.phone}
                          </p>
                        </td>
                        <td className="py-3 px-3 text-[#524E48]">
                          {o.orderItems
                            .map((i) => `${i.productTitle} (${i.sizeMl}ml × ${i.quantity})`)
                            .join(', ')}
                        </td>
                        <td className="py-3 px-3 font-mono-tabular font-bold text-[#1A1513]">
                          {formatINR(o.totalAmount)}
                        </td>
                        <td className="py-3 px-3 font-medium text-[#1A1513]">
                          {o.paymentMethod}
                        </td>
                        <td className="py-3 px-3">
                          <select
                            value={o.orderStatus}
                            onChange={(e) =>
                              updateOrderStatusAdmin(o.id, e.target.value as OrderStatus)
                            }
                            className="bg-[#F8F5EE] border border-[#C5A059] rounded px-2.5 py-1 text-xs font-semibold text-[#1A1513]"
                          >
                            {ORDER_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* TAB 2: PERFUME MANAGEMENT (CRUD) */}
        {/* =================================================================== */}
        {activeTab === 'perfumes' && (
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white border border-[#E6DCB8] rounded-lg p-6 luxury-shadow">
              <div>
                <h2 className="font-serif-luxury text-2xl font-bold text-[#1A1513]">
                  Perfume Vault &amp; Variant Inventory ({allPerfumesAdmin.length} Scents)
                </h2>
                <p className="text-xs text-[#524E48] mt-1">
                  Manage fragrance profiles, Top/Heart/Base olfactory notes, and 20ml (₹499) / 50ml (₹999) / 100ml (₹1,699) pricing.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative">
                  <Search className="w-4 h-4 text-[#9A752C] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={adminSearchQuery}
                    onChange={(e) => setAdminSearchQuery(e.target.value)}
                    placeholder="Filter 83 perfumes..."
                    className="bg-[#FAF9F6] border border-[#E6DCB8] rounded pl-9 pr-3 py-2 text-xs text-[#1A1513] focus:outline-none focus:border-[#C5A059]"
                  />
                </div>
                <button
                  type="button"
                  onClick={openCreatePerfumeModal}
                  className="px-5 py-2.5 bg-[#C5A059] hover:bg-[#B38E46] text-white font-semibold text-xs uppercase tracking-wider rounded flex items-center gap-2 cursor-pointer luxury-shadow shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add New Perfume</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {allPerfumesAdmin
                .filter((p) => {
                  const q = adminSearchQuery.trim().toLowerCase();
                  if (!q) return true;
                  return (
                    p.name.toLowerCase().includes(q) ||
                    p.family.toLowerCase().includes(q) ||
                    p.subtitle.toLowerCase().includes(q)
                  );
                })
                .map((perfume) => (
                <div
                  key={perfume.id}
                  className="bg-white border border-[#E6DCB8] rounded-lg p-5 flex flex-col justify-between gap-4 luxury-shadow"
                >
                  <div className="flex gap-4">
                    <div className="w-24 h-24 rounded overflow-hidden bg-[#F8F5EE] border border-[#E6DCB8] shrink-0">
                      <PerfumeBottleDisplay
                        perfumeName={perfume.name}
                        sizeMl={50}
                        compact
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-serif-luxury text-xl font-bold text-[#1A1513] truncate">
                            {perfume.name}
                          </h3>
                          <p className="text-xs text-[#524E48]">
                            {perfume.family} · {perfume.gender} · {perfume.longevity}
                          </p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => openEditPerfumeModal(perfume)}
                            className="p-2 text-[#9A752C] hover:bg-[#F8F5EE] rounded cursor-pointer"
                            title="Edit Perfume"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deletePerfumeAdmin(perfume.id)}
                            className="p-2 text-red-700 hover:bg-red-50 rounded cursor-pointer"
                            title="Delete Perfume"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Variants Summary */}
                      <div className="mt-3 grid grid-cols-3 gap-2">
                        {perfume.variants.map((v) => (
                          <div
                            key={v.size}
                            className="p-2 rounded bg-[#FAF9F6] border border-[#E6DCB8] text-[11px]"
                          >
                            <span className="font-bold text-[#1A1513] block">{v.size}</span>
                            <span className="font-mono-tabular text-[#9A752C] font-semibold">
                              {formatINR(v.price)}
                            </span>
                            <span className="block text-[10px] text-[#524E48] font-mono-tabular">
                              Stock: {v.stockQuantity}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Quick Toggles */}
                  <div className="pt-3 border-t border-[#E6DCB8] flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          togglePerfumeFlagAdmin(
                            perfume.id,
                            'status',
                            perfume.status === 'active' ? 'draft' : 'active'
                          )
                        }
                        className={`px-3 py-1 rounded font-semibold cursor-pointer ${
                          perfume.status === 'active'
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-300'
                            : 'bg-stone-100 text-stone-600 border border-stone-300'
                        }`}
                      >
                        {perfume.status === 'active' ? 'Active' : 'Draft'}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          togglePerfumeFlagAdmin(perfume.id, 'isBestseller', !perfume.isBestseller)
                        }
                        className={`px-3 py-1 rounded font-semibold cursor-pointer ${
                          perfume.isBestseller
                            ? 'bg-[#F8F5EE] text-[#9A752C] border border-[#C5A059]'
                            : 'bg-[#FAF9F6] text-[#524E48] border border-[#E6DCB8]'
                        }`}
                      >
                        {perfume.isBestseller ? '★ Bestseller' : 'Bestseller'}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          togglePerfumeFlagAdmin(perfume.id, 'isFeatured', !perfume.isFeatured)
                        }
                        className={`px-3 py-1 rounded font-semibold cursor-pointer ${
                          perfume.isFeatured
                            ? 'bg-[#F8F5EE] text-[#9A752C] border border-[#C5A059]'
                            : 'bg-[#FAF9F6] text-[#524E48] border border-[#E6DCB8]'
                        }`}
                      >
                        {perfume.isFeatured ? '✦ Featured' : 'Featured'}
                      </button>
                    </div>

                    <span className="text-[11px] text-[#524E48] truncate">
                      Top: {perfume.pyramid.top.map((n) => n.name).join(', ')}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* TAB 3: ORDER MANAGEMENT */}
        {/* =================================================================== */}
        {activeTab === 'orders' && (
          <div className="space-y-6">
            <div className="bg-white border border-[#E6DCB8] rounded-lg p-6 luxury-shadow">
              <h2 className="font-serif-luxury text-2xl font-bold text-[#1A1513]">
                Order Fulfillment &amp; Dispatch Ledger
              </h2>
              <p className="text-xs text-[#524E48] mt-1">
                Update order status from Pending → Processing → Shipped → Delivered or Cancelled.
              </p>
            </div>

            <div className="space-y-4">
              {orders.map((order) => {
                const customerWaUrl = `https://wa.me/91${order.phone.replace(/\D/g, '').slice(-10)}?text=${encodeURIComponent(
                  `Salam ${order.customerName}, your AL AZHAR PERFUMES Order ${order.orderNumber} status is now: ${order.orderStatus}. Total: ${formatINR(order.totalAmount)}.`
                )}`;
                return (
                  <div
                    key={order.id}
                    className="bg-white border border-[#E6DCB8] rounded-lg p-6 space-y-4 luxury-shadow"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E6DCB8]">
                      <div>
                        <div className="flex items-center gap-3">
                          <span className="font-mono-tabular text-lg font-bold text-[#9A752C]">
                            {order.orderNumber}
                          </span>
                          <span className="text-xs text-[#524E48]">· {order.createdAt}</span>
                          <span className="text-xs font-semibold px-2.5 py-0.5 rounded bg-[#F8F5EE] border border-[#E6DCB8] text-[#1A1513]">
                            {order.paymentMethod} ({order.paymentStatus})
                          </span>
                        </div>
                        <p className="font-serif-luxury text-xl font-bold text-[#1A1513] mt-1">
                          {order.customerName} ·{' '}
                          <span className="font-mono-tabular text-sm font-normal text-[#524E48]">
                            +91 {order.phone}
                          </span>
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5">
                        <select
                          value={order.orderStatus}
                          onChange={(e) =>
                            updateOrderStatusAdmin(order.id, e.target.value as OrderStatus)
                          }
                          className="bg-[#F8F5EE] border border-[#C5A059] rounded px-3.5 py-2 text-xs font-semibold text-[#1A1513] cursor-pointer"
                        >
                          {ORDER_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              Status: {st}
                            </option>
                          ))}
                        </select>

                        <button
                          type="button"
                          onClick={() => setSelectedReceiptOrder(order)}
                          className="px-3.5 py-2 bg-[#F8F5EE] hover:bg-[#EFE9DA] border border-[#C5A059] text-[#1A1513] text-xs font-semibold rounded flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Printer className="w-3.5 h-3.5 text-[#9A752C]" />
                          <span>Download / Print Receipt</span>
                        </button>

                        <a
                          href={customerWaUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3.5 py-2 bg-[#C5A059] hover:bg-[#B38E46] text-white text-xs font-semibold rounded flex items-center gap-1.5"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>WhatsApp Customer</span>
                        </a>

                        <button
                          type="button"
                          onClick={() => setOrderToDelete(order)}
                          className="p-2 text-red-700 hover:bg-red-50 border border-red-200 rounded transition-colors cursor-pointer"
                          title="Delete Order Record"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
                      <div>
                        <p className="font-semibold uppercase tracking-wider text-[#9A752C] mb-1.5">
                          Shipping Address
                        </p>
                        <p className="text-[#1A1513] font-medium">{order.shippingAddress}</p>
                        <p className="text-[#524E48]">
                          {order.city}, {order.state} —{' '}
                          <span className="font-mono-tabular font-semibold">{order.pincode}</span>
                        </p>
                        {order.email && <p className="text-[#524E48] mt-1">Email: {order.email}</p>}
                      </div>

                      <div>
                        <p className="font-semibold uppercase tracking-wider text-[#9A752C] mb-1.5">
                          Ordered Variants
                        </p>
                        <div className="space-y-1.5">
                          {order.orderItems.map((item, idx) => (
                            <div key={idx} className="flex justify-between text-[#1A1513]">
                              <span>
                                {item.productTitle} ({item.sizeMl}ml) × {item.quantity}
                              </span>
                              <span className="font-mono-tabular font-semibold">
                                {formatINR(item.price * item.quantity)}
                              </span>
                            </div>
                          ))}
                          <div className="pt-2 border-t border-[#E6DCB8] flex justify-between font-bold text-sm text-[#9A752C]">
                            <span>Order Total</span>
                            <span className="font-mono-tabular">{formatINR(order.totalAmount)}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* TAB 4: CUSTOMERS MANAGEMENT & DELETE CONTROL */}
        {/* =================================================================== */}
        {activeTab === 'customers' && (
          <div className="space-y-6">
            <div className="bg-white border border-[#E6DCB8] rounded-lg p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 luxury-shadow">
              <div>
                <h2 className="font-serif-luxury text-2xl font-bold text-[#1A1513]">
                  Patron Directory &amp; Customer Control ({customers.length})
                </h2>
                <p className="text-xs text-[#524E48] mt-1">
                  View registered patrons and checkout customers, track lifetime spend, or permanently delete spam/test records.
                </p>
              </div>

              <div className="relative w-full md:w-80">
                <Search className="w-4 h-4 text-[#9A752C] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={customerSearchQuery}
                  onChange={(e) => setCustomerSearchQuery(e.target.value)}
                  placeholder="Search by Name, Email, or Phone..."
                  className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded pl-10 pr-3.5 py-2.5 text-xs text-[#1A1513] focus:outline-none focus:border-[#C5A059]"
                />
              </div>
            </div>

            <div className="bg-white border border-[#E6DCB8] rounded-lg overflow-hidden luxury-shadow">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#F8F5EE] border-b border-[#E6DCB8] text-[#524E48] uppercase tracking-wider">
                      <th className="py-3.5 px-4">Full Name</th>
                      <th className="py-3.5 px-4">Email Address</th>
                      <th className="py-3.5 px-4">Phone Number</th>
                      <th className="py-3.5 px-4">Joined Date</th>
                      <th className="py-3.5 px-4 text-center">Total Orders</th>
                      <th className="py-3.5 px-4 text-right">Total Spend (₹)</th>
                      <th className="py-3.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E6DCB8]">
                    {customers
                      .filter((cust) => {
                        const q = customerSearchQuery.trim().toLowerCase();
                        if (!q) return true;
                        return (
                          cust.fullName.toLowerCase().includes(q) ||
                          cust.email.toLowerCase().includes(q) ||
                          cust.phone.toLowerCase().includes(q)
                        );
                      })
                      .map((cust) => {
                        const cleanEmail = cust.email.trim().toLowerCase();
                        const cleanPhone = cust.phone.replace(/\D/g, '').slice(-10);
                        const customerOrders = orders.filter((o) => {
                          const oEmail = (o.email || '').trim().toLowerCase();
                          const oPhone = (o.phone || '').replace(/\D/g, '').slice(-10);
                          return (
                            (cleanEmail && oEmail === cleanEmail) ||
                            (cleanPhone && oPhone === cleanPhone)
                          );
                        });
                        const totalSpend = customerOrders
                          .filter((o) => o.orderStatus !== 'Cancelled')
                          .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);

                        return (
                          <tr key={cust.id} className="hover:bg-[#FAF9F6] transition-colors">
                            <td className="py-3.5 px-4">
                              <span className="font-serif-luxury text-base font-bold text-[#1A1513] block">
                                {cust.fullName}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-[#524E48]">{cust.email}</td>
                            <td className="py-3.5 px-4 font-mono-tabular text-[#1A1513]">
                              {cust.phone ? `+91 ${cust.phone}` : '—'}
                            </td>
                            <td className="py-3.5 px-4 text-[#524E48]">{cust.createdAt}</td>
                            <td className="py-3.5 px-4 text-center font-mono-tabular font-bold text-[#1A1513]">
                              {customerOrders.length}
                            </td>
                            <td className="py-3.5 px-4 text-right font-mono-tabular font-bold text-[#9A752C]">
                              {formatINR(totalSpend)}
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              <button
                                type="button"
                                onClick={() => setCustomerToDelete(cust)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 font-semibold text-xs transition-colors cursor-pointer"
                                title="Delete Customer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Delete</span>
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* TAB 4: COUPONS & OFFERS PANEL */}
        {/* =================================================================== */}
        {activeTab === 'coupons' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Create Coupon Form */}
            <form
              onSubmit={handleCreateCoupon}
              className="lg:col-span-5 bg-white border border-[#E6DCB8] rounded-lg p-6 space-y-4 luxury-shadow"
            >
              <h2 className="font-serif-luxury text-2xl font-bold text-[#1A1513] pb-3 border-b border-[#E6DCB8]">
                Create Privilege Coupon
              </h2>

              <div>
                <label className="block text-xs font-medium text-[#524E48] mb-1">
                  Coupon Code *
                </label>
                <input
                  type="text"
                  required
                  value={cCode}
                  onChange={(e) => setCCode(e.target.value.toUpperCase())}
                  placeholder="e.g. WELCOME10 or ROYAL200"
                  className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-3.5 py-2 text-sm font-mono-tabular text-[#1A1513] uppercase focus:outline-none focus:border-[#C5A059]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#524E48] mb-1">
                    Discount Type
                  </label>
                  <select
                    value={cType}
                    onChange={(e) => setCType(e.target.value as 'percentage' | 'fixed')}
                    className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-3 py-2 text-xs text-[#1A1513]"
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed INR (₹)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#524E48] mb-1">
                    Discount Value ({cType === 'percentage' ? '%' : '₹'})
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={cValue}
                    onChange={(e) => setCValue(Number(e.target.value))}
                    className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-3 py-2 text-sm font-mono-tabular text-[#1A1513]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#524E48] mb-1">
                    Min. Order Value (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={cMinOrder}
                    onChange={(e) => setCMinOrder(Number(e.target.value))}
                    className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-3 py-2 text-sm font-mono-tabular text-[#1A1513]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#524E48] mb-1">
                    Max Discount Cap (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={cMaxDiscount}
                    onChange={(e) => setCMaxDiscount(Number(e.target.value))}
                    className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-3 py-2 text-sm font-mono-tabular text-[#1A1513]"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-[#C5A059] hover:bg-[#B38E46] text-white font-semibold text-xs uppercase tracking-wider rounded cursor-pointer luxury-shadow"
              >
                Save Coupon
              </button>
            </form>

            {/* Active Coupons List */}
            <div className="lg:col-span-7 bg-white border border-[#E6DCB8] rounded-lg p-6 space-y-4 luxury-shadow">
              <h2 className="font-serif-luxury text-2xl font-bold text-[#1A1513] pb-3 border-b border-[#E6DCB8]">
                Configured Coupons ({coupons.length})
              </h2>

              <div className="space-y-3">
                {coupons.map((c) => (
                  <div
                    key={c.id}
                    className="p-4 rounded bg-[#FAF9F6] border border-[#E6DCB8] flex flex-wrap items-center justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono-tabular text-base font-bold text-[#9A752C]">
                          {c.code}
                        </span>
                        <span className="text-xs font-semibold text-[#1A1513]">
                          {c.discount_type === 'percentage'
                            ? `${c.discount_value}% OFF`
                            : `₹${c.discount_value} FLAT OFF`}
                        </span>
                      </div>
                      <p className="text-xs text-[#524E48] mt-0.5 font-mono-tabular">
                        Min Order: {formatINR(c.min_order_value)} · Max Cap: {formatINR(c.max_discount)}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleCouponAdmin(c.id, !c.is_active)}
                        className={`px-3 py-1.5 rounded text-xs font-semibold cursor-pointer ${
                          c.is_active
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-300'
                            : 'bg-stone-200 text-stone-600'
                        }`}
                      >
                        {c.is_active ? 'Active' : 'Paused'}
                      </button>

                      <button
                        type="button"
                        onClick={() => deleteCouponAdmin(c.id)}
                        className="p-2 text-red-700 hover:bg-red-50 rounded cursor-pointer"
                        title="Delete Coupon"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* TAB 5: STORE SETTINGS PANEL */}
        {/* =================================================================== */}
        {activeTab === 'settings' && (
          <div className="max-w-2xl space-y-6">
            <form
              onSubmit={handleSaveSettings}
              className="bg-white border border-[#E6DCB8] rounded-lg p-6 sm:p-8 space-y-5 luxury-shadow"
            >
              <div className="pb-3 border-b border-[#E6DCB8]">
                <h2 className="font-serif-luxury text-2xl font-bold text-[#1A1513]">
                  Global Storefront &amp; Concierge Settings
                </h2>
                <p className="text-xs text-[#524E48] mt-1">
                  Changes update your storefront header, footer, WhatsApp checkout target, and free shipping progress bar immediately.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#524E48] mb-1">
                    Store Name
                  </label>
                  <input
                    type="text"
                    required
                    value={settingsForm.store_name}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, store_name: e.target.value })
                    }
                    className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-3.5 py-2.5 text-sm text-[#1A1513]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#524E48] mb-1">
                    WhatsApp Order Number (10-digit)
                  </label>
                  <input
                    type="text"
                    required
                    value={settingsForm.whatsapp_number}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, whatsapp_number: e.target.value })
                    }
                    className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-3.5 py-2.5 text-sm font-mono-tabular text-[#1A1513]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#524E48] mb-1">
                    Official Contact Email
                  </label>
                  <input
                    type="email"
                    required
                    value={settingsForm.contact_email}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, contact_email: e.target.value })
                    }
                    className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-3.5 py-2.5 text-sm text-[#1A1513]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#524E48] mb-1">
                    Instagram Profile URL
                  </label>
                  <input
                    type="url"
                    required
                    value={settingsForm.instagram_url}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, instagram_url: e.target.value })
                    }
                    className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-3.5 py-2.5 text-sm text-[#1A1513]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#524E48] mb-1">
                    Free Shipping Threshold (₹)
                  </label>
                  <input
                    type="number"
                    required
                    value={settingsForm.free_shipping_threshold}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        free_shipping_threshold: Number(e.target.value)
                      })
                    }
                    className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-3.5 py-2.5 text-sm font-mono-tabular text-[#1A1513]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#524E48] mb-1">
                    Standard Shipping Charge (₹)
                  </label>
                  <input
                    type="number"
                    required
                    value={settingsForm.shipping_charge}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        shipping_charge: Number(e.target.value)
                      })
                    }
                    className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-3.5 py-2.5 text-sm font-mono-tabular text-[#1A1513]"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="px-6 py-3.5 bg-[#C5A059] hover:bg-[#B38E46] text-white font-semibold text-xs uppercase tracking-wider rounded cursor-pointer luxury-shadow"
              >
                Save Store Settings
              </button>
            </form>

            {/* User Access Control Security Sub-Section */}
            <div className="bg-[#F8F5EE] border border-[#E6DCB8] rounded-lg p-6 flex items-start gap-3.5 luxury-shadow">
              <ShieldCheck className="w-5 h-5 text-[#9A752C] shrink-0 mt-0.5" />
              <div>
                <h3 className="font-serif-luxury text-lg font-bold text-[#1A1513]">
                  User Access Control
                </h3>
                <p className="text-xs text-[#524E48] mt-1 leading-relaxed">
                  Admin accounts are managed securely via Supabase Console under Authentication &gt; Users.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ===================================================================== */}
      {/* PERFUME CREATE / EDIT MODAL */}
      {/* ===================================================================== */}
      {isPerfumeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div
            className="fixed inset-0 bg-[#1A1513]/50 backdrop-blur-xs"
            onClick={() => setIsPerfumeModalOpen(false)}
          />
          <div className="relative w-full max-w-3xl bg-white border border-[#C5A059] rounded-lg p-6 sm:p-8 max-h-[90vh] overflow-y-auto z-10 space-y-6 luxury-shadow-lg">
            <div className="flex items-center justify-between pb-3 border-b border-[#E6DCB8]">
              <h2 className="font-serif-luxury text-2xl font-bold text-[#1A1513]">
                {editingPerfumeId ? `Edit Perfume: ${pTitle}` : 'Create New Luxury Perfume'}
              </h2>
              <button
                type="button"
                onClick={() => setIsPerfumeModalOpen(false)}
                className="p-1.5 text-[#524E48] hover:text-[#1A1513]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSavePerfumeSubmit} className="space-y-6">
              {/* Basic Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#524E48] mb-1">
                    Perfume Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={pTitle}
                    onChange={(e) => setPTitle(e.target.value)}
                    placeholder="e.g. Sultan Al Oudh"
                    className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-3.5 py-2 text-sm text-[#1A1513]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#524E48] mb-1">
                    URL Slug (auto-generated if blank)
                  </label>
                  <input
                    type="text"
                    value={pSlug}
                    onChange={(e) => setPSlug(e.target.value)}
                    placeholder="sultan-al-oudh"
                    className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-3.5 py-2 text-sm font-mono-tabular text-[#1A1513]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#524E48] mb-1">
                    Fragrance Family
                  </label>
                  <select
                    value={pFamily}
                    onChange={(e) => setPFamily(e.target.value as FragranceFamily)}
                    className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-3.5 py-2 text-sm text-[#1A1513]"
                  >
                    {FAMILIES.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-medium text-[#524E48] mb-1">
                      Gender
                    </label>
                    <select
                      value={pGender}
                      onChange={(e) => setPGender(e.target.value as GenderCategory)}
                      className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-3 py-2 text-sm text-[#1A1513]"
                    >
                      {GENDERS.map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#524E48] mb-1">
                      Longevity
                    </label>
                    <select
                      value={pLongevity}
                      onChange={(e) => setPLongevity(e.target.value as any)}
                      className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-3 py-2 text-sm text-[#1A1513]"
                    >
                      {LONGEVITIES.map((l) => (
                        <option key={l} value={l}>
                          {l}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#524E48] mb-1">
                    Luxury Description &amp; Story
                  </label>
                  <textarea
                    rows={3}
                    value={pDescription}
                    onChange={(e) => setPDescription(e.target.value)}
                    className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded p-3 text-sm text-[#1A1513]"
                  />
                </div>
              </div>

              {/* Olfactory Pyramid Notes Manager */}
              <div className="p-4 rounded bg-[#F8F5EE] border border-[#E6DCB8] space-y-3">
                <h3 className="font-serif-luxury text-lg font-bold text-[#1A1513]">
                  Olfactory Pyramid Notes (Comma-Separated)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#9A752C] mb-1">
                      Top Notes
                    </label>
                    <input
                      type="text"
                      value={pTopNotes}
                      onChange={(e) => setPTopNotes(e.target.value)}
                      className="w-full bg-white border border-[#E6DCB8] rounded px-3 py-2 text-xs text-[#1A1513]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#9A752C] mb-1">
                      Heart (Middle) Notes
                    </label>
                    <input
                      type="text"
                      value={pHeartNotes}
                      onChange={(e) => setPHeartNotes(e.target.value)}
                      className="w-full bg-white border border-[#E6DCB8] rounded px-3 py-2 text-xs text-[#1A1513]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#9A752C] mb-1">
                      Base Notes
                    </label>
                    <input
                      type="text"
                      value={pBaseNotes}
                      onChange={(e) => setPBaseNotes(e.target.value)}
                      className="w-full bg-white border border-[#E6DCB8] rounded px-3 py-2 text-xs text-[#1A1513]"
                    />
                  </div>
                </div>
              </div>

              {/* Multi-Variant Size Manager (20ml, 50ml, 100ml) */}
              <div className="p-4 rounded bg-[#FAF9F6] border border-[#E6DCB8] space-y-3">
                <h3 className="font-serif-luxury text-lg font-bold text-[#1A1513]">
                  Multi-Variant Size Manager (20ml, 50ml, 100ml)
                </h3>
                <div className="space-y-2.5">
                  {pVariants.map((v, idx) => (
                    <div
                      key={v.size}
                      className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 items-center bg-white p-3 rounded border border-[#E6DCB8]"
                    >
                      <div className="font-mono-tabular font-bold text-sm text-[#9A752C]">
                        {v.size} ({v.sizeMl}ml)
                      </div>
                      <div>
                        <label className="block text-[10px] text-[#524E48]">MRP Price (₹)</label>
                        <input
                          type="number"
                          value={v.originalPrice}
                          onChange={(e) =>
                            handleVariantChange(idx, 'originalPrice', Number(e.target.value))
                          }
                          className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-2 py-1 text-xs font-mono-tabular"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-[#524E48]">Sale Price (₹)</label>
                        <input
                          type="number"
                          value={v.price}
                          onChange={(e) =>
                            handleVariantChange(idx, 'price', Number(e.target.value))
                          }
                          className="w-full bg-[#FAF9F6] border border-[#C5A059] rounded px-2 py-1 text-xs font-mono-tabular font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-[#524E48]">Stock Qty</label>
                        <input
                          type="number"
                          value={v.stockQuantity}
                          onChange={(e) =>
                            handleVariantChange(idx, 'stockQuantity', Number(e.target.value))
                          }
                          className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-2 py-1 text-xs font-mono-tabular"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-[#524E48]">SKU Code</label>
                        <input
                          type="text"
                          value={v.sku}
                          onChange={(e) => handleVariantChange(idx, 'sku', e.target.value)}
                          className="w-full bg-[#FAF9F6] border border-[#E6DCB8] rounded px-2 py-1 text-xs font-mono-tabular"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Image Upload */}
              <div className="p-4 rounded bg-[#FAF9F6] border border-[#E6DCB8] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-serif-luxury text-lg font-bold text-[#1A1513]">
                    Product Imagery
                  </h3>
                  <label className="px-3.5 py-1.5 bg-[#C5A059] hover:bg-[#B38E46] text-white text-xs font-semibold rounded flex items-center gap-1.5 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingImage ? 'Uploading...' : 'Upload Image File'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newImageUrl}
                    onChange={(e) => setNewImageUrl(e.target.value)}
                    placeholder="Or paste direct high-res image URL..."
                    className="flex-1 bg-white border border-[#E6DCB8] rounded px-3 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={handleAddImageUrl}
                    className="px-4 py-1.5 bg-[#F8F5EE] border border-[#C5A059] text-[#9A752C] text-xs font-semibold rounded cursor-pointer"
                  >
                    Add URL
                  </button>
                </div>

                <div className="flex flex-wrap gap-3 pt-1">
                  {pImages.map((img, i) => (
                    <div
                      key={i}
                      className="relative w-20 h-20 rounded border border-[#E6DCB8] overflow-hidden bg-white group"
                    >
                      <LuxuryImage src={img} alt={`Preview ${i + 1}`} />
                      <button
                        type="button"
                        onClick={() => setPImages((prev) => prev.filter((_, idx) => idx !== i))}
                        className="absolute top-1 right-1 bg-white/90 text-red-700 rounded-full p-0.5 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Status & Visibility Flags */}
              <div className="flex flex-wrap items-center gap-6 text-xs">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pIsBestseller}
                    onChange={(e) => setPIsBestseller(e.target.checked)}
                  />
                  <span className="font-semibold text-[#1A1513]">Mark as Bestseller</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pIsFeatured}
                    onChange={(e) => setPIsFeatured(e.target.checked)}
                  />
                  <span className="font-semibold text-[#1A1513]">Mark as Featured / Royal Edition</span>
                </label>

                <label className="flex items-center gap-2">
                  <span className="font-semibold text-[#524E48]">Status:</span>
                  <select
                    value={pStatus}
                    onChange={(e) => setPStatus(e.target.value as 'active' | 'draft')}
                    className="bg-[#FAF9F6] border border-[#E6DCB8] rounded px-2.5 py-1 font-semibold"
                  >
                    <option value="active">Active (Public)</option>
                    <option value="draft">Draft (Hidden)</option>
                  </select>
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E6DCB8]">
                <button
                  type="button"
                  onClick={() => setIsPerfumeModalOpen(false)}
                  className="px-5 py-2.5 bg-[#FAF9F6] border border-[#E6DCB8] text-xs font-semibold rounded cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#C5A059] hover:bg-[#B38E46] text-white text-xs font-semibold uppercase tracking-wider rounded cursor-pointer luxury-shadow"
                >
                  Save Perfume &amp; Sync Variants
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* CUSTOMER DELETE CONFIRMATION MODAL */}
      {/* ===================================================================== */}
      {customerToDelete && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#1A1513]/55 backdrop-blur-xs"
            onClick={() => setCustomerToDelete(null)}
          />
          <div className="relative w-full max-w-md bg-white border border-[#C5A059] rounded-lg p-6 space-y-4 z-10 luxury-shadow-lg">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-red-50 border border-red-200 flex items-center justify-center text-red-700 shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif-luxury text-2xl font-bold text-[#1A1513]">
                  Delete Customer Record?
                </h3>
                <p className="text-xs text-[#524E48] mt-1 leading-relaxed">
                  Are you sure you want to delete this customer record for{' '}
                  <strong className="text-[#1A1513]">{customerToDelete.fullName}</strong> (
                  {customerToDelete.email})? This will permanently remove their profile from Supabase and the admin directory.
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#E6DCB8]">
              <button
                type="button"
                onClick={() => setCustomerToDelete(null)}
                className="px-4 py-2 bg-[#FAF9F6] border border-[#E6DCB8] text-xs font-semibold rounded cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  const target = customerToDelete;
                  setCustomerToDelete(null);
                  const res = await deleteCustomerAdmin(target.id, target.email);
                  showToast(res.message);
                }}
                className="px-4 py-2 bg-red-700 hover:bg-red-800 text-white text-xs font-semibold uppercase tracking-wider rounded cursor-pointer"
              >
                Yes, Delete Customer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* ORDER DELETE CONFIRMATION MODAL */}
      {/* ===================================================================== */}
      {orderToDelete && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#1A1513]/55 backdrop-blur-xs"
            onClick={() => setOrderToDelete(null)}
          />
          <div className="relative w-full max-w-md bg-white border border-[#C5A059] rounded-lg p-6 space-y-4 z-10 luxury-shadow-lg">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-red-50 border border-red-200 flex items-center justify-center text-red-700 shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif-luxury text-2xl font-bold text-[#1A1513]">
                  Delete Order {orderToDelete.orderNumber}?
                </h3>
                <p className="text-xs text-[#524E48] mt-1 leading-relaxed">
                  Are you sure you want to permanently delete Order{' '}
                  <strong className="text-[#1A1513]">{orderToDelete.orderNumber}</strong> placed by{' '}
                  <strong className="text-[#1A1513]">{orderToDelete.customerName}</strong>?
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#E6DCB8]">
              <button
                type="button"
                onClick={() => setOrderToDelete(null)}
                className="px-4 py-2 bg-[#FAF9F6] border border-[#E6DCB8] text-xs font-semibold rounded cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  const target = orderToDelete;
                  setOrderToDelete(null);
                  const res = await deleteOrderAdmin(target.id);
                  showToast(res.message);
                }}
                className="px-4 py-2 bg-red-700 hover:bg-red-800 text-white text-xs font-semibold uppercase tracking-wider rounded cursor-pointer"
              >
                Yes, Delete Order
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* ROYAL ORDER RECEIPT MODAL */}
      {/* ===================================================================== */}
      <OrderReceiptModal
        order={selectedReceiptOrder}
        onClose={() => setSelectedReceiptOrder(null)}
      />
    </div>
  );
};
