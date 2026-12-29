import type { ComplexityLevel, ImpactLevel, ProposalStatus, RiskLevel } from '@shared/types';
import { COMPLEXITY_MULTIPLIERS } from '@shared/pricing';

export function ComplexityBadge({
  complexity,
  tone = 'dark',
}: {
  complexity: ComplexityLevel;
  tone?: 'dark' | 'light';
}) {
  const darkStyles: Record<ComplexityLevel, string> = {
    Low: 'bg-emerald-500/12 text-emerald-300 border-emerald-400/30',
    Medium: 'bg-sky-500/12 text-sky-300 border-sky-400/30',
    High: 'bg-amber-500/12 text-amber-300 border-amber-400/30',
    'Very High': 'bg-rose-500/12 text-rose-300 border-rose-400/30',
  };
  const lightStyles: Record<ComplexityLevel, string> = {
    Low: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Medium: 'bg-sky-50 text-sky-700 border-sky-200',
    High: 'bg-amber-50 text-amber-800 border-amber-200',
    'Very High': 'bg-rose-50 text-rose-700 border-rose-200',
  };
  const map = tone === 'light' ? lightStyles : darkStyles;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${map[complexity]}`}
    >
      {complexity}
      <span className="opacity-75 font-mono text-[10px]">
        {COMPLEXITY_MULTIPLIERS[complexity]}x
      </span>
    </span>
  );
}

export function RiskBadge({
  level,
  tone = 'dark',
}: {
  level: RiskLevel | ImpactLevel;
  tone?: 'dark' | 'light';
}) {
  const darkStyles: Record<RiskLevel, string> = {
    Low: 'bg-white/[0.06] text-slate-300 border-white/15',
    Medium: 'bg-amber-500/12 text-amber-300 border-amber-400/30',
    High: 'bg-rose-500/12 text-rose-300 border-rose-400/30',
  };
  const lightStyles: Record<RiskLevel, string> = {
    Low: 'bg-stone-100 text-stone-700 border-stone-200',
    Medium: 'bg-amber-50 text-amber-800 border-amber-200',
    High: 'bg-rose-50 text-rose-700 border-rose-200',
  };
  const map = tone === 'light' ? lightStyles : darkStyles;
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-mono font-semibold uppercase tracking-wide whitespace-nowrap ${map[level]}`}
    >
      {level}
    </span>
  );
}

export function StatusBadge({
  status,
  tone = 'dark',
}: {
  status: ProposalStatus;
  tone?: 'dark' | 'light';
}) {
  const darkStyles: Record<ProposalStatus, string> = {
    draft: 'bg-white/[0.06] text-slate-300 border-white/15',
    sent: 'bg-emerald-500/12 text-emerald-300 border-emerald-400/30',
    approved: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/50 shadow-[0_0_12px_rgba(16,185,129,0.2)]',
  };
  const lightStyles: Record<ProposalStatus, string> = {
    draft: 'bg-stone-100 text-stone-700 border-stone-200',
    sent: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    approved: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  };
  const labels: Record<ProposalStatus, string> = {
    draft: 'Draft',
    sent: 'Sent to Client',
    approved: 'Approved & Locked',
  };
  const map = tone === 'light' ? lightStyles : darkStyles;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${map[status]}`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          status === 'approved'
            ? 'bg-emerald-400'
            : status === 'sent'
            ? 'bg-emerald-400'
            : tone === 'light'
            ? 'bg-stone-400'
            : 'bg-slate-400'
        }`}
      />
      {labels[status]}
    </span>
  );
}

export function CompletenessPill({ score }: { score: number }) {
  const color =
    score >= 85
      ? 'bg-emerald-500/12 text-emerald-300 border-emerald-400/30'
      : score >= 65
      ? 'bg-amber-500/12 text-amber-300 border-amber-400/30'
      : 'bg-rose-500/12 text-rose-300 border-rose-400/30';
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-mono font-semibold tabular-nums ${color}`}
    >
      Brief {score}/100
    </span>
  );
}
