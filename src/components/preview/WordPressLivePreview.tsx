import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  CreditCard,
  Layers,
  Mail,
  MapPin,
  Menu,
  Minus,
  Phone,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import {
  detectWebsiteType,
  WEBSITE_TYPE_MAP,
  WEBSITE_TYPES,
  type WebsiteTypeId,
} from '@shared/templateTypes';
import type { CurrencyCode, ProposalFeature, WireframeData } from '@shared/types';
import { api } from '@/lib/api';
import { BrowserFrame, type ViewportMode } from './BrowserFrame';
import {
  formatMoney,
  getNichePreviewConfig,
  type PreviewCatalogItem,
} from './wpLightData';

export type PreviewPageRoute =
  | 'home'
  | 'shop'
  | 'product'
  | 'cart'
  | 'checkout'
  | 'services'
  | 'blog'
  | 'about'
  | 'contact';

interface CartEntry {
  item: PreviewCatalogItem;
  qty: number;
}

export interface WordPressLivePreviewProps {
  wireframe?: WireframeData;
  proposalId?: string;
  clientName?: string;
  businessContext?: string;
  rawBrief?: string;
  targetPages?: string;
  designPreferences?: string;
  integrations?: string;
  platformFocus?: string;
  currency?: CurrencyCode;
  features?: ProposalFeature[];
  frameTone?: 'light' | 'dark';
  autoGenerate?: boolean;
  initialRoute?: string;
}

function SafePhoto({
  src,
  alt,
  fallbackBg,
  className = '',
  imgClassName = '',
}: {
  src: string;
  alt: string;
  fallbackBg: string;
  className?: string;
  imgClassName?: string;
}) {
  const [broken, setBroken] = useState(false);
  useEffect(() => setBroken(false), [src]);

  return (
    <div className={`relative overflow-hidden ${className}`} style={{ background: fallbackBg }}>
      {!broken ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          onError={() => setBroken(true)}
          className={`w-full h-full object-cover ${imgClassName}`}
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center text-slate-400 text-xs font-semibold uppercase tracking-wider p-4 text-center">
          {alt}
        </div>
      )}
    </div>
  );
}

/**
 * Normalizes any route string (including unknown routes like "/ecommerce") to a valid page.
 * Guarantees ZERO blank/black screens.
 */
function normalizeRoute(route?: string): PreviewPageRoute {
  const r = (route || 'home').replace(/^\/+/, '').toLowerCase();
  if (r === 'shop' || r === 'products' || r === 'menu' || r === 'listings' || r === 'courses') return 'shop';
  if (r === 'product' || r === 'product-detail') return 'product';
  if (r === 'cart') return 'cart';
  if (r === 'checkout') return 'checkout';
  if (r === 'services' || r === 'work' || r === 'portfolio' || r === 'pricing') return 'services';
  if (r === 'blog' || r === 'news' || r === 'articles') return 'blog';
  if (r === 'about' || r === 'story') return 'about';
  if (r === 'contact' || r === 'reserve' || r === 'book') return 'contact';
  return 'home';
}

export function WordPressLivePreview({
  wireframe,
  clientName = '',
  businessContext = '',
  rawBrief = '',
  targetPages = '',
  platformFocus = 'WordPress',
  currency = 'USD',
  features = [],
  frameTone = 'dark',
  initialRoute,
}: WordPressLivePreviewProps) {
  const brandName = (clientName || wireframe?.brandName || 'Your Brand').trim();
  const domain = `${brandName.toLowerCase().replace(/[^a-z0-9]+/g, '') || 'yourbrand'}.com`;
  const combinedBrief = `${rawBrief} ${businessContext} ${targetPages}`.trim();

  const detectedType = useMemo<WebsiteTypeId>(
    () => detectWebsiteType(combinedBrief, platformFocus),
    [combinedBrief, platformFocus]
  );

  const [selectedType, setSelectedType] = useState<WebsiteTypeId>(detectedType);
  const [viewport, setViewport] = useState<ViewportMode>('desktop');
  const [activePage, setActivePage] = useState<PreviewPageRoute>(() => normalizeRoute(initialRoute));

  const typeMeta = WEBSITE_TYPE_MAP[selectedType] ?? WEBSITE_TYPE_MAP.business;
  const niche = useMemo(() => getNichePreviewConfig(selectedType, brandName), [selectedType, brandName]);

  const [polishedHeadline, setPolishedHeadline] = useState<string | undefined>(
    wireframe?.sections?.[0]?.heading
  );
  const [polishedTagline, setPolishedTagline] = useState<string | undefined>(wireframe?.tagline);
  const [isPolishing, setIsPolishing] = useState(false);

  // Interactive storefront state
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating'>('featured');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeProduct, setActiveProduct] = useState<PreviewCatalogItem>(niche.items[0]);
  const [detailQty, setDetailQty] = useState(1);
  const [detailTab, setDetailTab] = useState<'desc' | 'specs' | 'reviews'>('desc');

  // Cart & Checkout state
  const [cart, setCart] = useState<CartEntry[]>([]);
  const [couponInput, setCouponInput] = useState('');
  const [discountPct, setDiscountPct] = useState(0);
  const [couponMessage, setCouponMessage] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'card'>('cod');
  const [orderPlacedId, setOrderPlacedId] = useState<string | null>(null);

  // Forms / Feedback
  const [toast, setToast] = useState<string | null>(null);
  const [newsletterDone, setNewsletterDone] = useState(false);
  const [contactDone, setContactDone] = useState(false);

  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setSelectedType(detectedType);
  }, [detectedType]);

  useEffect(() => {
    setSelectedCategory('All');
    setActiveProduct(niche.items[0]);
    setCart([]);
    setOrderPlacedId(null);
  }, [niche]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2400);
  };

  /**
   * Central React-state page router inside the simulated browser frame.
   * Never mutates window.location; always scrolls the preview viewport back to top.
   */
  const navigateTo = (page: string) => {
    const safeRoute = normalizeRoute(page);
    setActivePage(safeRoute);
    setMobileMenuOpen(false);
    setSearchOpen(false);
    if (safeRoute !== 'checkout') setOrderPlacedId(null);
    scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectType = (nextType: WebsiteTypeId) => {
    setSelectedType(nextType);
    const meta = WEBSITE_TYPE_MAP[nextType];
    setPolishedHeadline(meta.heroTitleDefault(brandName));
    setPolishedTagline(meta.taglineDefault);
    navigateTo('home');
  };

  const handlePolishCopy = async () => {
    setIsPolishing(true);
    try {
      const res = await api.polishPreviewCopy({
        brandName,
        rawBrief: combinedBrief || brandName,
        websiteType: selectedType,
      });
      setPolishedHeadline(res.headline);
      setPolishedTagline(res.tagline);
      showToast(res.source === 'gemini' ? 'Headline polished with Gemini' : 'Refreshed with local copy');
    } catch {
      // Silent fallback
    } finally {
      setIsPolishing(false);
    }
  };

  const openProduct = (item: PreviewCatalogItem) => {
    setActiveProduct(item);
    setDetailQty(1);
    setDetailTab('desc');
    navigateTo('product');
  };

  const addToCart = (item: PreviewCatalogItem, qty = 1) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.item.id === item.id);
      if (existing) {
        return prev.map((c) => (c.item.id === item.id ? { ...c, qty: c.qty + qty } : c));
      }
      return [...prev, { item, qty }];
    });
    showToast(`Added "${item.title}" to cart`);
  };

  const updateCartQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev.map((c) => (c.item.id === id ? { ...c, qty: c.qty + delta } : c)).filter((c) => c.qty > 0)
    );
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((c) => c.item.id !== id));
  };

  const applyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const code = couponInput.trim().toUpperCase();
    if (code === 'SAVE10' || code === 'WELCOME10') {
      setDiscountPct(10);
      setCouponMessage('Coupon applied — 10% off subtotal!');
    } else {
      setDiscountPct(0);
      setCouponMessage('Try code SAVE10 for 10% off.');
    }
  };

  const cartCount = cart.reduce((s, c) => s + c.qty, 0);
  const subtotalUsd = cart.reduce((s, c) => s + c.item.priceUsd * c.qty, 0);
  const discountUsd = (subtotalUsd * discountPct) / 100;
  const shippingUsd = cart.length === 0 || subtotalUsd >= 100 ? 0 : 8;
  const totalUsd = Math.max(0, subtotalUsd - discountUsd + shippingUsd);
  const money = (usd: number) => formatMoney(usd, currency);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const base = niche.items.filter((it) => {
      const catOk = selectedCategory === 'All' || it.category === selectedCategory;
      const searchOk = !q || it.title.toLowerCase().includes(q) || it.shortDesc.toLowerCase().includes(q);
      return catOk && searchOk;
    });
    if (sortBy === 'price-asc') return [...base].sort((a, b) => a.priceUsd - b.priceUsd);
    if (sortBy === 'price-desc') return [...base].sort((a, b) => b.priceUsd - a.priceUsd);
    if (sortBy === 'rating') return [...base].sort((a, b) => b.rating - a.rating);
    return base;
  }, [niche.items, selectedCategory, searchQuery, sortBy]);

  const isMobile = viewport === 'mobile';
  const heroHeading = polishedHeadline || typeMeta.heroTitleDefault(brandName);
  const heroSubtitle = businessContext || polishedTagline || typeMeta.heroSubtitleDefault;
  const accent = niche.accentHex;
  const simulatedPath = activePage === 'home' ? '/' : `/${activePage}`;

  const navItems: Array<{ route: PreviewPageRoute; label: string }> = [
    { route: 'home', label: 'Home' },
    { route: 'shop', label: niche.primaryLabel },
    { route: 'services', label: 'Solutions' },
    { route: 'blog', label: 'Blog' },
    { route: 'about', label: 'About' },
    { route: 'contact', label: 'Contact' },
  ];

  const selectedDeliverables = features.filter((f) => !f.isOptional || f.isSelected);

  const headerRight = (
    <div className="flex items-center gap-2 flex-wrap">
      <div className="inline-flex items-center gap-1.5">
        <Layers className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
        <select
          value={selectedType}
          onChange={(e) => handleSelectType(e.target.value as WebsiteTypeId)}
          aria-label="Switch website template type"
          className="glass-input glass-select rounded-lg px-2.5 py-1 text-xs font-medium max-w-[230px]"
        >
          {WEBSITE_TYPES.map((t, idx) => (
            <option key={t.id} value={t.id}>
              {idx + 1}. {t.label}
            </option>
          ))}
        </select>
      </div>
      <button
        type="button"
        disabled={isPolishing}
        onClick={handlePolishCopy}
        className="glass-button-subtle inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer disabled:opacity-50"
      >
        <Sparkles className={`w-3.5 h-3.5 text-emerald-400 ${isPolishing ? 'animate-spin' : ''}`} />
        {isPolishing ? 'Polishing...' : 'Polish Headline'}
      </button>
    </div>
  );

  // ============== PAGE RENDERER WITH SAFE DEFAULT ==============
  const renderProductCard = (item: PreviewCatalogItem) => (
    <article
      key={item.id}
      className="group bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col"
    >
      <div
        className="relative aspect-[4/3] cursor-pointer overflow-hidden bg-slate-100"
        onClick={() => openProduct(item)}
      >
        <SafePhoto
          src={item.imageUrl}
          alt={item.title}
          fallbackBg={item.fallbackBg}
          className="w-full h-full"
          imgClassName="transition-transform duration-500 group-hover:scale-105"
        />
        {item.badge && (
          <span
            className="absolute top-3 left-3 text-white text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full shadow-xs"
            style={{ backgroundColor: accent }}
          >
            {item.badge}
          </span>
        )}
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-1">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
            {item.category}
          </p>
          <button
            type="button"
            onClick={() => openProduct(item)}
            className="text-left font-semibold text-slate-900 text-sm hover:text-slate-600 cursor-pointer leading-snug block"
          >
            {item.title}
          </button>
          <p className="text-xs text-slate-500 line-clamp-2">{item.shortDesc}</p>
        </div>

        <div className="space-y-2.5 pt-1">
          <div className="flex items-center justify-between">
            <div className="flex items-baseline gap-1.5">
              <span className="font-bold text-slate-900 text-base tabular-nums">
                {money(item.priceUsd)}
              </span>
              {item.compareAtUsd && (
                <span className="text-xs text-slate-400 line-through tabular-nums">
                  {money(item.compareAtUsd)}
                </span>
              )}
            </div>
            <span className="inline-flex items-center gap-0.5 text-xs text-slate-600">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              {item.rating.toFixed(1)}
            </span>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => addToCart(item)}
              className="flex-1 text-white text-xs font-semibold py-2 rounded-lg cursor-pointer hover:opacity-90 transition-opacity"
              style={{ backgroundColor: accent }}
            >
              {niche.ctaWord}
            </button>
            <button
              type="button"
              onClick={() => openProduct(item)}
              className="px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium cursor-pointer"
            >
              View
            </button>
          </div>
        </div>
      </div>
    </article>
  );

  const renderActivePage = () => {
    switch (activePage) {
      case 'shop':
        return (
          <div className="bg-slate-50 min-h-[520px]">
            <div className="bg-white border-b border-slate-200 px-6 py-10">
              <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Home / {niche.primaryLabel}
                  </p>
                  <h1 className="text-3xl font-bold text-slate-900 mt-1">
                    {niche.primaryLabel} Catalog
                  </h1>
                  <p className="text-sm text-slate-500 mt-1">
                    Showing {filteredItems.length} of {niche.items.length} available options
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 cursor-pointer focus:outline-none"
                  >
                    <option value="featured">Sort: Featured</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                    <option value="rating">Top Rated</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="max-w-6xl mx-auto px-6 py-8">
              <div className={`grid gap-6 ${isMobile ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-4'}`}>
                {/* Category Filter Sidebar */}
                <aside className="space-y-4">
                  <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2.5">
                    <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider">
                      Categories
                    </h3>
                    <div className="flex md:flex-col flex-wrap gap-1.5">
                      {niche.categories.map((cat) => {
                        const active = selectedCategory === cat;
                        return (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => setSelectedCategory(cat)}
                            className={`text-left px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                              active
                                ? 'text-white'
                                : 'text-slate-600 hover:bg-slate-100'
                            }`}
                            style={active ? { backgroundColor: accent } : undefined}
                          >
                            {cat}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2 text-xs text-slate-600">
                    <p className="font-bold text-slate-900">Need Help Choosing?</p>
                    <p>Use code <strong className="text-slate-900">SAVE10</strong> at checkout for 10% off.</p>
                    <button
                      type="button"
                      onClick={() => navigateTo('contact')}
                      className="font-semibold underline cursor-pointer"
                      style={{ color: accent }}
                    >
                      Contact Support →
                    </button>
                  </div>
                </aside>

                {/* Product Grid */}
                <div className={`${isMobile ? '' : 'md:col-span-3'}`}>
                  {filteredItems.length === 0 ? (
                    <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-sm text-slate-500">
                      No matching items found.{' '}
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCategory('All');
                          setSearchQuery('');
                        }}
                        className="font-semibold underline cursor-pointer"
                        style={{ color: accent }}
                      >
                        Reset filters
                      </button>
                    </div>
                  ) : (
                    <div className={`grid gap-5 ${isMobile ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'}`}>
                      {filteredItems.map(renderProductCard)}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        );

      case 'product':
        return (
          <div className="bg-white min-h-[520px] px-6 py-10">
            <div className="max-w-6xl mx-auto space-y-10">
              <button
                type="button"
                onClick={() => navigateTo('shop')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back to {niche.primaryLabel}
              </button>

              <div className={`grid gap-10 ${isMobile ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'}`}>
                <SafePhoto
                  src={activeProduct.imageUrl}
                  alt={activeProduct.title}
                  fallbackBg={activeProduct.fallbackBg}
                  className="aspect-[4/3] rounded-2xl border border-slate-200"
                />

                <div className="space-y-5">
                  <div className="space-y-2">
                    <span className="inline-flex items-center rounded-full bg-slate-100 px-3 py-0.5 text-[11px] font-semibold text-slate-600">
                      {activeProduct.category}
                    </span>
                    <h1 className="text-3xl font-bold text-slate-900 leading-tight">
                      {activeProduct.title}
                    </h1>
                    <div className="flex items-center gap-3 text-xs text-slate-600">
                      <span className="flex items-center gap-0.5 text-amber-400">
                        {[0, 1, 2, 3, 4].map((i) => (
                          <Star key={i} className="w-4 h-4 fill-current" />
                        ))}
                      </span>
                      <span>
                        {activeProduct.rating.toFixed(1)} ({activeProduct.reviews} reviews)
                      </span>
                      <span className="text-emerald-700 font-semibold">● In Stock</span>
                    </div>
                  </div>

                  <div className="flex items-baseline gap-2.5">
                    <span className="text-3xl font-bold text-slate-900 tabular-nums">
                      {money(activeProduct.priceUsd)}
                    </span>
                    {activeProduct.compareAtUsd && (
                      <span className="text-base text-slate-400 line-through tabular-nums">
                        {money(activeProduct.compareAtUsd)}
                      </span>
                    )}
                  </div>

                  <p className="text-sm text-slate-600 leading-relaxed">{activeProduct.shortDesc}</p>

                  <div className="flex items-center gap-3 pt-2">
                    <div className="inline-flex items-center rounded-lg border border-slate-300 bg-white">
                      <button
                        type="button"
                        onClick={() => setDetailQty((q) => Math.max(1, q - 1))}
                        className="p-2.5 text-slate-700 hover:bg-slate-100 cursor-pointer"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="w-10 text-center text-sm font-bold text-slate-900">{detailQty}</span>
                      <button
                        type="button"
                        onClick={() => setDetailQty((q) => q + 1)}
                        className="p-2.5 text-slate-700 hover:bg-slate-100 cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        addToCart(activeProduct, detailQty);
                        navigateTo('cart');
                      }}
                      className="flex-1 text-white font-semibold text-sm py-3 px-6 rounded-lg cursor-pointer hover:opacity-90"
                      style={{ backgroundColor: accent }}
                    >
                      {niche.ctaWord} — {money(activeProduct.priceUsd * detailQty)}
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-200 text-[11px] text-slate-600">
                    <span className="flex items-center gap-1.5"><Truck className="w-3.5 h-3.5 text-slate-400" /> Fast Delivery</span>
                    <span className="flex items-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5 text-slate-400" /> Verified Quality</span>
                    <span className="flex items-center gap-1.5"><RotateCcw className="w-3.5 h-3.5 text-slate-400" /> Easy Returns</span>
                  </div>
                </div>
              </div>

              {/* Description / Specs / Reviews Tabs */}
              <div className="border-t border-slate-200 pt-8 space-y-4">
                <div className="flex gap-6 border-b border-slate-200">
                  {[
                    { id: 'desc' as const, label: 'Description' },
                    { id: 'specs' as const, label: 'Specifications' },
                    { id: 'reviews' as const, label: `Reviews (${activeProduct.reviews})` },
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setDetailTab(t.id)}
                      className={`pb-3 text-sm font-semibold border-b-2 cursor-pointer transition-colors ${
                        detailTab === t.id
                          ? 'text-slate-900'
                          : 'border-transparent text-slate-500 hover:text-slate-800'
                      }`}
                      style={detailTab === t.id ? { borderColor: accent } : undefined}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                {detailTab === 'desc' && (
                  <p className="text-sm text-slate-600 leading-relaxed max-w-3xl">{activeProduct.fullDesc}</p>
                )}
                {detailTab === 'specs' && (
                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-sm text-slate-700">
                    {activeProduct.specs}
                  </div>
                )}
                {detailTab === 'reviews' && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {niche.reviews.map((r) => (
                      <div key={r.name} className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
                        <div className="flex gap-0.5 text-amber-400">
                          {[0, 1, 2, 3, 4].map((k) => <Star key={k} className="w-3.5 h-3.5 fill-current" />)}
                        </div>
                        <p className="text-xs text-slate-700">&ldquo;{r.quote}&rdquo;</p>
                        <p className="text-xs font-bold text-slate-900">{r.name}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        );

      case 'cart':
        return (
          <div className="bg-slate-50 min-h-[520px] px-6 py-10">
            <div className="max-w-6xl mx-auto space-y-6">
              <h1 className="text-3xl font-bold text-slate-900">Your Cart ({cartCount})</h1>

              {cart.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-2xl p-14 text-center space-y-4">
                  <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto" />
                  <h2 className="text-lg font-bold text-slate-900">Your cart is currently empty</h2>
                  <p className="text-sm text-slate-500">
                    Browse our {niche.primaryLabel.toLowerCase()} catalog and add items to test the live cart and checkout flow.
                  </p>
                  <button
                    type="button"
                    onClick={() => navigateTo('shop')}
                    className="text-white text-sm font-semibold px-6 py-2.5 rounded-lg cursor-pointer"
                    style={{ backgroundColor: accent }}
                  >
                    Return to {niche.primaryLabel}
                  </button>
                </div>
              ) : (
                <div className={`grid gap-6 ${isMobile ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-3'}`}>
                  <div className={`${isMobile ? '' : 'lg:col-span-2'} space-y-4`}>
                    <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
                      {cart.map(({ item, qty }) => (
                        <div key={item.id} className="p-4 flex items-center gap-4">
                          <SafePhoto
                            src={item.imageUrl}
                            alt={item.title}
                            fallbackBg={item.fallbackBg}
                            className="w-20 h-16 rounded-lg border border-slate-200 shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-slate-900 text-sm truncate">{item.title}</p>
                            <p className="text-xs text-slate-500">{money(item.priceUsd)} each</p>
                          </div>
                          <div className="inline-flex items-center border border-slate-200 rounded-lg">
                            <button type="button" onClick={() => updateCartQty(item.id, -1)} className="px-2 py-1 text-slate-700 hover:bg-slate-100 cursor-pointer"><Minus className="w-3 h-3" /></button>
                            <span className="px-2.5 text-xs font-bold text-slate-900">{qty}</span>
                            <button type="button" onClick={() => updateCartQty(item.id, 1)} className="px-2 py-1 text-slate-700 hover:bg-slate-100 cursor-pointer"><Plus className="w-3 h-3" /></button>
                          </div>
                          <span className="font-bold text-slate-900 text-sm w-20 text-right tabular-nums">
                            {money(item.priceUsd * qty)}
                          </span>
                          <button type="button" onClick={() => removeFromCart(item.id)} className="text-slate-400 hover:text-rose-600 cursor-pointer">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>

                    {/* Coupon Field */}
                    <form onSubmit={applyCoupon} className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center">
                      <input
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        placeholder="Coupon code (try SAVE10)"
                        className="flex-1 rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:outline-none"
                      />
                      <button
                        type="submit"
                        className="rounded-lg border border-slate-300 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold px-4 py-2.5 cursor-pointer"
                      >
                        Apply Coupon
                      </button>
                    </form>
                    {couponMessage && <p className="text-xs font-medium text-emerald-700">{couponMessage}</p>}
                  </div>

                  {/* Summary */}
                  <div className="bg-white border border-slate-200 rounded-xl p-5 h-fit space-y-3">
                    <h2 className="font-bold text-slate-900 text-base">Order Summary</h2>
                    <div className="space-y-2 text-sm text-slate-600">
                      <div className="flex justify-between"><span>Subtotal</span><span className="font-medium text-slate-900">{money(subtotalUsd)}</span></div>
                      {discountPct > 0 && (
                        <div className="flex justify-between text-emerald-700"><span>Discount ({discountPct}%)</span><span>-{money(discountUsd)}</span></div>
                      )}
                      <div className="flex justify-between"><span>Shipping</span><span>{shippingUsd === 0 ? 'Free' : money(shippingUsd)}</span></div>
                      <div className="flex justify-between pt-3 border-t border-slate-200 font-bold text-slate-900 text-base">
                        <span>Total</span><span>{money(totalUsd)}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigateTo('checkout')}
                      className="w-full text-white font-semibold text-sm py-3 rounded-lg cursor-pointer hover:opacity-90"
                      style={{ backgroundColor: accent }}
                    >
                      Proceed to Checkout →
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        );

      case 'checkout':
        return (
          <div className="bg-slate-50 min-h-[520px] px-6 py-10">
            <div className="max-w-5xl mx-auto">
              {orderPlacedId ? (
                <div className="bg-white border border-emerald-200 rounded-2xl p-10 text-center space-y-4 max-w-lg mx-auto">
                  <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                  <h1 className="text-2xl font-bold text-slate-900">Order Confirmed!</h1>
                  <p className="text-sm text-slate-600">
                    Thank you for ordering from <strong>{brandName}</strong>. Confirmation reference:{' '}
                    <code className="font-mono font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded">#{orderPlacedId}</code>
                  </p>
                  <button
                    type="button"
                    onClick={() => navigateTo('home')}
                    className="text-white text-sm font-semibold px-6 py-2.5 rounded-lg cursor-pointer"
                    style={{ backgroundColor: accent }}
                  >
                    Back to Home
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setOrderPlacedId(`WP-${Math.floor(10000 + Math.random() * 89999)}`);
                    setCart([]);
                    showToast('Order placed successfully (preview mode)!');
                  }}
                  className={`grid gap-6 ${isMobile ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-12'}`}
                >
                  <div className={`${isMobile ? '' : 'md:col-span-7'} bg-white border border-slate-200 rounded-xl p-6 space-y-4`}>
                    <h1 className="text-2xl font-bold text-slate-900">Checkout</h1>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input required placeholder="Full Name" className="rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900" />
                      <input required placeholder="Phone Number" className="rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900" />
                    </div>
                    <input required type="email" placeholder="Email Address" className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900" />
                    <input required placeholder="Street Address" className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900" />
                    <div className="grid grid-cols-2 gap-3">
                      <input required placeholder="City" className="rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900" />
                      <input placeholder="Postal Code" className="rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900" />
                    </div>

                    <div className="pt-2 space-y-2">
                      <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600">Payment Method</h2>
                      <label className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer ${paymentMethod === 'cod' ? 'border-slate-900 bg-slate-50' : 'border-slate-200'}`}>
                        <input type="radio" checked={paymentMethod === 'cod'} onChange={() => setPaymentMethod('cod')} />
                        <Truck className="w-4 h-4 text-slate-600" />
                        <span className="text-sm font-medium text-slate-900">Cash on Delivery</span>
                      </label>
                      <label className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer ${paymentMethod === 'card' ? 'border-slate-900 bg-slate-50' : 'border-slate-200'}`}>
                        <input type="radio" checked={paymentMethod === 'card'} onChange={() => setPaymentMethod('card')} />
                        <CreditCard className="w-4 h-4 text-slate-600" />
                        <span className="text-sm font-medium text-slate-900">Credit / Debit Card (Stripe)</span>
                      </label>
                    </div>
                  </div>

                  <div className={`${isMobile ? '' : 'md:col-span-5'} bg-white border border-slate-200 rounded-xl p-6 h-fit space-y-4`}>
                    <h2 className="font-bold text-slate-900 text-base">Your Order</h2>
                    <div className="space-y-2 text-sm text-slate-600">
                      {cart.length === 0 ? (
                        <p className="text-xs text-slate-500">Demo total shown (no items added yet).</p>
                      ) : (
                        cart.map((c) => (
                          <div key={c.item.id} className="flex justify-between gap-2 text-xs">
                            <span className="truncate">{c.item.title} × {c.qty}</span>
                            <span className="font-semibold text-slate-900">{money(c.item.priceUsd * c.qty)}</span>
                          </div>
                        ))
                      )}
                      <div className="border-t border-slate-200 pt-3 flex justify-between font-bold text-slate-900 text-base">
                        <span>Total</span><span>{money(cart.length ? totalUsd : 48)}</span>
                      </div>
                    </div>
                    <button
                      type="submit"
                      className="w-full text-white font-semibold text-sm py-3 rounded-lg cursor-pointer hover:opacity-90"
                      style={{ backgroundColor: accent }}
                    >
                      Place Order Now
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        );

      case 'services':
        return (
          <div className="bg-slate-50 min-h-[520px] px-6 py-12">
            <div className="max-w-6xl mx-auto space-y-8">
              <div className="text-center max-w-2xl mx-auto space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider" style={{ color: accent }}>
                  What We Deliver
                </span>
                <h1 className="text-3xl font-bold text-slate-900">Solutions &amp; Deliverables</h1>
                <p className="text-sm text-slate-600">
                  Tailored scope and capabilities included in your {typeMeta.label} roadmap.
                </p>
              </div>
              <div className={`grid gap-5 ${isMobile ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'}`}>
                {(selectedDeliverables.length > 0
                  ? selectedDeliverables.map((f) => ({
                      title: f.name,
                      tag: f.category,
                      desc: f.description,
                      meta: `${f.estimatedHours} hrs · ${f.complexity}`,
                    }))
                  : niche.items.slice(0, 6).map((i) => ({
                      title: i.title,
                      tag: i.category,
                      desc: i.shortDesc,
                      meta: money(i.priceUsd),
                    }))
                ).map((card) => (
                  <div key={card.title} className="bg-white border border-slate-200 rounded-xl p-6 space-y-2.5 shadow-xs">
                    <span className="inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-600">
                      {card.tag}
                    </span>
                    <h3 className="font-bold text-slate-900 text-base">{card.title}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{card.desc}</p>
                    <p className="text-xs font-mono font-semibold pt-2" style={{ color: accent }}>
                      {card.meta}
                    </p>
                  </div>
                ))}
              </div>
              <div className="text-center">
                <button
                  type="button"
                  onClick={() => navigateTo('contact')}
                  className="text-white text-sm font-semibold px-6 py-3 rounded-lg cursor-pointer"
                  style={{ backgroundColor: accent }}
                >
                  Request Custom Quote →
                </button>
              </div>
            </div>
          </div>
        );

      case 'blog':
        return (
          <div className="bg-slate-50 min-h-[520px] px-6 py-12">
            <div className="max-w-6xl mx-auto space-y-8">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider" style={{ color: accent }}>
                  Journal &amp; Insights
                </p>
                <h1 className="text-3xl font-bold text-slate-900 mt-1">Latest from {brandName}</h1>
              </div>
              <div className={`grid gap-6 ${isMobile ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-3'}`}>
                {niche.posts.map((post) => (
                  <article key={post.id} className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs flex flex-col">
                    <SafePhoto src={post.imageUrl} alt={post.title} fallbackBg="linear-gradient(135deg,#e2e8f0,#f8fafc)" className="aspect-[16/10]" />
                    <div className="p-5 space-y-2.5 flex-1 flex flex-col justify-between">
                      <div className="space-y-2">
                        <span className="inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-slate-600">{post.category}</span>
                        <h3 className="font-bold text-slate-900 text-base leading-snug">{post.title}</h3>
                        <p className="text-xs text-slate-600 leading-relaxed">{post.excerpt}</p>
                      </div>
                      <p className="text-[11px] text-slate-400 pt-2 border-t border-slate-100">
                        {post.author} · {post.date} · {post.readTime}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        );

      case 'about':
        return (
          <div className="bg-white min-h-[520px] px-6 py-12">
            <div className="max-w-5xl mx-auto space-y-12">
              <div className={`grid gap-10 items-center ${isMobile ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'}`}>
                <div className="space-y-4">
                  <span className="text-xs font-bold uppercase tracking-wider" style={{ color: accent }}>About Us</span>
                  <h1 className="text-3xl font-bold text-slate-900 leading-tight">
                    Trusted by Growing Customers Worldwide
                  </h1>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {businessContext ||
                      `${brandName} was built around a simple principle: combine dependable quality, clean modern design, and responsive human support.`}
                  </p>
                  <button
                    type="button"
                    onClick={() => navigateTo('contact')}
                    className="text-white text-sm font-semibold px-5 py-2.5 rounded-lg cursor-pointer"
                    style={{ backgroundColor: accent }}
                  >
                    Work With Us
                  </button>
                </div>
                <SafePhoto src={niche.heroImage} alt={brandName} fallbackBg="linear-gradient(135deg,#e2e8f0,#cbd5e1)" className="aspect-[4/3] rounded-2xl border border-slate-200" />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { n: '10k+', l: 'Happy Customers' },
                  { n: '4.9/5', l: 'Average Rating' },
                  { n: '24/7', l: 'Support Coverage' },
                  { n: '99.9%', l: 'Reliability' },
                ].map((s) => (
                  <div key={s.l} className="rounded-xl bg-slate-50 border border-slate-200 p-5 text-center">
                    <p className="text-2xl font-extrabold" style={{ color: accent }}>{s.n}</p>
                    <p className="text-xs text-slate-500 mt-1">{s.l}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 'contact':
        return (
          <div className="bg-slate-50 min-h-[520px] px-6 py-12">
            <div className={`max-w-5xl mx-auto grid gap-8 ${isMobile ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-12'}`}>
              <div className={`${isMobile ? '' : 'md:col-span-5'} space-y-4`}>
                <span className="text-xs font-bold uppercase tracking-wider" style={{ color: accent }}>Contact Us</span>
                <h1 className="text-3xl font-bold text-slate-900">Let&rsquo;s Talk</h1>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Have a question, custom project request, or support inquiry? Reach out and our team will reply within one business day.
                </p>
                <div className="space-y-3 text-sm text-slate-700 pt-2">
                  <p className="flex items-center gap-2.5"><Phone className="w-4 h-4 text-slate-400" /> +92 300 000 0000</p>
                  <p className="flex items-center gap-2.5"><Mail className="w-4 h-4 text-slate-400" /> hello@{domain}</p>
                  <p className="flex items-center gap-2.5"><MapPin className="w-4 h-4 text-slate-400" /> Mon–Sat · 9:00 AM – 7:00 PM</p>
                </div>
              </div>

              <div className={`${isMobile ? '' : 'md:col-span-7'} bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs`}>
                {contactDone ? (
                  <div className="py-10 text-center space-y-3">
                    <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                    <h2 className="text-xl font-bold text-slate-900">Message Sent!</h2>
                    <p className="text-sm text-slate-600">Thanks for contacting {brandName}. We&rsquo;ll get back to you shortly.</p>
                    <button type="button" onClick={() => setContactDone(false)} className="text-xs font-semibold underline cursor-pointer" style={{ color: accent }}>
                      Send another message
                    </button>
                  </div>
                ) : (
                  <form
                    className="space-y-4"
                    onSubmit={(e) => {
                      e.preventDefault();
                      setContactDone(true);
                      showToast('Contact inquiry sent (preview mode)');
                    }}
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input required placeholder="Your Name" className="rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900" />
                      <input required type="email" placeholder="Email Address" className="rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900" />
                    </div>
                    <input placeholder="Subject" className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900" />
                    <textarea required rows={4} placeholder="How can we help?" className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900" />
                    <button
                      type="submit"
                      className="text-white font-semibold text-sm px-6 py-3 rounded-lg cursor-pointer hover:opacity-90"
                      style={{ backgroundColor: accent }}
                    >
                      Send Message
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        );

      case 'home':
      default:
        return (
          <div>
            {/* Hero Banner */}
            <section className="relative bg-slate-900 text-white overflow-hidden">
              <SafePhoto
                src={niche.heroImage}
                alt={brandName}
                fallbackBg="linear-gradient(135deg, #0f172a 0%, #334155 100%)"
                className="absolute inset-0 w-full h-full opacity-45"
              />
              <div className="relative z-10 max-w-6xl mx-auto px-6 py-20 sm:py-24">
                <div className="max-w-2xl space-y-5">
                  <span className="inline-block rounded-full bg-white/15 backdrop-blur-sm border border-white/25 px-3.5 py-1 text-xs font-semibold">
                    {typeMeta.label}
                  </span>
                  <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.1]">
                    {heroHeading}
                  </h1>
                  <p className="text-base text-slate-200 leading-relaxed max-w-xl">
                    {heroSubtitle}
                  </p>
                  <div className="flex flex-wrap gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => navigateTo('shop')}
                      className="text-white text-sm font-semibold px-6 py-3 rounded-lg cursor-pointer shadow-md hover:opacity-95 inline-flex items-center gap-2"
                      style={{ backgroundColor: accent }}
                    >
                      {typeMeta.ctaPrimary}
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateTo('about')}
                      className="bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/30 text-white text-sm font-semibold px-6 py-3 rounded-lg cursor-pointer"
                    >
                      {typeMeta.ctaSecondary}
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* Featured Categories Strip */}
            <section className="bg-white border-b border-slate-200 px-6 py-8">
              <div className="max-w-6xl mx-auto flex items-center gap-3 overflow-x-auto pb-1">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 shrink-0 mr-1">
                  Categories:
                </span>
                {niche.categories.filter((c) => c !== 'All').map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(cat);
                      navigateTo('shop');
                    }}
                    className="shrink-0 rounded-full border border-slate-200 bg-slate-50 hover:bg-slate-900 hover:text-white px-4 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer transition-colors"
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </section>

            {/* Best-Selling Products / Core Services Grid */}
            <section className="bg-slate-50 px-6 py-14">
              <div className="max-w-6xl mx-auto space-y-8">
                <div className="flex items-end justify-between gap-4 flex-wrap">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider" style={{ color: accent }}>
                      {niche.isStore ? 'Customer Favorites' : 'Featured Packages'}
                    </p>
                    <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
                      {niche.isStore ? 'Best-Selling Products' : 'Popular Services'}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigateTo('shop')}
                    className="text-sm font-semibold cursor-pointer hover:underline"
                    style={{ color: accent }}
                  >
                    View All →
                  </button>
                </div>

                <div className={`grid gap-5 ${isMobile ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'}`}>
                  {niche.items.slice(0, 6).map(renderProductCard)}
                </div>
              </div>
            </section>

            {/* Promo Banner */}
            <section className="bg-white px-6 py-12">
              <div
                className="max-w-6xl mx-auto rounded-2xl p-8 sm:p-12 text-white flex flex-col md:flex-row md:items-center justify-between gap-6"
                style={{ background: `linear-gradient(135deg, ${accent} 0%, #0f172a 100%)` }}
              >
                <div className="space-y-2 max-w-xl">
                  <span className="text-xs font-bold uppercase tracking-wider text-white/80">
                    {niche.promoBanner.kicker}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-bold">{niche.promoBanner.title}</h2>
                  <p className="text-sm text-white/85">{niche.promoBanner.subtitle}</p>
                </div>
                <button
                  type="button"
                  onClick={() => navigateTo('shop')}
                  className="bg-white text-slate-900 font-bold text-sm px-6 py-3 rounded-lg cursor-pointer hover:bg-slate-100 shrink-0 self-start md:self-auto"
                >
                  {niche.promoBanner.cta}
                </button>
              </div>
            </section>

            {/* Customer Reviews */}
            <section className="bg-slate-50 border-t border-slate-200 px-6 py-14">
              <div className="max-w-6xl mx-auto space-y-8">
                <div className="text-center space-y-1">
                  <div className="flex justify-center gap-0.5 text-amber-400">
                    {[0, 1, 2, 3, 4].map((i) => <Star key={i} className="w-4 h-4 fill-current" />)}
                  </div>
                  <h2 className="text-2xl font-bold text-slate-900">What Our Customers Say</h2>
                </div>
                <div className={`grid gap-5 ${isMobile ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-3'}`}>
                  {niche.reviews.map((r) => (
                    <div key={r.name} className="bg-white border border-slate-200 rounded-xl p-6 space-y-3 shadow-xs">
                      <div className="flex gap-0.5 text-amber-400">
                        {[0, 1, 2, 3, 4].map((i) => <Star key={i} className="w-3.5 h-3.5 fill-current" />)}
                      </div>
                      <p className="text-sm text-slate-700 leading-relaxed">&ldquo;{r.quote}&rdquo;</p>
                      <div className="text-xs">
                        <strong className="text-slate-900">{r.name}</strong>
                        <span className="text-slate-500"> · {r.role}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Newsletter */}
            <section className="bg-white border-t border-slate-200 px-6 py-12">
              <div className="max-w-xl mx-auto text-center space-y-3">
                <h2 className="text-2xl font-bold text-slate-900">Stay Updated</h2>
                <p className="text-sm text-slate-500">
                  Subscribe for new launches, practical tips, and exclusive offers from {brandName}.
                </p>
                {newsletterDone ? (
                  <p className="text-sm font-semibold text-emerald-700">✓ Thanks for subscribing!</p>
                ) : (
                  <form
                    className="flex flex-col sm:flex-row gap-2 pt-2"
                    onSubmit={(e) => {
                      e.preventDefault();
                      setNewsletterDone(true);
                      showToast('Subscribed to newsletter (preview mode)');
                    }}
                  >
                    <input
                      required
                      type="email"
                      placeholder="Enter your email address"
                      className="flex-1 rounded-lg border border-slate-300 px-4 py-2.5 text-sm text-slate-900 focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="text-white text-sm font-semibold px-6 py-2.5 rounded-lg cursor-pointer hover:opacity-90"
                      style={{ backgroundColor: accent }}
                    >
                      Subscribe
                    </button>
                  </form>
                )}
              </div>
            </section>
          </div>
        );
    }
  };

  return (
    <BrowserFrame
      domain={domain}
      path={simulatedPath}
      viewport={viewport}
      onViewportChange={setViewport}
      onReload={() => navigateTo('home')}
      frameTone={frameTone}
      headerRight={headerRight}
      scrollContainerRef={scrollRef}
      overlay={
        toast ? (
          <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-40 pointer-events-none">
            <div className="rounded-full bg-slate-900 text-white px-4 py-2 text-xs font-medium shadow-xl flex items-center gap-2 whitespace-nowrap">
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              {toast}
            </div>
          </div>
        ) : null
      }
    >
      {/* Isolated Light-Mode WordPress / WooCommerce Site Container */}
      <div
        className="bg-white text-slate-900 min-h-[680px] flex flex-col"
        style={{ fontFamily: "'Plus Jakarta Sans', 'Inter', system-ui, sans-serif" }}
      >
        {/* Clean White Sticky Header */}
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-slate-200 px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            {isMobile && (
              <button
                type="button"
                onClick={() => setMobileMenuOpen((v) => !v)}
                className="p-1.5 -ml-1.5 text-slate-700 hover:bg-slate-100 rounded cursor-pointer"
                aria-label="Toggle menu"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            )}
            <button
              type="button"
              onClick={() => navigateTo('home')}
              className="flex items-center gap-2 cursor-pointer min-w-0"
            >
              <span
                className="w-8 h-8 rounded-lg text-white font-extrabold text-sm flex items-center justify-center shrink-0"
                style={{ backgroundColor: accent }}
              >
                {brandName.charAt(0).toUpperCase()}
              </span>
              <span className="font-bold text-slate-900 text-base truncate">{brandName}</span>
            </button>
          </div>

          {!isMobile && (
            <nav className="flex items-center gap-5">
              {navItems.map((n) => {
                const isActive =
                  activePage === n.route || (activePage === 'product' && n.route === 'shop');
                return (
                  <button
                    key={n.route}
                    type="button"
                    onClick={() => navigateTo(n.route)}
                    className={`text-sm cursor-pointer transition-colors ${
                      isActive ? 'font-bold text-slate-900' : 'font-medium text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {n.label}
                  </button>
                );
              })}
            </nav>
          )}

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
              title="Search"
            >
              <Search className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => navigateTo('cart')}
              className="relative p-2 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
              title="View cart"
            >
              <ShoppingBag className="w-4 h-4" />
              {cartCount > 0 && (
                <span
                  className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold text-white flex items-center justify-center"
                  style={{ backgroundColor: accent }}
                >
                  {cartCount}
                </span>
              )}
            </button>
            {!isMobile && (
              <button
                type="button"
                onClick={() => navigateTo('contact')}
                className="text-white text-xs font-semibold px-4 py-2 rounded-lg cursor-pointer hover:opacity-90"
                style={{ backgroundColor: accent }}
              >
                {typeMeta.ctaPrimary}
              </button>
            )}
          </div>
        </header>

        {/* Inline Search Bar */}
        {searchOpen && (
          <div className="bg-slate-50 border-b border-slate-200 px-6 py-3">
            <div className="max-w-lg mx-auto flex items-center gap-2">
              <Search className="w-4 h-4 text-slate-400" />
              <input
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (activePage !== 'shop') navigateTo('shop');
                }}
                placeholder={`Search ${niche.primaryLabel.toLowerCase()}...`}
                className="flex-1 bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-sm text-slate-900 focus:outline-none"
                autoFocus
              />
            </div>
          </div>
        )}

        {/* Mobile Drawer */}
        {isMobile && mobileMenuOpen && (
          <div className="bg-white border-b border-slate-200 px-4 py-3 space-y-1">
            {navItems.map((n) => (
              <button
                key={n.route}
                type="button"
                onClick={() => navigateTo(n.route)}
                className="w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                {n.label}
              </button>
            ))}
          </div>
        )}

        {/* Active Routed Page */}
        <main className="flex-1">{renderActivePage()}</main>

        {/* Complete Multi-Column WordPress Footer (#0F172A) */}
        <footer className="bg-[#0F172A] text-slate-300 px-6 pt-12 pb-8">
          <div className="max-w-6xl mx-auto space-y-10">
            <div className={`grid gap-8 ${isMobile ? 'grid-cols-1' : 'grid-cols-2 md:grid-cols-4'}`}>
              <div className="space-y-3">
                <p className="font-bold text-white text-base">{brandName}</p>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {typeMeta.taglineDefault}. Built for fast mobile browsing, clear navigation, and reliable customer support.
                </p>
              </div>

              <div className="space-y-2.5 text-xs">
                <p className="font-bold uppercase tracking-wider text-white">Quick Links</p>
                <div className="flex flex-col items-start gap-2 text-slate-400">
                  <button type="button" onClick={() => navigateTo('home')} className="hover:text-white cursor-pointer">Home</button>
                  <button type="button" onClick={() => navigateTo('shop')} className="hover:text-white cursor-pointer">{niche.primaryLabel}</button>
                  <button type="button" onClick={() => navigateTo('services')} className="hover:text-white cursor-pointer">Solutions</button>
                  <button type="button" onClick={() => navigateTo('blog')} className="hover:text-white cursor-pointer">Blog</button>
                  <button type="button" onClick={() => navigateTo('about')} className="hover:text-white cursor-pointer">About</button>
                  <button type="button" onClick={() => navigateTo('contact')} className="hover:text-white cursor-pointer">Contact</button>
                </div>
              </div>

              <div className="space-y-2.5 text-xs">
                <p className="font-bold uppercase tracking-wider text-white">Categories</p>
                <div className="flex flex-col items-start gap-2 text-slate-400">
                  {niche.categories.filter((c) => c !== 'All').slice(0, 4).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        setSelectedCategory(cat);
                        navigateTo('shop');
                      }}
                      className="hover:text-white cursor-pointer"
                    >
                      {cat}
                    </button>
                  ))}
                  <button type="button" onClick={() => navigateTo('cart')} className="hover:text-white cursor-pointer">Cart &amp; Checkout</button>
                </div>
              </div>

              <div className="space-y-2.5 text-xs">
                <p className="font-bold uppercase tracking-wider text-white">Contact Details</p>
                <div className="space-y-1.5 text-slate-400">
                  <p>hello@{domain}</p>
                  <p>+92 300 000 0000</p>
                  <p>Mon–Sat · 9 AM – 7 PM</p>
                </div>
              </div>
            </div>

            <div className="border-t border-slate-800 pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-400">
              <span>© 2026 {brandName}. All rights reserved.</span>
              <span>
                Powered by DevBlueprint ·{' '}
                <a
                  href="https://codewithabdal.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-400 font-semibold hover:underline"
                >
                  codewithabdal.com
                </a>
              </span>
            </div>
          </div>
        </footer>
      </div>
    </BrowserFrame>
  );
}
