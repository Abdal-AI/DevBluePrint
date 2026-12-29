import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Globe,
  Monitor,
  Package,
  Search,
  ShoppingCart,
  Smartphone,
  Star,
  Tablet,
  Truck,
  Calendar,
  Mail,
} from 'lucide-react';
import type { WireframeData, WireframeSection } from '@shared/types';

interface WireframePreviewProps {
  wireframe: WireframeData;
}

export function WireframePreview({ wireframe }: WireframePreviewProps) {
  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const pages = useMemo(() => {
    const links = wireframe.navLinks?.length ? wireframe.navLinks : ['Home'];
    return links;
  }, [wireframe.navLinks]);
  const [activePage, setActivePage] = useState<string>(pages[0] || 'Home');

  const visibleSections = useMemo(() => {
    const exact = wireframe.sections.filter(
      (s) => s.page && s.page.toLowerCase() === activePage.toLowerCase()
    );
    if (exact.length > 0) return exact;
    if (activePage.toLowerCase() === 'home') return wireframe.sections.slice(0, 5);
    return wireframe.sections.filter((s) => !s.page).slice(0, 3).length
      ? wireframe.sections.filter((s) => !s.page).slice(0, 3)
      : wireframe.sections.slice(0, 2);
  }, [wireframe.sections, activePage]);

  const widthClass =
    viewport === 'mobile'
      ? 'max-w-[390px]'
      : viewport === 'tablet'
      ? 'max-w-[768px]'
      : 'max-w-full';

  const renderSection = (s: WireframeSection, idx: number) => {
    switch (s.type) {
      case 'hero':
        return (
          <section
            key={idx}
            className="rounded-xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white px-6 py-12 sm:py-16 text-center space-y-4"
          >
            <span className="inline-block rounded-full bg-white/10 border border-white/15 px-3 py-1 text-[11px] font-medium text-indigo-200 uppercase tracking-wider">
              {wireframe.tagline || 'Featured Launch'}
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight max-w-xl mx-auto leading-tight">
              {s.heading}
            </h2>
            {s.subheading && (
              <p className="text-sm text-slate-300 max-w-lg mx-auto leading-relaxed">
                {s.subheading}
              </p>
            )}
            <div className="pt-2 flex items-center justify-center gap-3 flex-wrap">
              <span className="rounded-lg bg-indigo-500 px-5 py-2.5 text-xs font-semibold text-white shadow">
                {s.ctaText || 'Explore Now'}
              </span>
              <span className="rounded-lg border border-white/25 px-5 py-2.5 text-xs font-semibold text-slate-200">
                Learn More
              </span>
            </div>
          </section>
        );

      case 'stats':
        return (
          <section key={idx} className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {(s.items || []).map((item, i) => (
              <div
                key={i}
                className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-center"
              >
                <p className="text-xl font-extrabold text-indigo-600 font-mono">{item.title}</p>
                <p className="text-[11px] text-slate-500 font-medium mt-0.5">{item.subtitle}</p>
              </div>
            ))}
          </section>
        );

      case 'product-grid':
        return (
          <section key={idx} className="space-y-4">
            <div className="flex items-end justify-between gap-2 flex-wrap">
              <div>
                <h3 className="font-bold text-slate-900 text-lg">{s.heading}</h3>
                {s.subheading && <p className="text-xs text-slate-500">{s.subheading}</p>}
              </div>
              <span className="text-xs font-semibold text-indigo-600">{s.ctaText || 'View All'} →</span>
            </div>
            <div className={`grid gap-3.5 ${viewport === 'mobile' ? 'grid-cols-2' : 'grid-cols-2 md:grid-cols-4'}`}>
              {(s.items && s.items.length > 0
                ? s.items
                : [
                    { title: 'Product Item 1', subtitle: 'Variant ready', price: '$49', tag: 'New' },
                    { title: 'Product Item 2', subtitle: 'In stock', price: '$65' },
                    { title: 'Product Item 3', subtitle: 'Bestseller', price: '$89', tag: 'Popular' },
                    { title: 'Product Item 4', subtitle: 'Limited', price: '$54' },
                  ]
              ).map((item, i) => (
                <div key={i} className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                  <div className="h-28 bg-slate-100 relative flex items-center justify-center text-slate-300">
                    <Package className="w-8 h-8" />
                    {item.tag && (
                      <span className="absolute top-2 left-2 rounded-md bg-slate-900 text-white text-[10px] font-semibold px-1.5 py-0.5">
                        {item.tag}
                      </span>
                    )}
                  </div>
                  <div className="p-3 space-y-1">
                    <p className="font-semibold text-slate-900 text-xs truncate">{item.title}</p>
                    <p className="text-[10px] text-slate-500 truncate">{item.subtitle || 'Multiple options'}</p>
                    <div className="pt-1 flex items-center justify-between">
                      <span className="font-mono font-bold text-xs text-slate-900">{item.price || '$49'}</span>
                      <span className="rounded bg-indigo-50 text-indigo-700 text-[10px] font-semibold px-1.5 py-0.5">
                        + Cart
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        );

      case 'service-grid':
      case 'features':
        return (
          <section key={idx} className="space-y-4">
            <div className="text-center max-w-lg mx-auto">
              <h3 className="font-bold text-slate-900 text-lg">{s.heading}</h3>
              {s.subheading && <p className="text-xs text-slate-500 mt-0.5">{s.subheading}</p>}
            </div>
            <div className={`grid gap-3.5 ${viewport === 'mobile' ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-3'}`}>
              {(s.items || []).map((item, i) => (
                <div key={i} className="rounded-xl border border-slate-200 bg-white p-4 space-y-1.5">
                  {item.tag && (
                    <span className="inline-block rounded bg-indigo-50 text-indigo-700 px-1.5 py-0.5 text-[10px] font-semibold">
                      {item.tag}
                    </span>
                  )}
                  <h4 className="font-bold text-slate-900 text-sm">{item.title}</h4>
                  <p className="text-xs text-slate-500 leading-relaxed">{item.subtitle}</p>
                  {item.price && <p className="font-mono font-bold text-xs text-indigo-600 pt-1">{item.price}</p>}
                </div>
              ))}
            </div>
          </section>
        );

      case 'tracking':
        return (
          <section key={idx} className="rounded-xl border border-indigo-100 bg-indigo-50/40 p-5 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0">
                <Truck className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base">{s.heading}</h3>
                <p className="text-xs text-slate-600">{s.subheading}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <div className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-400">
                Enter Order ID (e.g., #ORD-10482)
              </div>
              <span className="rounded-lg bg-indigo-600 text-white px-4 py-2 text-xs font-semibold">
                {s.ctaText || 'Track'}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
              {(s.items || []).map((step, i) => (
                <div
                  key={i}
                  className={`rounded-lg border p-2.5 text-xs ${
                    i < 2 ? 'bg-white border-emerald-200' : 'bg-white/60 border-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-1 font-semibold text-slate-800">
                    <CheckCircle2 className={`w-3.5 h-3.5 ${i < 2 ? 'text-emerald-600' : 'text-slate-300'}`} />
                    <span className="truncate">{step.title}</span>
                  </div>
                  <p className="text-[10px] text-slate-500 mt-0.5">{step.subtitle}</p>
                </div>
              ))}
            </div>
          </section>
        );

      case 'checkout':
        return (
          <section key={idx} className="rounded-xl border border-slate-200 bg-slate-50 p-5 space-y-3">
            <div className="flex items-center gap-2">
              <ShoppingCart className="w-4 h-4 text-indigo-600" />
              <h3 className="font-bold text-slate-900 text-base">{s.heading}</h3>
            </div>
            <div className={`grid gap-4 ${viewport === 'mobile' ? 'grid-cols-1' : 'grid-cols-3'}`}>
              <div className={`${viewport === 'mobile' ? '' : 'col-span-2'} space-y-2`}>
                <div className="h-8 rounded border border-slate-200 bg-white px-2.5 flex items-center text-[11px] text-slate-400">
                  Full Name &amp; Contact Phone
                </div>
                <div className="h-8 rounded border border-slate-200 bg-white px-2.5 flex items-center text-[11px] text-slate-400">
                  Shipping Address &amp; City
                </div>
                <div className="flex gap-2">
                  <div className="flex-1 h-8 rounded border border-indigo-300 bg-indigo-50 px-2.5 flex items-center text-[10px] font-semibold text-indigo-700">
                    Card / Wallet
                  </div>
                  <div className="flex-1 h-8 rounded border border-slate-200 bg-white px-2.5 flex items-center text-[10px] font-medium text-slate-600">
                    Cash on Delivery
                  </div>
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-white p-3 space-y-2">
                <p className="text-[11px] font-bold text-slate-800">Order Summary</p>
                <div className="flex justify-between text-[10px] text-slate-500">
                  <span>Subtotal</span>
                  <span>$137.00</span>
                </div>
                <div className="flex justify-between text-[10px] text-slate-500">
                  <span>Shipping</span>
                  <span>Free</span>
                </div>
                <div className="border-t border-slate-100 pt-1.5 flex justify-between text-xs font-bold text-slate-900">
                  <span>Total</span>
                  <span>$137.00</span>
                </div>
                <div className="rounded bg-slate-900 text-white text-center py-1.5 text-[10px] font-semibold">
                  {s.ctaText || 'Place Order'}
                </div>
              </div>
            </div>
          </section>
        );

      case 'booking':
        return (
          <section key={idx} className="rounded-xl border border-indigo-100 bg-indigo-50/40 p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-indigo-600" />
              <h3 className="font-bold text-slate-900 text-base">{s.heading}</h3>
            </div>
            <p className="text-xs text-slate-600">{s.subheading}</p>
            <div className="grid grid-cols-3 gap-2">
              {['10:00 AM', '12:30 PM', '3:00 PM'].map((slot) => (
                <div key={slot} className="rounded-lg border border-slate-200 bg-white py-2 text-center text-xs font-semibold text-slate-700">
                  {slot}
                </div>
              ))}
            </div>
            <div className="rounded-lg bg-indigo-600 text-white text-center py-2 text-xs font-semibold">
              {s.ctaText || 'Confirm Appointment'}
            </div>
          </section>
        );

      case 'testimonials':
        return (
          <section key={idx} className="space-y-3">
            <h3 className="font-bold text-slate-900 text-base text-center">{s.heading}</h3>
            <div className={`grid gap-3 ${viewport === 'mobile' ? 'grid-cols-1' : 'grid-cols-2'}`}>
              {(s.items || []).map((t, i) => (
                <div key={i} className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
                  <div className="flex gap-0.5 text-amber-400">
                    {[0, 1, 2, 3, 4].map((k) => (
                      <Star key={k} className="w-3.5 h-3.5 fill-current" />
                    ))}
                  </div>
                  <p className="text-xs text-slate-700 italic">{t.subtitle}</p>
                  <p className="text-[11px] font-bold text-slate-900">
                    {t.title} <span className="font-normal text-slate-500">· {t.tag}</span>
                  </p>
                </div>
              ))}
            </div>
          </section>
        );

      case 'faq':
        return (
          <section key={idx} className="space-y-2.5">
            <h3 className="font-bold text-slate-900 text-base">{s.heading}</h3>
            {(s.items || []).map((item, i) => (
              <div key={i} className="rounded-lg border border-slate-200 bg-white p-3.5">
                <p className="font-semibold text-slate-900 text-xs">{item.title}</p>
                <p className="text-xs text-slate-500 mt-1">{item.subtitle}</p>
              </div>
            ))}
          </section>
        );

      case 'contact':
        return (
          <section key={idx} className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-indigo-600" />
              <h3 className="font-bold text-slate-900 text-base">{s.heading}</h3>
            </div>
            <p className="text-xs text-slate-500">{s.subheading}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-3 flex items-center text-xs text-slate-400">Your Name</div>
              <div className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-3 flex items-center text-xs text-slate-400">Email Address</div>
            </div>
            <div className="h-16 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-400">How can we help?</div>
            <span className="inline-block rounded-lg bg-slate-900 text-white px-4 py-2 text-xs font-semibold">
              {s.ctaText || 'Send Message'}
            </span>
          </section>
        );

      case 'about':
        return (
          <section key={idx} className="rounded-xl border border-slate-200 bg-slate-50 p-6 space-y-2">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-indigo-600">About Us</span>
            <h3 className="font-bold text-slate-900 text-lg">{s.heading}</h3>
            <p className="text-xs text-slate-600 leading-relaxed max-w-2xl">{s.subheading}</p>
          </section>
        );

      case 'cta':
      default:
        return (
          <section
            key={idx}
            className="rounded-xl bg-indigo-600 text-white px-6 py-8 text-center space-y-3"
          >
            <h3 className="font-bold text-lg sm:text-xl">{s.heading}</h3>
            {s.subheading && <p className="text-xs text-indigo-100 max-w-md mx-auto">{s.subheading}</p>}
            <span className="inline-block rounded-lg bg-white text-indigo-700 px-5 py-2 text-xs font-bold shadow">
              {s.ctaText || 'Get Started'}
            </span>
          </section>
        );
    }
  };

  return (
    <div className="space-y-4">
      {/* Controls Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-semibold text-slate-500 mr-1">Preview Page:</span>
          {pages.map((page) => (
            <button
              key={page}
              type="button"
              onClick={() => setActivePage(page)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                activePage === page
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {page}
            </button>
          ))}
        </div>

        <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 p-1 self-start sm:self-auto">
          {[
            { id: 'desktop' as const, icon: Monitor, label: 'Desktop' },
            { id: 'tablet' as const, icon: Tablet, label: 'Tablet' },
            { id: 'mobile' as const, icon: Smartphone, label: 'Mobile' },
          ].map(({ id, icon: Icon, label }) => (
            <button
              key={id}
              type="button"
              onClick={() => setViewport(id)}
              title={label}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer transition-all ${
                viewport === id
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Browser Wireframe Canvas */}
      <div className="flex justify-center bg-slate-100/80 border border-slate-200 rounded-2xl p-3 sm:p-6 overflow-hidden">
        <div
          className={`w-full ${widthClass} transition-all duration-300 rounded-2xl border border-slate-300 bg-white shadow-xl overflow-hidden`}
        >
          {/* Mock Browser Chrome */}
          <div className="h-10 bg-slate-100 border-b border-slate-200 px-3 flex items-center gap-3">
            <div className="flex gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
            </div>
            <div className="flex-1 h-6 rounded-md bg-white border border-slate-200 px-2.5 flex items-center gap-1.5 text-[11px] text-slate-500 font-mono truncate">
              <Globe className="w-3 h-3 text-slate-400 shrink-0" />
              <span className="truncate">
                https://{wireframe.brandName.toLowerCase().replace(/[^a-z0-9]/g, '') || 'yourbrand'}.com/
                {activePage.toLowerCase() === 'home' ? '' : activePage.toLowerCase()}
              </span>
            </div>
          </div>

          {/* Site Navigation Bar */}
          <nav className="border-b border-slate-200 bg-white px-4 sm:px-6 h-14 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-md bg-indigo-600 text-white text-[10px] font-bold flex items-center justify-center">
                {wireframe.brandName.charAt(0).toUpperCase()}
              </div>
              <span className="font-bold text-slate-900 text-sm truncate">{wireframe.brandName}</span>
            </div>

            {viewport !== 'mobile' && (
              <div className="flex items-center gap-4">
                {pages.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setActivePage(p)}
                    className={`text-xs font-medium cursor-pointer transition-colors ${
                      activePage === p ? 'text-indigo-600 font-semibold' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            )}

            <div className="flex items-center gap-2 text-slate-500">
              <Search className="w-4 h-4" />
              <ShoppingCart className="w-4 h-4" />
            </div>
          </nav>

          {/* Dynamic Sections */}
          <div className="p-4 sm:p-6 space-y-6 bg-white">
            {visibleSections.map((s, idx) => renderSection(s, idx))}
          </div>

          {/* Footer */}
          <footer className="bg-slate-900 text-slate-300 px-6 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div>
              <p className="font-bold text-white">{wireframe.brandName}</p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Interactive AI-generated wireframe preview · Sections: {wireframe.sections.length}
              </p>
            </div>
            <div className="flex flex-wrap gap-3 text-[11px] text-slate-400">
              {(wireframe.footerLinks || ['Privacy', 'Terms', 'Returns', 'Support']).map((link) => (
                <span key={link}>{link}</span>
              ))}
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}
