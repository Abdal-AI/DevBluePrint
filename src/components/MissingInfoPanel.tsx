import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, HelpCircle, RefreshCw, Sparkles } from 'lucide-react';
import type { MissingInfoQuestion } from '@shared/types';
import { RiskBadge } from './ui/Badges';

interface MissingInfoPanelProps {
  completenessScore: number;
  questions: MissingInfoQuestion[];
  onReScope: (answers: Array<{ questionId: string; answer: string }>, additionalContext: string) => Promise<void>;
  isReScoping: boolean;
}

export function MissingInfoPanel({
  completenessScore,
  questions,
  onReScope,
  isReScoping,
}: MissingInfoPanelProps) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [additionalContext, setAdditionalContext] = useState('');

  useEffect(() => {
    const initial: Record<string, string> = {};
    for (const q of questions) {
      initial[q.id] = q.answer ?? '';
    }
    setAnswers(initial);
  }, [questions]);

  const needsClarification = completenessScore < 85 || questions.length > 0;
  const answeredCount = questions.filter((q) => (answers[q.id] ?? '').trim().length > 0).length;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = questions.map((q) => ({
      questionId: q.id,
      answer: (answers[q.id] ?? '').trim(),
    }));
    await onReScope(payload, additionalContext.trim());
    setAdditionalContext('');
  };

  return (
    <div
      className={`glass-panel rounded-2xl overflow-hidden ${
        completenessScore < 85 ? 'border-amber-400/30' : 'border-emerald-400/30'
      }`}
    >
      {/* Header */}
      <div className="px-6 py-5 border-b border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white/[0.02]">
        <div className="flex items-start gap-3">
          {completenessScore < 85 ? (
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-400/30 text-amber-300 flex items-center justify-center shrink-0">
              <AlertCircle className="w-5 h-5" />
            </div>
          ) : (
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          )}
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-semibold text-white text-base">
                {completenessScore < 85 ? 'Clarification Needed Before Finalizing Quote' : 'Brief Completeness Looks Strong'}
              </h3>
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-mono font-semibold tabular-nums ${
                  completenessScore >= 85
                    ? 'bg-emerald-500/12 text-emerald-300 border-emerald-400/30'
                    : completenessScore >= 65
                    ? 'bg-amber-500/12 text-amber-300 border-amber-400/30'
                    : 'bg-rose-500/12 text-rose-300 border-rose-400/30'
                }`}
              >
                Completeness: {completenessScore}/100
              </span>
            </div>
            <p className="text-sm text-slate-400 mt-0.5">
              {needsClarification
                ? 'Answering these targeted questions eliminates guesswork and lets the AI regenerate a sharper quote, hour estimate, and preview.'
                : 'Most technical and pricing ambiguities are resolved. You can still refine the scope below if needed.'}
            </p>
          </div>
        </div>

        {/* Score Meter */}
        <div className="sm:w-44 shrink-0">
          <div className="flex justify-between text-xs font-medium text-slate-400 mb-1.5">
            <span>Confidence</span>
            <span className="tabular-nums font-mono text-white">{completenessScore}%</span>
          </div>
          <div className="h-2 rounded-full bg-white/10 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                completenessScore >= 85
                  ? 'bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.65)]'
                  : completenessScore >= 65
                  ? 'bg-amber-400'
                  : 'bg-rose-400'
              }`}
              style={{ width: `${Math.min(100, Math.max(0, completenessScore))}%` }}
            />
          </div>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="p-6 space-y-5">
        {questions.length === 0 ? (
          <div className="rounded-xl bg-emerald-500/10 border border-emerald-400/25 p-4 text-sm text-emerald-200 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
            No critical missing-information questions remain for this brief.
          </div>
        ) : (
          <div className="space-y-4">
            {questions.map((q, idx) => (
              <div
                key={q.id}
                className="rounded-xl border border-white/[0.09] bg-white/[0.025] p-4 space-y-2.5"
              >
                <div className="flex items-start gap-2.5">
                  <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-mono font-bold shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="inline-flex items-center rounded-md bg-white/[0.06] border border-white/10 px-2 py-0.5 text-[10px] font-mono font-semibold text-slate-300">
                        {q.category}
                      </span>
                      <span className="text-[11px] text-slate-500">Price Impact:</span>
                      <RiskBadge level={q.impactOnPrice} tone="dark" />
                    </div>
                    <p className="font-semibold text-white text-sm leading-snug">{q.question}</p>
                    <p className="text-xs text-slate-400 mt-1 flex items-start gap-1.5">
                      <HelpCircle className="w-3.5 h-3.5 text-emerald-400/80 shrink-0 mt-0.5" />
                      <span>
                        <strong className="font-medium text-slate-300">Why it matters:</strong>{' '}
                        {q.whyItMatters}
                      </span>
                    </p>
                  </div>
                </div>
                <textarea
                  rows={2}
                  value={answers[q.id] ?? ''}
                  onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                  placeholder="Type the client's answer here (e.g., Stripe + JazzCash + COD, ~80 products, hosting already on Hostinger)..."
                  className="glass-input w-full rounded-lg px-3 py-2 text-sm"
                />
              </div>
            ))}
          </div>
        )}

        <div>
          <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1.5">
            Additional Notes or Scope Updates (Optional)
          </label>
          <input
            type="text"
            value={additionalContext}
            onChange={(e) => setAdditionalContext(e.target.value)}
            placeholder="e.g., Client confirmed 2-week launch timeline and needs TCS courier tracking API."
            className="glass-input w-full rounded-lg px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-white/[0.08]">
          <p className="text-xs text-slate-400 flex items-center gap-1.5 font-mono">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            {answeredCount} / {questions.length} answered
          </p>
          <button
            type="submit"
            disabled={isReScoping}
            className="glass-button-green inline-flex items-center justify-center gap-2 rounded-full text-sm font-semibold px-5 py-2.5 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isReScoping ? 'animate-spin' : ''}`} />
            {isReScoping ? 'Re-Scoping with Answers...' : 'Re-Run Scoping with Answers'}
          </button>
        </div>
      </form>
    </div>
  );
}
