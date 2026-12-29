import { useState } from 'react';
import { Calculator, ChevronDown, ChevronUp, Info, Lock, PlusCircle, CheckCircle2 } from 'lucide-react';
import type { CurrencyCode, ProposalFeature } from '@shared/types';
import { COMPLEXITY_MULTIPLIERS, formatCurrency } from '@shared/pricing';
import { ComplexityBadge } from './ui/Badges';

interface FeatureBreakdownTableProps {
  features: ProposalFeature[];
  hourlyRate: number;
  currency: CurrencyCode;
  basePrice: number;
  totalPrice: number;
  totalHours: number;
  canToggleOptional?: boolean;
  locked?: boolean;
  onToggleOptional?: (featureId: string, nextSelected: boolean) => Promise<void>;
  togglingFeatureId?: string | null;
  tone?: 'dark' | 'light';
}

export function FeatureBreakdownTable({
  features,
  hourlyRate,
  currency,
  basePrice,
  totalPrice,
  totalHours,
  canToggleOptional = false,
  locked = false,
  onToggleOptional,
  togglingFeatureId,
  tone = 'light',
}: FeatureBreakdownTableProps) {
  const dark = tone === 'dark';
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set(features.slice(0, 2).map((f) => f.id)));
  const [showAllReasons, setShowAllReasons] = useState(false);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const coreFeatures = features.filter((f) => !f.isOptional);
  const optionalFeatures = features.filter((f) => f.isOptional);

  const renderRows = (list: ProposalFeature[], isOptionalGroup: boolean) =>
    list.map((f) => {
      const isExpanded = showAllReasons || expandedIds.has(f.id);
      const isToggling = togglingFeatureId === f.id;
      const muted = isOptionalGroup && !f.isSelected;

      return (
        <div
          key={f.id}
          className={`border-b last:border-b-0 transition-colors ${
            dark
              ? `border-white/[0.06] ${muted ? 'bg-white/[0.01]' : 'hover:bg-white/[0.03]'}`
              : `border-slate-100 ${muted ? 'bg-slate-50/60' : 'bg-white hover:bg-slate-50/60'}`
          }`}
        >
          <div className="px-4 sm:px-6 py-4 flex flex-col md:flex-row md:items-center gap-3">
            {/* Left: Toggle switch (for optional) + title */}
            <div className="flex items-start gap-3 flex-1 min-w-0">
              {isOptionalGroup && canToggleOptional ? (
                <button
                  type="button"
                  role="switch"
                  aria-checked={f.isSelected}
                  disabled={locked || isToggling}
                  onClick={() => onToggleOptional?.(f.id, !f.isSelected)}
                  className={`mt-0.5 relative inline-flex h-5.5 w-10 items-center rounded-full shrink-0 transition-colors cursor-pointer disabled:cursor-not-allowed ${
                    f.isSelected
                      ? dark
                        ? 'bg-emerald-500/80'
                        : 'bg-emerald-600'
                      : dark
                      ? 'bg-white/15 hover:bg-white/25'
                      : 'bg-stone-300 hover:bg-stone-400'
                  } ${isToggling ? 'opacity-60' : ''}`}
                  aria-label={f.isSelected ? `Disable ${f.name}` : `Enable ${f.name}`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform duration-200 ${
                      f.isSelected ? 'translate-x-5' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              ) : (
                <div className="mt-1 shrink-0">
                  {isOptionalGroup ? (
                    <PlusCircle className={`w-4 h-4 ${f.isSelected ? 'text-emerald-500' : dark ? 'text-slate-500' : 'text-slate-400'}`} />
                  ) : (
                    <CheckCircle2 className={`w-4 h-4 ${dark ? 'text-emerald-400' : 'text-emerald-600'}`} />
                  )}
                </div>
              )}

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className={`font-semibold text-sm ${
                      dark
                        ? muted
                          ? 'text-slate-400'
                          : 'text-white'
                        : muted
                        ? 'text-slate-600'
                        : 'text-slate-900'
                    }`}
                  >
                    {f.name}
                  </span>
                  <span
                    className={`rounded-md border px-1.5 py-0.5 text-[10px] font-mono ${
                      dark
                        ? 'bg-white/[0.05] border-white/10 text-slate-300'
                        : 'bg-slate-100 border-slate-200 text-slate-600'
                    }`}
                  >
                    {f.category}
                  </span>
                  {isOptionalGroup && (
                    <span
                      className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide border ${
                        f.isSelected
                          ? dark
                            ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30'
                            : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : dark
                          ? 'bg-white/[0.04] text-slate-400 border-white/10'
                          : 'bg-slate-100 text-slate-500 border-slate-200'
                      }`}
                    >
                      {f.isSelected ? 'Added' : 'Optional'}
                    </span>
                  )}
                </div>
                <p className={`text-xs mt-1 leading-relaxed ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
                  {f.description}
                </p>
              </div>
            </div>

            {/* Right: Complexity, Hours, Price, Toggle Reason */}
            <div className="flex items-center justify-between md:justify-end gap-4 sm:gap-5 shrink-0 pl-8 md:pl-0">
              <div className="flex flex-col items-start md:items-end gap-1">
                <ComplexityBadge complexity={f.complexity} tone={tone} />
                <span className={`text-[11px] font-mono tabular-nums ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
                  {f.estimatedHours} hrs × {formatCurrency(f.hourlyRate, currency)}/hr
                </span>
              </div>

              <div className="text-right min-w-[96px]">
                <span
                  className={`font-mono font-bold text-sm tabular-nums ${
                    muted
                      ? dark
                        ? 'text-slate-500 line-through'
                        : 'text-slate-400 line-through'
                      : dark
                      ? 'text-white'
                      : 'text-slate-900'
                  }`}
                >
                  {formatCurrency(f.calculatedCost, currency)}
                </span>
                {isOptionalGroup && !f.isSelected && (
                  <span className={`block text-[10px] font-mono font-medium ${dark ? 'text-emerald-400' : 'text-emerald-700'}`}>
                    +{formatCurrency(f.calculatedCost, currency)}
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => toggleExpand(f.id)}
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                  dark
                    ? 'border-white/10 bg-white/[0.04] hover:bg-white/[0.08] text-slate-300'
                    : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-600'
                }`}
                title="Show transparent price reason"
              >
                <span className="hidden sm:inline">Why?</span>
                {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {isExpanded && (
            <div className="px-4 sm:px-6 pb-4 pt-0">
              <div
                className={`ml-0 md:ml-8 rounded-xl border p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  dark
                    ? 'border-emerald-400/20 bg-emerald-500/[0.06]'
                    : 'border-stone-200 bg-[#FAF9F6]'
                }`}
              >
                <div className="flex items-start gap-2">
                  <Info className={`w-4 h-4 shrink-0 mt-0.5 ${dark ? 'text-emerald-400' : 'text-stone-600'}`} />
                  <p className={`text-xs leading-relaxed ${dark ? 'text-slate-300' : 'text-stone-700'}`}>
                    <strong className={`font-semibold ${dark ? 'text-emerald-200' : 'text-stone-900'}`}>
                      Price Reason:
                    </strong>{' '}
                    {f.priceReason}
                  </p>
                </div>
                <div
                  className={`shrink-0 rounded-lg border px-2.5 py-1.5 font-mono text-[11px] tabular-nums whitespace-nowrap ${
                    dark
                      ? 'bg-black/40 border-white/10 text-slate-200'
                      : 'bg-white border-stone-200 text-stone-700'
                  }`}
                >
                  {f.estimatedHours}h × {formatCurrency(f.hourlyRate, currency)} × {f.complexityMultiplier}x ={' '}
                  <strong className={dark ? 'text-emerald-300' : 'text-stone-900'}>
                    {formatCurrency(f.calculatedCost, currency)}
                  </strong>
                </div>
              </div>
            </div>
          )}
        </div>
      );
    });

  const optionalSelectedTotal = optionalFeatures
    .filter((f) => f.isSelected)
    .reduce((acc, f) => acc + f.calculatedCost, 0);

  return (
    <div className="space-y-4">
      {/* Formula Audit Banner */}
      <div
        className={`rounded-xl border px-4 py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3 ${
          dark
            ? 'glass-panel border-white/10 text-slate-300'
            : 'border-stone-200 bg-white text-stone-700 shadow-[0_1px_2px_rgba(15,23,42,0.03)]'
        }`}
      >
        <div className="flex items-center gap-2.5 text-xs">
          <div
            className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
              dark ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-400/25' : 'bg-stone-100 text-stone-700'
            }`}
          >
            <Calculator className="w-4 h-4" />
          </div>
          <div>
            <span className={`font-semibold ${dark ? 'text-white' : 'text-stone-900'}`}>
              Deterministic Formula:{' '}
            </span>
            <code
              className={`font-mono px-1.5 py-0.5 rounded ${
                dark ? 'bg-black/40 text-emerald-300 border border-white/10' : 'bg-stone-100 text-stone-800'
              }`}
            >
              Cost = Hours × {formatCurrency(hourlyRate, currency)}/hr × Multiplier
            </code>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {Object.entries(COMPLEXITY_MULTIPLIERS).map(([label, mult]) => (
            <span
              key={label}
              className={`text-[11px] font-mono rounded border px-1.5 py-0.5 ${
                dark
                  ? 'text-slate-400 bg-white/[0.04] border-white/10'
                  : 'text-stone-500 bg-stone-50 border-stone-200'
              }`}
            >
              {label}: {mult}x
            </span>
          ))}
          <button
            type="button"
            onClick={() => setShowAllReasons((v) => !v)}
            className={`ml-1 text-xs font-semibold cursor-pointer ${
              dark ? 'text-emerald-400 hover:text-emerald-300' : 'text-stone-800 hover:underline'
            }`}
          >
            {showAllReasons ? 'Collapse reasons' : 'Expand all reasons'}
          </button>
        </div>
      </div>

      {/* Core Deliverables */}
      <div
        className={`rounded-2xl overflow-hidden ${
          dark ? 'glass-panel' : 'border border-stone-200 bg-white shadow-sm'
        }`}
      >
        <div
          className={`px-6 py-3.5 border-b flex items-center justify-between ${
            dark ? 'border-white/[0.08] bg-white/[0.025]' : 'border-stone-200 bg-stone-50/80'
          }`}
        >
          <div className="flex items-center gap-2">
            <h3 className={`font-semibold text-sm ${dark ? 'text-white' : 'text-stone-900'}`}>
              Included Core Deliverables
            </h3>
            <span
              className={`rounded-full px-2 py-0.5 text-[11px] font-mono font-semibold border ${
                dark
                  ? 'bg-emerald-500/12 text-emerald-300 border-emerald-400/25'
                  : 'bg-emerald-100 text-emerald-800 border-emerald-200'
              }`}
            >
              {coreFeatures.length} items
            </span>
          </div>
          <span className={`font-mono text-sm font-bold tabular-nums ${dark ? 'text-white' : 'text-stone-900'}`}>
            Base: {formatCurrency(basePrice, currency)}
          </span>
        </div>
        <div>{renderRows(coreFeatures, false)}</div>
      </div>

      {/* Optional Add-Ons */}
      {optionalFeatures.length > 0 && (
        <div
          className={`rounded-2xl overflow-hidden ${
            dark ? 'glass-panel' : 'border border-stone-200 bg-white shadow-sm'
          }`}
        >
          <div
            className={`px-6 py-3.5 border-b flex items-center justify-between gap-2 flex-wrap ${
              dark ? 'border-white/[0.08] bg-emerald-500/[0.05]' : 'border-stone-200 bg-[#F6F4EF]'
            }`}
          >
            <div className="flex items-center gap-2">
              <h3 className={`font-semibold text-sm ${dark ? 'text-white' : 'text-stone-900'}`}>
                Optional Add-On Modules
              </h3>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-mono font-semibold border ${
                  dark
                    ? 'bg-white/[0.06] text-emerald-300 border-white/10'
                    : 'bg-white text-stone-700 border-stone-200'
                }`}
              >
                {optionalFeatures.filter((f) => f.isSelected).length}/{optionalFeatures.length} selected
              </span>
              {locked && (
                <span className="inline-flex items-center gap-1 rounded-full bg-stone-200 text-stone-700 px-2 py-0.5 text-[10px] font-semibold">
                  <Lock className="w-3 h-3" /> Locked
                </span>
              )}
            </div>
            <span className={`text-xs ${dark ? 'text-slate-400' : 'text-stone-600'}`}>
              {canToggleOptional && !locked
                ? 'Flip switches to recalculate total & update preview live'
                : 'Interactive add-ons can be toggled on the client portal'}
            </span>
          </div>
          <div>{renderRows(optionalFeatures, true)}</div>
        </div>
      )}

      {/* Totals Summary Bar */}
      <div
        className={`rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
          dark
            ? 'glass-panel border-emerald-400/35 bg-gradient-to-r from-[#071912] to-[#0b0f0d]'
            : 'bg-stone-900 text-white shadow-md'
        }`}
      >
        <div className="flex flex-wrap gap-6 text-sm">
          <div>
            <span className="block text-[10px] font-mono uppercase tracking-wider text-slate-400">
              Base Scope
            </span>
            <span className="font-mono font-semibold text-base text-white tabular-nums">
              {formatCurrency(basePrice, currency)}
            </span>
          </div>
          <div>
            <span className="block text-[10px] font-mono uppercase tracking-wider text-slate-400">
              Selected Add-Ons
            </span>
            <span className="font-mono font-semibold text-base text-emerald-300 tabular-nums">
              +{formatCurrency(optionalSelectedTotal, currency)}
            </span>
          </div>
          <div>
            <span className="block text-[10px] font-mono uppercase tracking-wider text-slate-400">
              Estimated Effort
            </span>
            <span className="font-mono font-semibold text-base text-slate-200 tabular-nums">
              {totalHours} hrs
            </span>
          </div>
        </div>
        <div className="sm:text-right border-t sm:border-t-0 border-white/10 pt-3 sm:pt-0">
          <span className="block text-[10px] font-mono uppercase tracking-wider text-emerald-300">
            Total Proposal Investment
          </span>
          <span className="font-mono font-bold text-2xl sm:text-3xl tracking-tight tabular-nums text-white">
            {formatCurrency(totalPrice, currency)}
          </span>
        </div>
      </div>
    </div>
  );
}
