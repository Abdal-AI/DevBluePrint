import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Activity,
  ArrowLeft,
  Calculator,
  Download,
  Eye,
  FileText,
  Lock,
  Mail,
  ShieldAlert,
} from 'lucide-react';
import type { CurrencyCode } from '@shared/types';
import { formatCurrency } from '@shared/pricing';
import { api, type AdminLockedSubmissionDetail } from '@/lib/api';
import { CompletenessPill } from '@/components/ui/Badges';
import { Skeleton } from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/Toast';
import { FeatureBreakdownTable } from '@/components/FeatureBreakdownTable';
import { WordPressLivePreview } from '@/components/preview/WordPressLivePreview';
import { ConsistencyTester } from '@/components/ConsistencyTester';
import { ScopeCreepPanel } from '@/components/ScopeCreepPanel';

type TabKey = 'overview' | 'pricing' | 'wireframe' | 'consistency' | 'exclusions';

/**
 * Strictly READ-ONLY Admin review page for a locked client submission.
 * Zero proposal creation forms, zero feature checkboxes, zero lock/submit buttons.
 */
export function ProposalDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { notify } = useToast();

  const [submission, setSubmission] = useState<AdminLockedSubmissionDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [isRunningConsistency, setIsRunningConsistency] = useState(false);

  const loadSubmission = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const data = await api.getAdminSubmission(id);
      setSubmission(data);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Locked submission not found', 'error');
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSubmission();
  }, [id]);

  if (loading || !submission) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-12 w-2/3" />
        <Skeleton className="h-24 w-full rounded-2xl" />
        <Skeleton className="h-80 w-full rounded-2xl" />
      </div>
    );
  }

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(submission, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${submission.slug}-locked-submission.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Exported locked client submission JSON', 'success');
  };

  const handleRunConsistency = async (runs: number) => {
    setIsRunningConsistency(true);
    try {
      const batch = await api.runConsistencyTest(submission.id, runs);
      setSubmission((prev) =>
        prev
          ? {
              ...prev,
              consistencyBatches: [batch, ...prev.consistencyBatches],
            }
          : prev
      );
      notify(`Completed ${runs}× variance test — Stability: ${batch.stabilityPercent}%`, 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Consistency test failed', 'error');
    } finally {
      setIsRunningConsistency(false);
    }
  };

  const selectedFeatures = submission.features.filter((f) => !f.isOptional || f.isSelected);

  const tabs: Array<{ key: TabKey; label: string; icon: typeof FileText; badge?: string }> = [
    { key: 'overview', label: 'Submission Summary', icon: FileText },
    {
      key: 'pricing',
      label: 'Selected Features & Cost',
      icon: Calculator,
      badge: String(selectedFeatures.length),
    },
    { key: 'wireframe', label: 'Live Preview', icon: Eye },
    {
      key: 'consistency',
      label: 'Consistency Lab',
      icon: Activity,
      badge: submission.consistencyBatches[0] ? `${submission.consistencyBatches[0].stabilityPercent}%` : undefined,
    },
    {
      key: 'exclusions',
      label: 'Scope Guard',
      icon: ShieldAlert,
      badge: String(submission.scopeCreepWarnings.length),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Read-Only Header */}
      <div className="glass-panel rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="space-y-2">
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-emerald-300"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Locked Inbox
            </Link>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/45 bg-emerald-500/20 px-2.5 py-0.5 text-xs font-mono font-semibold text-emerald-200">
                <Lock className="w-3 h-3" />
                LOCKED (READ-ONLY)
              </span>
              <CompletenessPill score={submission.completenessScore} />
              <span className="rounded-full bg-white/[0.05] border border-white/10 px-2.5 py-0.5 text-xs font-medium text-slate-300">
                {submission.platformFocus}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-white">
              {submission.projectTitle}
            </h1>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-slate-300">
              <span>
                Client: <strong className="text-white">{submission.clientName}</strong>
              </span>
              <span className="inline-flex items-center gap-1">
                <Mail className="w-3.5 h-3.5 text-emerald-400" />
                {submission.clientEmail}
              </span>
              <span className="font-mono text-emerald-300">
                locked_at: {new Date(submission.lockedAt).toLocaleString()}
              </span>
            </div>
          </div>

          <div className="flex flex-col items-start lg:items-end gap-3 shrink-0">
            <div className="lg:text-right">
              <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500">
                Locked Quote Total
              </span>
              <p className="font-mono font-semibold text-3xl text-white tabular-nums">
                {formatCurrency(submission.totalPrice, submission.currency as CurrencyCode)}
              </p>
              <p className="text-xs font-mono text-emerald-400 tabular-nums">
                {submission.totalHours} estimated hours
              </p>
            </div>
            <button
              type="button"
              onClick={handleExportJson}
              className="glass-button-green inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export Locked Quote (JSON)
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1.5 overflow-x-auto border-b border-white/[0.08]">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium whitespace-nowrap border-b-2 transition-all cursor-pointer ${
                active
                  ? 'border-emerald-400 text-white bg-emerald-500/[0.08] rounded-t-lg'
                  : 'border-transparent text-slate-400 hover:text-white hover:bg-white/[0.04] rounded-t-lg'
              }`}
            >
              <Icon className={`w-4 h-4 ${active ? 'text-emerald-400' : ''}`} />
              {tab.label}
              {tab.badge && (
                <span className="rounded-full bg-white/[0.08] text-slate-300 px-1.5 py-0.5 text-[10px] font-mono">
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Read-Only Tab Content */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="glass-panel rounded-2xl p-6 space-y-4">
            <h3 className="font-mono text-xs font-semibold text-emerald-400 uppercase tracking-wider">
              Client Brief Notes &amp; Requirements
            </h3>
            <blockquote className="rounded-xl bg-white/[0.03] border border-white/[0.08] p-4 text-sm text-slate-200 italic leading-relaxed">
              &ldquo;{submission.rawBrief}&rdquo;
            </blockquote>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 text-xs text-slate-300">
              <div className="rounded-xl bg-white/[0.03] border border-white/[0.08] p-3.5">
                <span className="block font-mono text-[10px] uppercase text-slate-500">Client Name</span>
                <span className="font-semibold text-white mt-0.5 block">{submission.clientName}</span>
              </div>
              <div className="rounded-xl bg-white/[0.03] border border-white/[0.08] p-3.5">
                <span className="block font-mono text-[10px] uppercase text-slate-500">Client Email</span>
                <span className="font-semibold text-white mt-0.5 block">{submission.clientEmail}</span>
              </div>
              <div className="rounded-xl bg-white/[0.03] border border-white/[0.08] p-3.5">
                <span className="block font-mono text-[10px] uppercase text-slate-500">Exclusions Ack.</span>
                <span className="font-semibold text-emerald-300 mt-0.5 block">
                  {submission.exclusionsAcknowledged ? 'Yes — Signed Off' : 'Pending'}
                </span>
              </div>
            </div>
          </div>

          <ScopeCreepPanel warnings={submission.scopeCreepWarnings} compact tone="dark" />
        </div>
      )}

      {activeTab === 'pricing' && (
        <FeatureBreakdownTable
          features={submission.features}
          hourlyRate={submission.hourlyRate}
          currency={submission.currency as CurrencyCode}
          basePrice={submission.basePrice}
          totalPrice={submission.totalPrice}
          totalHours={submission.totalHours}
          canToggleOptional={false}
          locked
          tone="dark"
        />
      )}

      {activeTab === 'wireframe' && (
        <WordPressLivePreview
          proposalId={submission.id}
          wireframe={submission.wireframeJson}
          clientName={submission.clientName}
          businessContext={submission.businessContext}
          rawBrief={submission.rawBrief}
          targetPages={submission.targetPages}
          designPreferences={submission.designPreferences}
          integrations={submission.integrations}
          platformFocus={submission.platformFocus}
          currency={submission.currency as CurrencyCode}
          features={submission.features}
          frameTone="dark"
        />
      )}

      {activeTab === 'consistency' && (
        <ConsistencyTester
          batches={submission.consistencyBatches}
          currency={submission.currency as CurrencyCode}
          isRunning={isRunningConsistency}
          onRunTest={handleRunConsistency}
          exposePublicly={submission.exposeConsistencyPublicly}
          onToggleExposePublicly={async () => {
            notify('Submission is locked and read-only.', 'info');
          }}
        />
      )}

      {activeTab === 'exclusions' && <ScopeCreepPanel warnings={submission.scopeCreepWarnings} tone="dark" />}
    </div>
  );
}
