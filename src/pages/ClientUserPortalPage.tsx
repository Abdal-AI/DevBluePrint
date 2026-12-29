import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  ClipboardList,
  Lock,
  LogOut,
  Plus,
  ShieldAlert,
  Sparkles,
  Wand2,
} from 'lucide-react';
import type { CurrencyCode } from '@shared/types';
import { WEBSITE_TYPES, type WebsiteTypeId } from '@shared/templateTypes';
import { formatCurrency } from '@shared/pricing';
import {
  api,
  clearStoredSession,
  type AuthSessionInfo,
  type ClientPortalSubmission,
} from '@/lib/api';
import { WordPressLivePreview } from '@/components/preview/WordPressLivePreview';
import { FeatureBreakdownTable } from '@/components/FeatureBreakdownTable';
import { ScopeCreepPanel } from '@/components/ScopeCreepPanel';
import { SiteFooter } from '@/components/SiteFooter';
import { ScopingGenerationSkeleton } from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/Toast';

const SAMPLE_BRIEFS = [
  {
    label: 'AI & Web Agency',
    clientName: 'NovaForge Digital',
    businessContext: 'Full-service digital agency offering AI automation, custom web development, and brand identity for startups.',
    platformFocus: 'Custom Web' as const,
    rawBrief:
      'We need a modern agency website highlighting our services (AI Automation, Web Development, Branding), selected case studies portfolio, client testimonials, our 4-step process, and a Book a Call contact section.',
    targetPages: 'Home, Services, Work, About, Contact',
    designPreferences: 'Bold editorial dark & emerald studio aesthetic',
    integrations: 'Calendly booking, Contact form email alerts',
  },
  {
    label: 'Restaurant Website',
    clientName: 'Saffron & Ember',
    businessContext: 'Artisan wood-fired restaurant and cafe serving seasonal starters, mains, desserts, and craft drinks.',
    platformFocus: 'WordPress' as const,
    rawBrief:
      'Build a warm restaurant website with an atmospheric hero, interactive categorized food menu (Starters, Mains, Desserts, Drinks), chef specials, diner reviews, opening hours, and a Reserve a Table form.',
    targetPages: 'Home, Menu, Story, Reviews, Reserve',
    designPreferences: 'Warm terracotta, charcoal, cream, serif headlines',
    integrations: 'Table reservation form, Google Maps',
  },
  {
    label: 'SaaS Product Landing',
    clientName: 'MetricPulse',
    businessContext: 'B2B analytics SaaS helping remote teams track KPIs, alerts, and automated weekly reports.',
    platformFocus: 'Custom Web' as const,
    rawBrief:
      'I need a clean SaaS landing page with product hero and dashboard showcase, feature highlights, interactive Monthly/Annual pricing toggle, FAQ accordion, testimonials, and Start Free Trial CTAs.',
    targetPages: 'Product, Features, Pricing, FAQ, Contact',
    designPreferences: 'Crisp minimalist modern tech palette',
    integrations: 'Stripe billing, Analytics tracking',
  },
  {
    label: 'Skincare E-Commerce',
    clientName: 'Aura Botanicals',
    businessContext: 'Organic skincare brand selling vitamin C serums, cleansers, and ritual gift bundles.',
    platformFocus: 'WooCommerce' as const,
    rawBrief:
      'I need a WooCommerce online store for my organic skincare brand with product category filters, mini-cart drawer, Cash on Delivery & card checkout, WhatsApp chat button, and order tracking.',
    targetPages: 'Home, Shop, Track Order, About, Contact',
    designPreferences: 'Soft botanical earth tones and airy white space',
    integrations: 'COD, JazzCash, WhatsApp, Courier Tracking',
  },
];

export function ClientUserPortalPage() {
  const { notify } = useToast();

  const [session, setSession] = useState<AuthSessionInfo | null>(null);
  const [authChecked, setAuthChecked] = useState(false);

  const [activeTab, setActiveTab] = useState<'create' | 'submissions'>('create');
  const [submissions, setSubmissions] = useState<ClientPortalSubmission[]>([]);
  const [activeDraft, setActiveDraft] = useState<ClientPortalSubmission | null>(null);
  const [viewingLocked, setViewingLocked] = useState<ClientPortalSubmission | null>(null);

  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [businessContext, setBusinessContext] = useState('');
  const [platformFocus, setPlatformFocus] = useState<'WordPress' | 'WooCommerce' | 'Custom Web'>('WooCommerce');
  const [selectedCategory, setSelectedCategory] = useState<'auto' | WebsiteTypeId>('auto');
  const [rawBrief, setRawBrief] = useState('');
  const [targetPages, setTargetPages] = useState('');
  const [designPreferences, setDesignPreferences] = useState('');
  const [integrations, setIntegrations] = useState('');
  const [currency, setCurrency] = useState<CurrencyCode>('USD');

  const [isBuilding, setIsBuilding] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [exclusionsChecked, setExclusionsChecked] = useState(false);
  const [isLocking, setIsLocking] = useState(false);

  const loadSubmissions = async () => {
    try {
      const list = await api.getUserSubmissions();
      setSubmissions(list);
    } catch {
      // handled cleanly by auth gate
    }
  };

  useEffect(() => {
    api
      .getSessionMe()
      .then(async (resp) => {
        if (resp.authenticated && resp.session) {
          setSession(resp.session);
          setClientEmail(resp.session.email);
          if (resp.session.role === 'user') {
            await loadSubmissions();
          }
        }
      })
      .finally(() => setAuthChecked(true));
  }, []);

  const handleLogout = () => {
    clearStoredSession();
    window.location.href = '/user-login.html';
  };

  const applySample = (s: (typeof SAMPLE_BRIEFS)[number]) => {
    setClientName(s.clientName);
    setBusinessContext(s.businessContext);
    setPlatformFocus(s.platformFocus);
    setRawBrief(s.rawBrief);
    setTargetPages(s.targetPages);
    setDesignPreferences(s.designPreferences);
    setIntegrations(s.integrations);
    notify(`Loaded sample brief: ${s.label}`, 'info');
  };

  const handleBuildDraft = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsBuilding(true);
    setExclusionsChecked(false);
    try {
      const effectiveTargetPages =
        selectedCategory !== 'auto'
          ? `${selectedCategory} ${targetPages}`.trim()
          : targetPages.trim();

      const draft = await api.createClientDraft({
        clientName: clientName.trim(),
        clientEmail: clientEmail.trim() || undefined,
        businessContext: businessContext.trim(),
        rawBrief: rawBrief.trim(),
        targetPages: effectiveTargetPages,
        designPreferences: designPreferences.trim(),
        integrations: integrations.trim(),
        platformFocus,
        currency,
      });
      setActiveDraft(draft);
      await loadSubmissions();
      notify('Scope & live WordPress preview ready! Review features and lock when ready.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to build proposal draft', 'error');
    } finally {
      setIsBuilding(false);
    }
  };

  const handleToggleOptional = async (featureId: string, nextSelected: boolean) => {
    if (!activeDraft || activeDraft.submissionStatus === 'LOCKED') return;
    setTogglingId(featureId);
    try {
      const updated = await api.toggleClientDraftFeature(activeDraft.id, featureId, nextSelected);
      setActiveDraft(updated);
      notify(nextSelected ? 'Add-on enabled — preview & total updated!' : 'Add-on removed.', 'info');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Toggle failed', 'error');
    } finally {
      setTogglingId(null);
    }
  };

  const handleLockAndSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDraft) return;
    if (!exclusionsChecked) {
      notify('Please acknowledge the excluded items before locking your submission.', 'error');
      return;
    }
    setIsLocking(true);
    try {
      const locked = await api.lockClientSubmission({
        proposalId: activeDraft.id,
        approvedByName: activeDraft.clientName,
        exclusionsAcknowledged: true,
        clientEmail: clientEmail.trim() || undefined,
      });
      setActiveDraft(null);
      setViewingLocked(locked);
      await loadSubmissions();
      setActiveTab('submissions');
      notify('Proposal locked & submitted to the Admin Console inbox!', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Lock & submit failed', 'error');
    } finally {
      setIsLocking(false);
    }
  };

  if (!authChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-emerald-400 border-t-transparent animate-spin" />
      </div>
    );
  }

  // Strictly require role === "user"
  if (!session || session.role !== 'user') {
    return (
      <div className="min-h-screen flex flex-col justify-between relative overflow-x-hidden">
        <div className="fixed inset-0 iso-grid-bg pointer-events-none z-0 opacity-60" />
        <main className="flex-1 flex items-center justify-center p-6 relative z-10">
          <div className="glass-card max-w-md w-full p-8 text-center space-y-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 flex items-center justify-center mx-auto">
              <Lock className="w-5 h-5" />
            </div>
            <span className="status-badge">Client Portal</span>
            <h1 className="text-xl font-semibold text-white">Client Access Required</h1>
            <p className="text-sm text-[#9ca3af] leading-relaxed">
              {session?.role === 'admin'
                ? 'You are signed in as an Admin. Per DevBlueprint policy, only clients can create, edit, and lock new proposals.'
                : 'Please sign in with your client account to build your website scope, preview your storefront, and lock your requirements.'}
            </p>
            <div className="flex flex-col sm:flex-row gap-2.5 justify-center pt-2">
              <a href="/user-login.html" className="btn-primary text-sm inline-flex items-center justify-center">
                Go to Client Login
              </a>
              {session?.role === 'admin' && (
                <Link
                  to="/dashboard"
                  className="glass-button-subtle rounded-[10px] px-4 py-3 text-sm font-semibold inline-flex items-center justify-center"
                >
                  Back to Admin Console
                </Link>
              )}
            </div>
          </div>
        </main>
        <SiteFooter compact />
      </div>
    );
  }

  const lockedCount = submissions.filter((s) => s.submissionStatus === 'LOCKED').length;

  return (
    <div className="min-h-screen flex flex-col relative overflow-x-hidden">
      <div className="fixed inset-0 iso-grid-bg pointer-events-none z-0 opacity-65" />
      <div className="fixed top-[-220px] right-[-140px] w-[620px] h-[620px] emerald-hero-glow pointer-events-none z-0 opacity-70" />

      {/* Unified Glass Header */}
      <header className="glass-nav sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Link to="/" className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-400/40 flex items-center justify-center shrink-0">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M12 2L21 7V17L12 22L3 17V7L12 2Z" stroke="#34D399" strokeWidth="1.8" />
                <path d="M12 22V12M12 12L21 7M12 12L3 7" stroke="#F8FAFC" strokeWidth="1.5" strokeOpacity="0.85" />
              </svg>
            </Link>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-white text-sm">
                  Dev<span className="text-[#4ade80]">Blueprint</span>
                </span>
                <span className="status-badge hidden sm:inline-flex">Client Portal</span>
              </div>
              <span className="text-[11px] text-[#9ca3af] block -mt-0.5 truncate">{session.email}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setActiveTab('create');
                setViewingLocked(null);
              }}
              className={`inline-flex items-center gap-1.5 rounded-[10px] px-3.5 py-2 text-xs font-semibold cursor-pointer transition-all ${
                activeTab === 'create'
                  ? 'btn-primary !py-2 !px-3.5'
                  : 'glass-button-subtle'
              }`}
            >
              <Plus className="w-3.5 h-3.5" />
              New Proposal
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('submissions')}
              className={`inline-flex items-center gap-1.5 rounded-[10px] px-3.5 py-2 text-xs font-semibold cursor-pointer transition-all ${
                activeTab === 'submissions'
                  ? 'btn-primary !py-2 !px-3.5'
                  : 'glass-button-subtle'
              }`}
            >
              <ClipboardList className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">My Submissions</span> ({lockedCount})
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="glass-button-subtle inline-flex items-center gap-1 rounded-[10px] px-3 py-2 text-xs font-medium cursor-pointer"
              title="Sign out"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 space-y-8 relative z-10">
        {activeTab === 'create' && (
          <>
            {isBuilding ? (
              <div className="max-w-3xl mx-auto">
                <ScopingGenerationSkeleton label="Building your itemized quote & live WordPress preview..." />
              </div>
            ) : !activeDraft ? (
              <div className="max-w-3xl mx-auto space-y-6">
                <div className="space-y-2">
                  <span className="status-badge">Client Portal · Step 1</span>
                  <h1 className="text-3xl font-semibold tracking-tight text-white">
                    Tell Us About Your Website
                  </h1>
                  <p className="text-sm text-[#9ca3af]">
                    Describe your project below to generate an instant interactive WordPress preview and transparent estimate. Toggle optional features before locking &amp; submitting your brief.
                  </p>
                </div>

                <div className="glass-card !p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <span className="text-xs font-semibold text-[#4ade80] flex items-center gap-1.5">
                    <Wand2 className="w-4 h-4" /> Load a sample brief:
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {SAMPLE_BRIEFS.map((s) => (
                      <button
                        key={s.label}
                        type="button"
                        onClick={() => applySample(s)}
                        className="glass-button-subtle rounded-full text-xs font-medium px-3.5 py-1.5 cursor-pointer"
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>

                <form onSubmit={handleBuildDraft} className="glass-card p-6 sm:p-8 space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-mono uppercase tracking-wider text-[#9ca3af] mb-1.5">
                        Your Name / Brand Name *
                      </label>
                      <input
                        required
                        value={clientName}
                        onChange={(e) => setClientName(e.target.value)}
                        placeholder="e.g., Khaas Apparel"
                        className="input-dark text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-mono uppercase tracking-wider text-[#9ca3af] mb-1.5">
                        Contact Email *
                      </label>
                      <input
                        required
                        type="email"
                        value={clientEmail}
                        onChange={(e) => setClientEmail(e.target.value)}
                        className="input-dark text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-mono uppercase tracking-wider text-[#9ca3af] mb-1.5">
                        Website Template (18 Types)
                      </label>
                      <select
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value as 'auto' | WebsiteTypeId)}
                        className="input-dark glass-select text-sm"
                      >
                        <option value="auto">Auto-Detect from Brief</option>
                        {WEBSITE_TYPES.map((t, i) => (
                          <option key={t.id} value={t.id}>
                            {i + 1}. {t.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-mono uppercase tracking-wider text-[#9ca3af] mb-1.5">
                        Platform Focus
                      </label>
                      <select
                        value={platformFocus}
                        onChange={(e) => setPlatformFocus(e.target.value as typeof platformFocus)}
                        className="input-dark glass-select text-sm"
                      >
                        <option value="WooCommerce">WooCommerce Online Store</option>
                        <option value="WordPress">WordPress Website</option>
                        <option value="Custom Web">Custom Web Application</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-mono uppercase tracking-wider text-[#9ca3af] mb-1.5">
                        Preferred Currency
                      </label>
                      <select
                        value={currency}
                        onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                        className="input-dark glass-select text-sm"
                      >
                        <option value="USD">USD ($)</option>
                        <option value="PKR">PKR (Rs)</option>
                        <option value="EUR">EUR (€)</option>
                        <option value="GBP">GBP (£)</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-mono uppercase tracking-wider text-[#9ca3af] mb-1.5">
                      Project Brief &amp; Requirements *
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={rawBrief}
                      onChange={(e) => setRawBrief(e.target.value)}
                      placeholder="Describe the pages, products, payment gateways, or booking features you need..."
                      className="input-dark text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-mono uppercase tracking-wider text-[#9ca3af] mb-1.5">
                        Design Preferences (Optional)
                      </label>
                      <input
                        value={designPreferences}
                        onChange={(e) => setDesignPreferences(e.target.value)}
                        placeholder="Minimal, warm tones, modern serif..."
                        className="input-dark text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-mono uppercase tracking-wider text-[#9ca3af] mb-1.5">
                        Integrations (Optional)
                      </label>
                      <input
                        value={integrations}
                        onChange={(e) => setIntegrations(e.target.value)}
                        placeholder="JazzCash, EasyPaisa, TCS Tracking..."
                        className="input-dark text-sm"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      className="btn-primary inline-flex items-center gap-2 text-sm px-6 py-3"
                    >
                      <Sparkles className="w-4 h-4" />
                      Build Scope &amp; Live Preview
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              <div className="space-y-8">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <span className="status-badge">Draft — Customize before locking</span>
                    <h1 className="text-2xl sm:text-3xl font-semibold text-white mt-2">
                      {activeDraft.projectTitle}
                    </h1>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveDraft(null)}
                    className="glass-button-subtle self-start rounded-[10px] px-4 py-2 text-xs font-semibold cursor-pointer"
                  >
                    Start Over
                  </button>
                </div>

                {/* Dynamic AI-Generated Custom Website Preview */}
                <WordPressLivePreview
                  proposalId={activeDraft.id}
                  wireframe={activeDraft.wireframeJson}
                  clientName={activeDraft.clientName}
                  businessContext={activeDraft.businessContext}
                  rawBrief={activeDraft.rawBrief}
                  targetPages={selectedCategory !== 'auto' ? selectedCategory : targetPages}
                  designPreferences={activeDraft.designPreferences}
                  integrations={integrations}
                  platformFocus={activeDraft.platformFocus}
                  currency={activeDraft.currency}
                  features={activeDraft.features}
                  frameTone="dark"
                  autoGenerate
                />

                <FeatureBreakdownTable
                  features={activeDraft.features}
                  hourlyRate={activeDraft.hourlyRate}
                  currency={activeDraft.currency}
                  basePrice={activeDraft.basePrice}
                  totalPrice={activeDraft.totalPrice}
                  totalHours={activeDraft.totalHours}
                  canToggleOptional
                  locked={false}
                  onToggleOptional={handleToggleOptional}
                  togglingFeatureId={togglingId}
                  tone="dark"
                />

                <ScopeCreepPanel warnings={activeDraft.scopeCreepWarnings} tone="dark" />

                <form onSubmit={handleLockAndSubmit} className="glass-card p-6 sm:p-8 space-y-4">
                  <span className="status-badge">Final Sign-Off</span>
                  <h2 className="text-2xl font-semibold text-white">Lock &amp; Submit Requirements</h2>
                  <p className="text-sm text-[#9ca3af]">
                    Once locked, your proposal (
                    <strong className="font-mono text-[#4ade80]">
                      {formatCurrency(activeDraft.totalPrice, activeDraft.currency)}
                    </strong>{' '}
                    · {activeDraft.totalHours} hrs) becomes read-only and appears immediately in the Admin Console for review.
                  </p>
                  <label className="flex items-start gap-3 rounded-xl border border-rose-400/30 bg-rose-500/10 p-4 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={exclusionsChecked}
                      onChange={(e) => setExclusionsChecked(e.target.checked)}
                      className="mt-1 h-4 w-4 accent-emerald-500"
                    />
                    <span className="text-sm text-rose-100">
                      <ShieldAlert className="w-4 h-4 text-rose-400 inline mr-1 -mt-0.5" />
                      <strong>I understand these excluded items are not in the base price</strong> and confirm my selected features.
                    </span>
                  </label>
                  <div className="flex justify-end pt-1">
                    <button
                      type="submit"
                      disabled={isLocking || !exclusionsChecked}
                      className="btn-primary inline-flex items-center gap-2 text-sm px-6 py-3"
                    >
                      <Lock className="w-4 h-4" />
                      {isLocking ? 'Locking Submission...' : 'Lock & Submit Proposal'}
                    </button>
                  </div>
                </form>
              </div>
            )}
          </>
        )}

        {activeTab === 'submissions' && (
          <div className="space-y-6">
            {viewingLocked ? (
              <div className="space-y-6">
                <button
                  type="button"
                  onClick={() => setViewingLocked(null)}
                  className="text-xs font-semibold text-[#4ade80] hover:underline cursor-pointer"
                >
                  ← Back to My Submissions
                </button>
                <div className="glass-card !p-4 flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#4ade80] shrink-0" />
                  <div className="text-sm text-[#f3f4f6]">
                    <strong>LOCKED &amp; SUBMITTED (Read-Only)</strong> — Submitted on{' '}
                    {viewingLocked.lockedAt ? new Date(viewingLocked.lockedAt).toLocaleString() : ''}.
                  </div>
                </div>
                <WordPressLivePreview
                  proposalId={viewingLocked.id}
                  wireframe={viewingLocked.wireframeJson}
                  clientName={viewingLocked.clientName}
                  businessContext={viewingLocked.businessContext}
                  rawBrief={viewingLocked.rawBrief}
                  designPreferences={viewingLocked.designPreferences}
                  platformFocus={viewingLocked.platformFocus}
                  currency={viewingLocked.currency}
                  features={viewingLocked.features}
                  frameTone="dark"
                />
                <FeatureBreakdownTable
                  features={viewingLocked.features}
                  hourlyRate={viewingLocked.hourlyRate}
                  currency={viewingLocked.currency}
                  basePrice={viewingLocked.basePrice}
                  totalPrice={viewingLocked.totalPrice}
                  totalHours={viewingLocked.totalHours}
                  canToggleOptional={false}
                  locked
                  tone="dark"
                />
              </div>
            ) : (
              <>
                <div className="space-y-1">
                  <span className="status-badge">Client Portal</span>
                  <h1 className="text-3xl font-semibold text-white">My Locked Submissions</h1>
                </div>
                {lockedCount === 0 ? (
                  <div className="glass-card p-12 text-center space-y-2 border-dashed">
                    <ClipboardList className="w-10 h-10 text-[#6b7280] mx-auto" />
                    <p className="font-semibold text-white">No locked submissions yet</p>
                    <p className="text-sm text-[#9ca3af]">
                      Click &ldquo;New Proposal&rdquo; above to build your scope and lock your requirements.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {submissions
                      .filter((s) => s.submissionStatus === 'LOCKED')
                      .map((sub) => (
                        <div
                          key={sub.id}
                          className="glass-card !p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                          <div className="space-y-1.5">
                            <span className="status-badge">
                              <Lock className="w-3 h-3" /> LOCKED
                            </span>
                            <h3 className="font-semibold text-white text-base">{sub.projectTitle}</h3>
                            <p className="text-xs text-[#9ca3af] font-mono">
                              locked_at: {sub.lockedAt ? new Date(sub.lockedAt).toLocaleString() : ''} · {sub.totalHours} hrs
                            </p>
                          </div>
                          <div className="flex items-center gap-4">
                            <span className="font-mono font-bold text-lg text-[#4ade80]">
                              {formatCurrency(sub.totalPrice, sub.currency)}
                            </span>
                            <button
                              type="button"
                              onClick={() => setViewingLocked(sub)}
                              className="glass-button-subtle rounded-[10px] text-xs font-semibold px-4 py-2 cursor-pointer"
                            >
                              View Read-Only
                            </button>
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </main>

      <SiteFooter compact />
    </div>
  );
}
