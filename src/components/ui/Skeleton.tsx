export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse rounded-lg bg-white/[0.07] ${className}`} />;
}

export function ScopingGenerationSkeleton({ label }: { label?: string }) {
  return (
    <div className="glass-panel rounded-2xl p-8 space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-full border-2 border-emerald-400 border-t-transparent animate-spin" />
        <div>
          <p className="font-semibold text-white">
            {label || 'Analyzing brief & generating structured proposal...'}
          </p>
          <p className="text-xs text-slate-400">
            Evaluating completeness, decomposing deliverables, computing deterministic costs, and building preview data.
          </p>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Skeleton className="h-20" />
        <Skeleton className="h-20" />
        <Skeleton className="h-20" />
      </div>
      <div className="space-y-3">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-5/6" />
        <Skeleton className="h-10 w-4/6" />
      </div>
    </div>
  );
}
