import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Clock,
  Download,
  Inbox,
  Lock,
  Mail,
  Search,
  ShieldCheck,
} from 'lucide-react';
import type { CurrencyCode } from '@shared/types';
import { formatCurrency } from '@shared/pricing';
import { api, type AdminLockedSubmission } from '@/lib/api';
import { useStudioAuth } from '@/lib/auth';
import { Skeleton } from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/Toast';

export function DashboardPage() {
  const { activeDemoUserId, profile } = useStudioAuth();
  const { notify } = useToast();
  const [submissions, setSubmissions] = useState<AdminLockedSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchSubmissions = async () => {
    setLoading(true);
    try {
      const data = await api.getAdminSubmissions();
      setSubmissions(data);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to load locked client submissions', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubmissions();
  }, [activeDemoUserId]);

  const handleExportJson = (sub: AdminLockedSubmission) => {
    const blob = new Blob([JSON.stringify(sub, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${sub.slug}-locked-quote.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify(`Exported ${sub.clientName} locked quote JSON`, 'success');
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return submissions;
    return submissions.filter(
      (s) =>
        s.clientName.toLowerCase().includes(q) ||
        s.clientEmail.toLowerCase().includes(q) ||
        s.projectTitle.toLowerCase().includes(q) ||
        s.platformFocus.toLowerCase().includes(q)
    );
  }, [submissions, search]);

  const totalValue = submissions.reduce((acc, s) => acc + s.totalPrice, 0);
  const totalHours = submissions.reduce((acc, s) => acc + s.totalHours, 0);
  const primaryCurrency = (submissions[0]?.currency || profile?.currency || 'USD') as CurrencyCode;

  return (
    <div className="space-y-6">
      {/* Read-Only Admin Inbox Header — NO New Proposal button */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/12 border border-emerald-400/30 px-2.5 py-0.5 text-[10px] font-mono uppercase tracking-wider text-emerald-300 mb-2">
            <ShieldCheck className="w-3 h-3" /> Read-Only Review Console
          </div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">
            Locked Client Submissions
          </h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Displaying only proposals locked and submitted from the Client Portal. Proposal creation is disabled inside Admin.
          </p>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-panel glass-panel-hover rounded-2xl p-5">
          <div className="flex items-center justify-between text-slate-400 text-[11px] font-mono uppercase tracking-wider">
            <span>Locked Submissions</span>
            <Lock className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="mt-2 text-3xl font-semibold text-white tabular-nums">{submissions.length}</p>
        </div>
        <div className="glass-panel glass-panel-hover rounded-2xl p-5">
          <div className="flex items-center justify-between text-slate-400 text-[11px] font-mono uppercase tracking-wider">
            <span>Total Locked Value</span>
            <span className="text-emerald-400">{primaryCurrency}</span>
          </div>
          <p className="mt-2 text-2xl sm:text-3xl font-semibold font-mono text-emerald-400 tabular-nums">
            {formatCurrency(totalValue, primaryCurrency)}
          </p>
        </div>
        <div className="glass-panel glass-panel-hover rounded-2xl p-5">
          <div className="flex items-center justify-between text-slate-400 text-[11px] font-mono uppercase tracking-wider">
            <span>Total Estimated Hours</span>
            <Clock className="w-4 h-4 text-slate-400" />
          </div>
          <p className="mt-2 text-3xl font-semibold font-mono text-white tabular-nums">
            {totalHours} hrs
          </p>
        </div>
      </div>

      {/* Search */}
      {submissions.length > 0 && (
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by client name, email, or project..."
            className="glass-input w-full rounded-xl pl-10 pr-3 py-2.5 text-sm"
          />
        </div>
      )}

      {/* Inbox List / Empty State */}
      {loading ? (
        <div className="space-y-3">
          <Skeleton className="h-24 w-full rounded-2xl" />
          <Skeleton className="h-24 w-full rounded-2xl" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass-panel rounded-2xl border-dashed border-white/15 p-12 text-center space-y-3">
          <Inbox className="w-11 h-11 text-slate-600 mx-auto" />
          <h3 className="font-semibold text-white text-base">
            {submissions.length === 0
              ? 'No locked client proposals received yet.'
              : 'No matching locked submissions'}
          </h3>
          <p className="text-sm text-slate-400 max-w-lg mx-auto leading-relaxed">
            {submissions.length === 0
              ? 'Proposals can only be created and locked from the Client Portal.'
              : 'Try adjusting your search query.'}
          </p>
          {submissions.length === 0 && (
            <div className="pt-2">
              <a
                href="/user-login.html"
                className="glass-button-subtle inline-flex items-center gap-2 rounded-full text-xs font-semibold px-5 py-2.5"
              >
                Open Client Portal Login ↗
              </a>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((sub) => (
            <div
              key={sub.id}
              className="glass-panel glass-panel-hover rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/45 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-mono font-semibold text-emerald-200">
                    <Lock className="w-3 h-3" />
                    LOCKED
                  </span>
                  <span className="rounded-full bg-white/[0.05] border border-white/10 px-2.5 py-0.5 text-[11px] font-medium text-slate-300">
                    {sub.platformFocus}
                  </span>
                  <span className="rounded-full bg-white/[0.04] border border-white/10 px-2.5 py-0.5 text-[11px] font-mono text-slate-400">
                    {sub.selectedFeaturesCount} selected features
                  </span>
                </div>

                <Link
                  to={`/proposals/${sub.id}`}
                  className="block font-semibold text-white text-base hover:text-emerald-300 transition-colors truncate"
                >
                  {sub.projectTitle}
                </Link>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
                  <span>
                    Client: <strong className="text-slate-200">{sub.clientName}</strong>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Mail className="w-3 h-3 text-slate-500" />
                    {sub.clientEmail}
                  </span>
                  <span className="font-mono text-[11px] text-emerald-300/90">
                    locked_at: {new Date(sub.lockedAt).toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between lg:justify-end gap-4 shrink-0 border-t lg:border-t-0 border-white/[0.07] pt-3 lg:pt-0">
                <div className="text-left lg:text-right">
                  <span className="block font-mono font-semibold text-lg text-white tabular-nums">
                    {formatCurrency(sub.totalPrice, sub.currency as CurrencyCode)}
                  </span>
                  <span className="text-xs text-emerald-400 font-mono tabular-nums">
                    {sub.totalHours} hrs
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleExportJson(sub)}
                    title="Export locked quote as JSON"
                    className="glass-button-subtle rounded-lg p-2 cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                  <Link
                    to={`/proposals/${sub.id}`}
                    className="glass-button-green inline-flex items-center gap-1 rounded-lg text-xs font-semibold px-3.5 py-2"
                  >
                    Review
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
