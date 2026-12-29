import { computeConsistencyStats, round2 } from '../../shared/pricing.js';
import type { ConsistencyBatchSummary, ConsistencyTestRun } from '../../shared/types.js';

export function buildConsistencyBatches(runs: ConsistencyTestRun[]): ConsistencyBatchSummary[] {
  const byBatch = new Map<string, ConsistencyTestRun[]>();

  for (const run of runs) {
    const list = byBatch.get(run.batchId) ?? [];
    list.push(run);
    byBatch.set(run.batchId, list);
  }

  const batches: ConsistencyBatchSummary[] = [];
  for (const [batchId, batchRuns] of byBatch.entries()) {
    const sorted = [...batchRuns].sort((a, b) => a.runNumber - b.runNumber);
    const prices = sorted.map((r) => Number(r.totalPrice));
    const stats = computeConsistencyStats(prices);

    const enrichedRuns = sorted.map((r) => ({
      ...r,
      totalPrice: round2(Number(r.totalPrice)),
      totalHours: round2(Number(r.totalHours)),
      deltaFromAvg: round2(Number(r.totalPrice) - stats.averagePrice),
    }));

    batches.push({
      batchId,
      createdAt: sorted[0]?.createdAt ?? new Date().toISOString(),
      runsCount: sorted.length,
      minPrice: stats.minPrice,
      maxPrice: stats.maxPrice,
      averagePrice: stats.averagePrice,
      priceSpread: stats.priceSpread,
      variancePercent: stats.variancePercent,
      standardDeviation: stats.standardDeviation,
      stabilityPercent: stats.stabilityPercent,
      runs: enrichedRuns,
    });
  }

  return batches.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}
