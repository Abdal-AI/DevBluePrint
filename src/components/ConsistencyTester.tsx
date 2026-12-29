import { useState } from 'react';
import {
  Activity,
  BarChart3,
  Play,
  TrendingDown,
  TrendingUp,
  ShieldCheck,
  Clock,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { ConsistencyBatchSummary, CurrencyCode } from '@shared/types';
import { formatCurrency } from '@shared/pricing';

interface ConsistencyTesterProps {
  batches: ConsistencyBatchSummary[];
  currency: CurrencyCode;
  isRunning: boolean;
  onRunTest: (runs: number) => Promise<void>;
  exposePublicly: boolean;
  onToggleExposePublicly: (next: boolean) => Promise<void>;
}

export function ConsistencyTester({
  batches,
  currency,
  isRunning,
  onRunTest,
  exposePublicly,
  onToggleExposePublicly,
}: ConsistencyTesterProps) {
  const [selectedRuns, setSelectedRuns] = useState<number>(3);
  const [selectedBatchIdx, setSelectedBatchIdx] = useState<number>(0);

  const activeBatch = batches[selectedBatchIdx] ?? batches[0] ?? null;

  const chartData = activeBatch
    ? activeBatch.runs.map((r) => ({
        name: `Run #${r.runNumber}`,
        price: r.totalPrice,
        hours: r.totalHours,
        features: r.featureCount,
        delta: r.deltaFromAvg,
      }))
    : [];

  return (
    <div className="space-y-6">
      {/* Action Header */}
      <div className="glass-panel rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 flex items-center justify-center">
              <Activity className="w-4 h-4" />
            </div>
            <h3 className="font-semibold text-white text-base">
              Multi-Run Consistency &amp; Price-Variance Tester
            </h3>
          </div>
          <p className="text-sm text-slate-400">
            Re-runs the <strong className="text-slate-200">exact same client brief</strong> independently multiple times to measure LLM pricing drift, spread, standard deviation, and stability score.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="inline-flex rounded-xl border border-white/10 bg-white/[0.04] p-1">
            {[3, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setSelectedRuns(n)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all cursor-pointer ${
                  selectedRuns === n
                    ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/35'
                    : 'text-slate-400 hover:text-white border border-transparent'
                }`}
              >
                {n}× Runs
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={isRunning}
            onClick={async () => {
              await onRunTest(selectedRuns);
              setSelectedBatchIdx(0);
            }}
            className="glass-button-green inline-flex items-center gap-2 rounded-full text-sm font-semibold px-5 py-2.5 cursor-pointer disabled:opacity-50"
          >
            {isRunning ? (
              <>
                <span className="w-4 h-4 rounded-full border-2 border-emerald-200 border-t-transparent animate-spin" />
                Running {selectedRuns}× Tests...
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                Run {selectedRuns}× Test
              </>
            )}
          </button>
        </div>
      </div>

      {/* Privacy Control */}
      <div className="glass-panel rounded-xl px-4 py-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>
            <strong className="text-slate-200">Privacy Control:</strong> Consistency logs stay <strong className="text-slate-200">private to your studio</strong> by default. Enable only to show stability stats on `/p/:slug`.
          </span>
        </div>
        <button
          type="button"
          onClick={() => onToggleExposePublicly(!exposePublicly)}
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors shrink-0 cursor-pointer border ${
            exposePublicly
              ? 'bg-emerald-500/40 border-emerald-400/60'
              : 'bg-white/10 border-white/15'
          }`}
          role="switch"
          aria-checked={exposePublicly}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
              exposePublicly ? 'translate-x-6' : 'translate-x-1'
            }`}
          />
        </button>
      </div>

      {!activeBatch ? (
        <div className="glass-panel rounded-2xl border-dashed border-white/15 p-12 text-center">
          <BarChart3 className="w-10 h-10 text-slate-600 mx-auto mb-3" />
          <h4 className="font-semibold text-white">No Consistency Runs Yet</h4>
          <p className="text-sm text-slate-400 mt-1 max-w-md mx-auto">
            Click &ldquo;Run 3× Test&rdquo; or &ldquo;Run 5× Test&rdquo; above to measure quote stability across repeated runs.
          </p>
        </div>
      ) : (
        <>
          {batches.length > 1 && (
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              <span className="text-xs font-mono text-slate-400 shrink-0 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-emerald-400" /> History:
              </span>
              {batches.map((b, idx) => (
                <button
                  key={b.batchId}
                  type="button"
                  onClick={() => setSelectedBatchIdx(idx)}
                  className={`rounded-full border px-3 py-1.5 text-xs font-mono whitespace-nowrap cursor-pointer transition-all ${
                    selectedBatchIdx === idx
                      ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200'
                      : 'bg-white/[0.04] border-white/10 text-slate-400 hover:text-white'
                  }`}
                >
                  Batch #{batches.length - idx} · {b.runsCount} runs · {b.stabilityPercent}%
                </button>
              ))}
            </div>
          )}

          {/* Metric Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
            <div className="glass-panel rounded-xl p-4">
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Min Price</span>
              <p className="mt-1 font-mono font-semibold text-lg text-white tabular-nums">
                {formatCurrency(activeBatch.minPrice, currency)}
              </p>
              <span className="text-[11px] text-emerald-400 flex items-center gap-1 mt-0.5">
                <TrendingDown className="w-3 h-3" /> Lowest run
              </span>
            </div>

            <div className="glass-panel rounded-xl p-4">
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Max Price</span>
              <p className="mt-1 font-mono font-semibold text-lg text-white tabular-nums">
                {formatCurrency(activeBatch.maxPrice, currency)}
              </p>
              <span className="text-[11px] text-amber-300 flex items-center gap-1 mt-0.5">
                <TrendingUp className="w-3 h-3" /> Highest run
              </span>
            </div>

            <div className="glass-panel rounded-xl p-4">
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Average Price</span>
              <p className="mt-1 font-mono font-semibold text-lg text-emerald-300 tabular-nums">
                {formatCurrency(activeBatch.averagePrice, currency)}
              </p>
              <span className="text-[11px] text-slate-400 mt-0.5 block">
                Across {activeBatch.runsCount} runs
              </span>
            </div>

            <div className="glass-panel rounded-xl p-4">
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Price Spread</span>
              <p className="mt-1 font-mono font-semibold text-lg text-amber-300 tabular-nums">
                {formatCurrency(activeBatch.priceSpread, currency)}
              </p>
              <span className="text-[11px] text-slate-400 font-mono mt-0.5 block">
                ±{formatCurrency(activeBatch.standardDeviation, currency)} SD ({activeBatch.variancePercent}%)
              </span>
            </div>

            <div className="col-span-2 lg:col-span-1 glass-panel rounded-xl p-4 border-emerald-400/40 bg-emerald-500/[0.08]">
              <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-300">
                Stability Score
              </span>
              <p className="mt-1 font-mono font-bold text-2xl text-emerald-300 tabular-nums">
                {activeBatch.stabilityPercent}%
              </p>
              <span className="text-[11px] text-emerald-200/80 mt-0.5 block">
                {activeBatch.stabilityPercent >= 85
                  ? 'High consistency'
                  : activeBatch.stabilityPercent >= 70
                  ? 'Moderate drift'
                  : 'High variance'}
              </span>
            </div>
          </div>

          {/* Chart + Table */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            <div className="xl:col-span-6 glass-panel rounded-2xl p-5">
              <div className="mb-4">
                <h4 className="font-semibold text-white text-sm">Base Price Fluctuation Across Runs</h4>
                <p className="text-xs text-slate-400 font-mono">
                  Mean: {formatCurrency(activeBatch.averagePrice, currency)}
                </p>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 12, right: 12, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                    <YAxis
                      tick={{ fontSize: 11, fill: '#64748b' }}
                      axisLine={false}
                      tickLine={false}
                      domain={[
                        (dataMin: number) => Math.max(0, Math.floor(dataMin * 0.85)),
                        (dataMax: number) => Math.ceil(dataMax * 1.08),
                      ]}
                      tickFormatter={(v) => formatCurrency(Number(v), currency).replace(/\.00$/, '')}
                    />
                    <Tooltip
                      formatter={(value: number) => [formatCurrency(value, currency), 'Base Price']}
                      contentStyle={{
                        backgroundColor: '#0b0f0d',
                        borderRadius: '0.75rem',
                        border: '1px solid rgba(52,211,153,0.35)',
                        color: '#f8fafc',
                        fontSize: '12px',
                      }}
                      labelStyle={{ color: '#94a3b8' }}
                      cursor={{ fill: 'rgba(255,255,255,0.04)' }}
                    />
                    <ReferenceLine
                      y={activeBatch.averagePrice}
                      stroke="#34d399"
                      strokeDasharray="4 4"
                      strokeWidth={1.6}
                    />
                    <Bar dataKey="price" radius={[8, 8, 0, 0]} maxBarSize={56}>
                      {chartData.map((entry, idx) => (
                        <Cell
                          key={`cell-${idx}`}
                          fill={
                            entry.price === activeBatch.maxPrice
                              ? '#f59e0b'
                              : entry.price === activeBatch.minPrice
                              ? '#34d399'
                              : '#10b981'
                          }
                          fillOpacity={entry.price === activeBatch.maxPrice ? 0.88 : 0.82}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="xl:col-span-6 glass-panel rounded-2xl overflow-hidden">
              <div className="px-5 py-4 border-b border-white/[0.08] bg-white/[0.02]">
                <h4 className="font-semibold text-white text-sm">Side-by-Side Run Comparison</h4>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-white/[0.02] text-left text-[10px] font-mono uppercase tracking-wider text-slate-400 border-b border-white/[0.08]">
                    <tr>
                      <th className="px-4 py-3">Run</th>
                      <th className="px-4 py-3">Base Price</th>
                      <th className="px-4 py-3">Hours</th>
                      <th className="px-4 py-3">Features</th>
                      <th className="px-4 py-3 text-right">Delta vs Avg</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {activeBatch.runs.map((r) => (
                      <tr key={r.id} className="hover:bg-white/[0.03]">
                        <td className="px-4 py-3 font-medium text-white whitespace-nowrap">
                          Run #{r.runNumber}
                        </td>
                        <td className="px-4 py-3 font-mono font-semibold text-white tabular-nums whitespace-nowrap">
                          {formatCurrency(r.totalPrice, currency)}
                        </td>
                        <td className="px-4 py-3 font-mono text-slate-300 tabular-nums whitespace-nowrap">
                          {r.totalHours}h
                        </td>
                        <td className="px-4 py-3 text-slate-400 tabular-nums whitespace-nowrap">
                          {r.featureCount} core
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-xs font-semibold tabular-nums whitespace-nowrap">
                          <span
                            className={
                              r.deltaFromAvg > 0
                                ? 'text-amber-300'
                                : r.deltaFromAvg < 0
                                ? 'text-emerald-400'
                                : 'text-slate-400'
                            }
                          >
                            {r.deltaFromAvg > 0 ? '+' : ''}
                            {formatCurrency(r.deltaFromAvg, currency)}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="px-5 py-3 bg-white/[0.02] border-t border-white/[0.08] text-[11px] text-slate-400 font-mono">
                Variance = ((Max − Min) / Avg) × 100 = <span className="text-emerald-300">{activeBatch.variancePercent}%</span>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
