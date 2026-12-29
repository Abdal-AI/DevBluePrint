import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Calculator,
  Eye,
  HelpCircle,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { SignInButton } from '@clerk/clerk-react';
import { useStudioAuth } from '@/lib/auth';
import { api } from '@/lib/api';
import { IsometricHeroVisual } from '@/components/IsometricHeroVisual';
import { SiteFooter } from '@/components/SiteFooter';

const FEATURE_STRIP = [
  {
    key: 'parse',
    title: 'Parse',
    subtitle: 'vague client briefs',
    icon: Sparkles,
    detail:
      'Turns two-sentence plain-English requests into strict structured JSON deliverables validated with Zod and Google Gemini responseSchema.',
    metric: 'Schema-Enforced JSON',
  },
  {
    key: 'clarify',
    title: 'Clarify',
    subtitle: 'missing info questions',
    icon: HelpCircle,
    detail:
      'Scores brief completeness (0–100) and surfaces targeted payment, SKU, hosting, and shipping questions before you commit to a price.',
    metric: 'Feature A · Re-Scope Loop',
  },
  {
    key: 'price',
    title: 'Price',
    subtitle: 'hours & complexity',
    icon: Calculator,
    detail:
      'Computes every line item deterministically on the backend using estimatedHours × hourlyRate × complexityMultiplier with plain-English justifications.',
    metric: 'Feature B · Zero LLM Math',
  },
  {
    key: 'test',
    title: 'Test',
    subtitle: 'multi-run variance',
    icon: Activity,
    detail:
      'Re-runs the exact same brief 3× or 5× independently to plot price fluctuation, spread, standard deviation, and stability percentage.',
    metric: 'Feature C · Stability Lab',
  },
  {
    key: 'protect',
    title: 'Protect',
    subtitle: 'scope creep list',
    icon: ShieldAlert,
    detail:
      'Documents every out-of-scope item (logos, bulk SKUs, paid plugins, maintenance) and requires explicit client acknowledgment before sign-off.',
    metric: 'Feature D · Change Guard',
  },
  {
    key: 'preview',
    title: 'Preview',
    subtitle: 'clickable WordPress',
    icon: Eye,
    detail:
      'Generates a bright, warm, fully clickable WooCommerce storefront inside a sleek browser frame synced live to every optional add-on toggle.',
    metric: 'Stage 3 & 4 · /p/:slug',
  },
] as const;

export function LandingPage() {
  const { isClerkMode, isSignedIn } = useStudioAuth();
  const [activeKey, setActiveKey] = useState<(typeof FEATURE_STRIP)[number]['key']>('parse');
  const [demoSlug, setDemoSlug] = useState<string | null>(null);

  useEffect(() => {
    api
      .listProposals()
      .then((list) => {
        if (list[0]?.slug) setDemoSlug(list[0].slug);
      })
      .catch(() => {});
  }, []);

  const activeFeature = FEATURE_STRIP.find((f) => f.key === activeKey) ?? FEATURE_STRIP[0];
  const ActiveIcon = activeFeature.icon;

  return (
    <div className="min-h-screen obsidian-canvas text-slate-100 relative overflow-x-hidden">
      {/* Subtle Isometric Grid + Ambient Glow Background */}
      <div className="fixed inset-0 iso-grid-bg pointer-events-none z-0" />
      <div className="fixed top-[-180px] right-[-120px] w-[720px] h-[720px] emerald-hero-glow pointer-events-none z-0" />

      {/* Floating Glass Top Navbar */}
      <header className="sticky top-0 z-30 glass-nav">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 group shrink-0">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-400/40 flex items-center justify-center shadow-[0_0_16px_rgba(16,185,129,0.22)]">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M12 2L21 7V17L12 22L3 17V7L12 2Z" stroke="#34D399" strokeWidth="1.8" />
                <path d="M12 22V12M12 12L21 7M12 12L3 7" stroke="#F8FAFC" strokeWidth="1.5" strokeOpacity="0.85" />
              </svg>
            </div>
            <span className="font-semibold tracking-tight text-white text-[15px]">
              Dev<span className="text-emerald-400">Blueprint</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-[13px] text-slate-400">
            <a href="#capabilities" className="hover:text-white transition-colors">
              Product
            </a>
            <a href="#workflow" className="hover:text-white transition-colors">
              Workflow
            </a>
            <Link to="/dashboard" className="hover:text-white transition-colors">
              Consistency Lab
            </Link>
            <Link
              to={demoSlug ? `/p/${demoSlug}` : '/dashboard'}
              className="hover:text-emerald-300 transition-colors"
            >
              Client Portal
            </Link>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            {isClerkMode && !isSignedIn ? (
              <SignInButton mode="modal">
                <button className="glass-button-green rounded-full text-xs font-semibold px-4 py-2 cursor-pointer">
                  Sign In
                </button>
              </SignInButton>
            ) : (
              <Link
                to="/dashboard"
                className="glass-button-green rounded-full text-xs font-semibold px-4 py-2 inline-flex items-center gap-1.5"
              >
                Open Studio
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section: Two-Column Grid */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 pt-12 pb-12 lg:pt-20 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-6 items-center">
          {/* Left Column: Copy & CTA */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 glass-panel rounded-full px-3.5 py-1.5 text-[11px] font-mono text-emerald-300">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
              WORDPRESS · WOOCOMMERCE · GEMINI AI
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[58px] font-semibold tracking-[-0.03em] leading-[1.05] text-white">
              DevBlueprint AI
              <span className="block text-slate-300/90 mt-1">
                is website scoping <span className="text-emerald-400">evolved</span>
              </span>
            </h1>

            <p className="text-base sm:text-[17px] text-slate-400 leading-relaxed max-w-xl">
              Turn raw, two-sentence client briefs into structured WordPress specifications, live clickable previews, and variance-tested pricing.
            </p>

            <div className="flex flex-col sm:flex-row sm:items-center gap-4 pt-2">
              <a
                href="/user-login.html"
                className="glass-button-green rounded-full px-6 py-3.5 text-sm font-semibold inline-flex items-center justify-center gap-2"
              >
                Open Client Portal
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href="/admin-login.html"
                className="inline-flex items-center justify-center sm:justify-start gap-1.5 text-sm font-medium text-slate-300 hover:text-emerald-300 transition-colors px-2 py-2"
              >
                Admin Read-Only Console
                <span aria-hidden="true">→</span>
              </a>
            </div>
          </div>

          {/* Right Column: 3D Isometric Architecture Visual */}
          <div className="lg:col-span-6">
            <IsometricHeroVisual />
          </div>
        </div>
      </section>

      {/* Bottom 6-Column Interactive Feature Strip */}
      <section
        id="capabilities"
        className="relative z-10 border-t border-white/[0.08] bg-[#070a08]/75 backdrop-blur-md"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
            {FEATURE_STRIP.map((item) => {
              const active = item.key === activeKey;
              return (
                <button
                  key={item.key}
                  type="button"
                  onMouseEnter={() => setActiveKey(item.key)}
                  onClick={() => setActiveKey(item.key)}
                  className="relative text-left px-4 py-6 cursor-pointer transition-colors group border-r border-white/[0.05] last:border-r-0"
                >
                  {/* Thin Emerald Active Top Line */}
                  <span
                    className={`absolute top-0 left-0 right-0 h-[2px] transition-all duration-300 ${
                      active
                        ? 'bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.75)]'
                        : 'bg-transparent group-hover:bg-white/15'
                    }`}
                  />
                  <span
                    className={`block text-[15px] font-semibold tracking-tight transition-colors ${
                      active ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'
                    }`}
                  >
                    {item.title}
                  </span>
                  <span
                    className={`block text-xs mt-1 transition-colors ${
                      active ? 'text-emerald-300/90' : 'text-slate-500'
                    }`}
                  >
                    {item.subtitle}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Active Feature Detail Panel */}
          <div className="py-8 border-t border-white/[0.06]">
            <div className="glass-panel rounded-2xl p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex items-start gap-4 max-w-2xl">
                <div className="w-11 h-11 rounded-xl bg-emerald-500/12 border border-emerald-400/30 text-emerald-300 flex items-center justify-center shrink-0">
                  <ActiveIcon className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h2 className="text-lg font-semibold text-white">{activeFeature.title}</h2>
                    <span className="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full border border-emerald-400/30 bg-emerald-500/10 text-emerald-300">
                      {activeFeature.metric}
                    </span>
                  </div>
                  <p className="text-sm text-slate-400 mt-1.5 leading-relaxed">
                    {activeFeature.detail}
                  </p>
                </div>
              </div>
              <a
                href="/user-login.html"
                className="glass-button-subtle rounded-full px-5 py-2.5 text-xs font-semibold inline-flex items-center gap-2 shrink-0 self-start md:self-auto"
              >
                Try in Client Portal
                <ArrowRight className="w-3.5 h-3.5 text-emerald-400" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Workflow Overview Section */}
      <section id="workflow" className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-emerald-400">
              Four-Stage Pipeline
            </span>
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white mt-1">
              From vague brief to locked approval
            </h2>
          </div>
          <Link to="/dashboard" className="text-xs font-mono text-emerald-300 hover:text-emerald-200">
            Explore Sample Workspace →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { num: '01', title: 'Client Intake', desc: 'Capture brief, pages, integrations, platform focus & studio hourly rate.' },
            { num: '02', title: 'AI + Deterministic Math', desc: 'Gemini extracts deliverables; backend computes cost strictly from formula.' },
            { num: '03', title: 'Interactive Preview', desc: 'Bright, clickable WordPress storefront synced live to add-on toggles.' },
            { num: '04', title: 'Sanitized /p/:slug', desc: 'Clients toggle options, acknowledge exclusions, and lock final approval.' },
          ].map((stage) => (
            <div key={stage.num} className="glass-panel glass-panel-hover rounded-2xl p-6 space-y-3">
              <span className="font-mono text-xs font-semibold text-emerald-400">
                STAGE {stage.num}
              </span>
              <h3 className="text-base font-semibold text-white">{stage.title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{stage.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <SiteFooter />
    </div>
  );
}
