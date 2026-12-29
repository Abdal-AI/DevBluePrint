import { ShieldAlert, Ban } from 'lucide-react';
import type { ScopeCreepWarning } from '@shared/types';
import { RiskBadge } from './ui/Badges';

interface ScopeCreepPanelProps {
  warnings: ScopeCreepWarning[];
  compact?: boolean;
  tone?: 'dark' | 'warning' | 'calm';
}

export function ScopeCreepPanel({ warnings, compact = false, tone = 'warning' }: ScopeCreepPanelProps) {
  const dark = tone === 'dark';
  const calm = tone === 'calm';

  return (
    <div
      className={`rounded-2xl border overflow-hidden ${
        dark
          ? 'glass-panel border-rose-400/25'
          : calm
          ? 'border-stone-200 bg-[#FCFBF8] shadow-sm'
          : 'border-rose-200 bg-gradient-to-br from-rose-50/70 via-white to-white shadow-sm'
      }`}
    >
      <div
        className={`px-6 py-4 border-b flex items-center justify-between gap-3 flex-wrap ${
          dark
            ? 'border-white/[0.08] bg-rose-500/[0.06]'
            : calm
            ? 'border-stone-200 bg-stone-100/70'
            : 'border-rose-200/80 bg-rose-50/60'
        }`}
      >
        <div className="flex items-center gap-3">
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
              dark
                ? 'bg-rose-500/15 border-rose-400/30 text-rose-300'
                : calm
                ? 'bg-amber-100/80 border-amber-200 text-amber-800'
                : 'bg-rose-100 border-rose-200 text-rose-700'
            }`}
          >
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <h3
              className={`font-semibold text-sm sm:text-base ${
                dark ? 'text-white' : calm ? 'text-stone-900' : 'text-rose-950'
              }`}
            >
              {calm
                ? 'Not Included in Base Price (Optional Future Additions)'
                : 'Scope Creep Warning — Not Included in Base Price'}
            </h3>
            <p className={`text-xs ${dark ? 'text-slate-400' : calm ? 'text-stone-600' : 'text-rose-800/80'}`}>
              {calm
                ? 'To keep your quote clear and surprise-free, these deliverables are listed separately and can be added anytime as change requests.'
                : 'Explicitly excluded deliverables that can be quoted separately as change requests.'}
            </p>
          </div>
        </div>
        <span
          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-mono font-semibold ${
            dark
              ? 'bg-rose-500/15 border-rose-400/30 text-rose-300'
              : calm
              ? 'bg-white border-stone-300 text-stone-700'
              : 'bg-rose-100 border-rose-200 text-rose-800'
          }`}
        >
          <Ban className="w-3 h-3" />
          {warnings.length} excluded
        </span>
      </div>

      <div className={`p-5 sm:p-6 grid grid-cols-1 ${compact ? 'md:grid-cols-2' : 'lg:grid-cols-2'} gap-3.5`}>
        {warnings.map((w) => (
          <div
            key={w.id}
            className={`rounded-xl border p-4 flex flex-col justify-between gap-2.5 ${
              dark
                ? 'border-white/[0.08] bg-white/[0.025]'
                : calm
                ? 'border-stone-200 bg-white shadow-2xs'
                : 'border-rose-100 bg-white shadow-[0_1px_2px_rgba(190,18,60,0.04)]'
            }`}
          >
            <div className="space-y-1.5">
              <div className="flex items-start justify-between gap-2">
                <h4 className={`font-semibold text-sm leading-snug ${dark ? 'text-white' : 'text-slate-900'}`}>
                  {w.feature}
                </h4>
                <RiskBadge level={w.riskLevel} tone={dark ? 'dark' : 'light'} />
              </div>
              <p className={`text-xs leading-relaxed ${dark ? 'text-slate-400' : 'text-slate-600'}`}>
                {w.reasonExcluded}
              </p>
            </div>
            <div
              className={`pt-2 border-t flex items-center justify-between text-xs ${
                dark ? 'border-white/[0.06]' : 'border-slate-100'
              }`}
            >
              <span className={dark ? 'text-slate-500' : 'text-slate-500 font-medium'}>
                If added later (est.)
              </span>
              <span
                className={`font-mono font-semibold px-2 py-0.5 rounded-md border ${
                  dark
                    ? 'text-rose-300 bg-rose-500/12 border-rose-400/25'
                    : calm
                    ? 'text-stone-800 bg-stone-100 border-stone-200'
                    : 'text-rose-700 bg-rose-50 border-rose-100'
                }`}
              >
                {w.estimatedExtraCost}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
