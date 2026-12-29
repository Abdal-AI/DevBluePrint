import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  Activity,
  ArrowDown,
  Calculator,
  CheckCircle2,
  Lock,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type { PublicProposal } from '@shared/types';
import { formatCurrency } from '@shared/pricing';
import { api } from '@/lib/api';
import { FeatureBreakdownTable } from '@/components/FeatureBreakdownTable';
import { ScopeCreepPanel } from '@/components/ScopeCreepPanel';
import { WordPressLivePreview } from '@/components/preview/WordPressLivePreview';
import { SiteFooter } from '@/components/SiteFooter';
import { StatusBadge } from '@/components/ui/Badges';
import { Skeleton } from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/Toast';

export function ClientPortalPage() {
  const { slug } = useParams<{ slug: string }>();
  const { notify } = useToast();
  const pricingRef = useRef<HTMLElement | null>(null);
  const approveRef = useRef<HTMLFormElement | null>(null);

  const [proposal, setProposal] = useState<PublicProposal | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const [approvedByName, setApprovedByName] = useState('');
  const [exclusionsChecked, setExclusionsChecked] = useState(false);
  const [approving, setApproving] = useState(false);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    api
      .getPublicProposal(slug)
      .then((data) => {
        setProposal(data);
        setApprovedByName(data.clientName);
        if (data.exclusionsAcknowledged) setExclusionsChecked(true);
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [slug]);

  const handleToggleOptional = async (featureId: string, nextSelected: boolean) => {
    if (!slug || !proposal || proposal.status === 'approved') return;
    setTogglingId(featureId);
    try {
      const updated = await api.toggleFeaturePublic(slug, featureId, nextSelected);
      setProposal(updated);
      notify(
        nextSelected
          ? 'Add-on enabled — live preview & total price updated!'
          : 'Add-on removed — live preview & total price updated!',
        'info'
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to update selection', 'error');
    } finally {
      setTogglingId(null);
    }
  };

  const handleApprove = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!slug || !proposal) return;
    if (!exclusionsChecked) {
      notify('Please acknowledge the excluded items before approving.', 'error');
      return;
    }
    if (approvedByName.trim().length < 2) {
      notify('Please enter your full name to approve.', 'error');
      return;
    }
    setApproving(true);
    try {
      const updated = await api.approvePublicProposal(slug, approvedByName.trim(), true);
      setProposal(updated);
      notify('Proposal approved and scope locked! Thank you.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Approval failed', 'error');
    } finally {
      setApproving(false);
    }
  };

  const scrollToApprove = () => {
    approveRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const scrollToPricing = () => {
    pricingRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-5">
        <Skeleton className="h-20 w-full rounded-2xl" />
        <Skeleton className="h-[520px] w-full rounded-2xl" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  if (notFound || !proposal) {
    return (
      <div className="min-h-screen flex flex-col justify-between p-6">
        <main className="flex-1 flex items-center justify-center">
          <div className="glass-card max-w-md w-full p-8 text-center space-y-3">
            <Lock className="w-10 h-10 text-[#6b7280] mx-auto" />
            <h1 className="font-semibold text-white text-lg">Proposal Link Not Found</h1>
            <p className="text-sm text-[#9ca3af]">
              This private proposal URL may have been removed or mistyped. Please contact your web studio for an updated link.
            </p>
          </div>
        </main>
        <SiteFooter compact />
      </div>
    );
  }

  const isApproved = proposal.status === 'approved';
  const optionalFeatures = proposal.features.filter((f) => f.isOptional);

  return (
    <div className="min-h-screen flex flex-col relative overflow-x-hidden">
      <div className="fixed inset-0 iso-grid-bg pointer-events-none z-0 opacity-60" />
      <div className="fixed top-[-220px] right-[-140px] w-[640px] h-[640px] emerald-hero-glow pointer-events-none z-0 opacity-70" />

      {/* Unified Glass Header */}
      <header className="glass-nav sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-400/40 flex items-center justify-center shrink-0">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M12 2L21 7V17L12 22L3 17V7L12 2Z" stroke="#34D399" strokeWidth="1.8" />
                <path d="M12 22V12M12 12L21 7M12 12L3 7" stroke="#F8FAFC" strokeWidth="1.5" strokeOpacity="0.85" />
              </svg>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-white text-sm truncate">
                  {proposal.studioName}
                </span>
                <span className="hidden md:inline-flex items-center">
                  <StatusBadge status={proposal.status} tone="dark" />
                </span>
              </div>
              <span className="text-[11px] text-[#9ca3af] block -mt-0.5 truncate">
                {proposal.projectTitle}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden sm:block text-right">
              <span className="block text-[10px] font-mono uppercase tracking-wider text-[#6b7280]">
                Live Investment
              </span>
              <span className="font-mono font-bold text-base text-[#4ade80] tabular-nums">
                {formatCurrency(proposal.totalPrice, proposal.currency)}
              </span>
            </div>

            {!isApproved ? (
              <button
                type="button"
                onClick={scrollToApprove}
                className="btn-primary !py-2 !px-4 text-xs sm:text-sm"
              >
                Approve Scope &amp; Price
              </button>
            ) : (
              <StatusBadge status="approved" tone="dark" />
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 space-y-10 relative z-10">
        <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="status-badge">Client Proposal · {proposal.clientName}</span>
              <span className="rounded-full bg-white/[0.05] border border-white/10 px-2.5 py-0.5 text-[11px] font-mono text-[#9ca3af]">
                {proposal.platformFocus}
              </span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-semibold tracking-tight text-white">
              Your Interactive Website Preview
            </h1>
            <p className="text-sm text-[#9ca3af] leading-relaxed">
              Click around your future site below — browse products, open the cart drawer, test checkout &amp; order tracking, or switch between desktop and mobile views.
            </p>
          </div>

          <button
            type="button"
            onClick={scrollToPricing}
            className="glass-button-subtle inline-flex items-center gap-2 rounded-full text-xs font-semibold px-4 py-2.5 self-start lg:self-auto cursor-pointer"
          >
            Jump to Pricing &amp; Add-Ons
            <ArrowDown className="w-3.5 h-3.5 text-[#4ade80]" />
          </button>
        </section>

        {isApproved && (
          <div className="glass-card !p-4 flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-[#4ade80] shrink-0 mt-0.5" />
            <div className="text-sm text-[#f3f4f6]">
              <p className="font-semibold">Proposal Approved &amp; Scope Locked</p>
              <p className="text-xs text-[#9ca3af] mt-0.5">
                Signed off by <strong className="text-white">{proposal.approvedByName}</strong> on{' '}
                {proposal.approvedAt ? new Date(proposal.approvedAt).toLocaleString() : ''}. Exclusions were explicitly acknowledged.
              </p>
            </div>
          </div>
        )}

        {/* Dynamic AI-Generated Website Preview */}
        <section className="space-y-4">
          <WordPressLivePreview
            proposalId={proposal.id}
            wireframe={proposal.wireframeJson}
            clientName={proposal.clientName}
            businessContext={proposal.businessContext}
            rawBrief={proposal.summary}
            designPreferences={proposal.designPreferences}
            platformFocus={proposal.platformFocus}
            currency={proposal.currency}
            features={proposal.features}
            frameTone="dark"
          />

          {optionalFeatures.length > 0 && !isApproved && (
            <div className="glass-card !p-4 sm:!p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-white">
                  <Sparkles className="w-4 h-4 text-[#4ade80]" />
                  Toggle optional add-ons to update the preview &amp; price live:
                </div>
                <span className="font-mono text-xs font-bold text-[#4ade80]">
                  Total: {formatCurrency(proposal.totalPrice, proposal.currency)} ({proposal.totalHours}h)
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {optionalFeatures.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={togglingId === opt.id}
                    onClick={() => handleToggleOptional(opt.id, !opt.isSelected)}
                    className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium cursor-pointer transition-all ${
                      opt.isSelected
                        ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-100'
                        : 'bg-white/[0.04] border-white/12 text-[#9ca3af] hover:border-emerald-400/35 hover:text-white'
                    }`}
                  >
                    <span
                      className={`w-2 h-2 rounded-full ${
                        opt.isSelected ? 'bg-[#4ade80]' : 'bg-[#6b7280]'
                      }`}
                    />
                    <span className="truncate max-w-[220px]">{opt.name}</span>
                    <span className="font-mono text-[11px] opacity-80">
                      +{formatCurrency(opt.calculatedCost, proposal.currency)}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>

        <section ref={pricingRef} className="space-y-5 scroll-mt-24 pt-2">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-[#4ade80]">
              <Calculator className="w-3.5 h-3.5" />
              Transparent Itemized Quote
            </span>
            <h2 className="text-2xl sm:text-3xl font-semibold text-white mt-1">
              Scope Breakdown &amp; Add-On Controls
            </h2>
            <p className="text-sm text-[#9ca3af] mt-0.5">{proposal.summary}</p>
          </div>

          <FeatureBreakdownTable
            features={proposal.features}
            hourlyRate={proposal.hourlyRate}
            currency={proposal.currency}
            basePrice={proposal.basePrice}
            totalPrice={proposal.totalPrice}
            totalHours={proposal.totalHours}
            canToggleOptional
            locked={isApproved}
            onToggleOptional={handleToggleOptional}
            togglingFeatureId={togglingId}
            tone="dark"
          />

          {proposal.consistencySummary && (
            <div className="glass-card !p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Activity className="w-5 h-5 text-[#4ade80]" />
                <div className="text-sm">
                  <p className="font-semibold text-white">Verified Quote Stability</p>
                  <p className="text-xs text-[#9ca3af]">
                    Tested across {proposal.consistencySummary.runsCount} independent scoping runs ({proposal.consistencySummary.variancePercent}% variance).
                  </p>
                </div>
              </div>
              <span className="status-badge font-mono text-sm">
                {proposal.consistencySummary.stabilityPercent}% Stable
              </span>
            </div>
          )}
        </section>

        <section>
          <ScopeCreepPanel warnings={proposal.scopeCreepWarnings} tone="dark" />
        </section>

        {!isApproved && (
          <form ref={approveRef} onSubmit={handleApprove} className="glass-card p-6 sm:p-8 space-y-5 scroll-mt-24">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-400/35 text-[#4ade80] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-2xl font-semibold text-white">Approve Scope &amp; Price</h2>
                <p className="text-sm text-[#9ca3af] mt-0.5">
                  Confirm your selected features and acknowledge the exclusions above to lock in{' '}
                  <strong className="font-mono text-[#4ade80]">
                    {formatCurrency(proposal.totalPrice, proposal.currency)}
                  </strong>{' '}
                  ({proposal.totalHours} estimated hours).
                </p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-[#9ca3af] mb-1.5">
                Your Full Name (Client Sign-Off) *
              </label>
              <input
                type="text"
                required
                value={approvedByName}
                onChange={(e) => setApprovedByName(e.target.value)}
                placeholder="Enter your full name"
                className="input-dark max-w-md text-sm"
              />
            </div>

            <label className="flex items-start gap-3 rounded-xl border border-rose-400/30 bg-rose-500/10 p-4 cursor-pointer">
              <input
                type="checkbox"
                checked={exclusionsChecked}
                onChange={(e) => setExclusionsChecked(e.target.checked)}
                className="mt-1 h-4 w-4 accent-emerald-500 cursor-pointer"
              />
              <span className="text-sm text-rose-100 leading-snug">
                <ShieldAlert className="w-4 h-4 text-rose-400 inline mr-1 -mt-0.5" />
                <strong>I understand these items are excluded from the base price</strong> — any excluded item requested later will be quoted separately as a change order.
              </span>
            </label>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-white/10">
              <p className="text-xs text-[#6b7280]">
                🔒 Sanitized client link · Private studio notes are never exposed.
              </p>
              <button
                type="submit"
                disabled={approving || !exclusionsChecked}
                className="btn-primary inline-flex items-center justify-center gap-2 text-sm px-6 py-3"
              >
                <CheckCircle2 className="w-4 h-4" />
                {approving ? 'Locking Proposal...' : 'Approve Scope & Price'}
              </button>
            </div>
          </form>
        )}
      </main>

      <SiteFooter compact />
    </div>
  );
}
