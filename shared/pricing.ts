import type {
  ComplexityLevel,
  CurrencyCode,
  ProposalFeature,
} from './types.js';

export const COMPLEXITY_MULTIPLIERS: Record<ComplexityLevel, number> = {
  Low: 1.0,
  Medium: 1.2,
  High: 1.45,
  'Very High': 1.75,
};

export const CURRENCY_SYMBOLS: Record<CurrencyCode, string> = {
  USD: '$',
  EUR: '€',
  GBP: '£',
  PKR: 'Rs ',
  CAD: 'CA$',
  AUD: 'A$',
};

export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function getComplexityMultiplier(complexity: ComplexityLevel): number {
  return COMPLEXITY_MULTIPLIERS[complexity] ?? 1.0;
}

/**
 * Deterministic backend/shared cost formula:
 * calculatedCost = round2(estimatedHours * hourlyRate * complexityMultiplier)
 */
export function calculateFeatureCost(
  estimatedHours: number,
  hourlyRate: number,
  complexity: ComplexityLevel
): { complexityMultiplier: number; calculatedCost: number } {
  const safeHours = Math.max(0.5, Number.isFinite(estimatedHours) ? estimatedHours : 1);
  const safeRate = Math.max(1, Number.isFinite(hourlyRate) ? hourlyRate : 50);
  const complexityMultiplier = getComplexityMultiplier(complexity);
  const calculatedCost = round2(safeHours * safeRate * complexityMultiplier);
  return { complexityMultiplier, calculatedCost };
}

export function calculateProposalTotals(
  features: Array<Pick<ProposalFeature, 'isOptional' | 'isSelected' | 'calculatedCost' | 'estimatedHours'>>
): { basePrice: number; totalPrice: number; totalHours: number } {
  let basePrice = 0;
  let totalPrice = 0;
  let totalHours = 0;

  for (const feature of features) {
    if (!feature.isOptional) {
      basePrice += feature.calculatedCost;
      totalPrice += feature.calculatedCost;
      totalHours += feature.estimatedHours;
    } else if (feature.isSelected) {
      totalPrice += feature.calculatedCost;
      totalHours += feature.estimatedHours;
    }
  }

  return {
    basePrice: round2(basePrice),
    totalPrice: round2(totalPrice),
    totalHours: round2(totalHours),
  };
}

export function computeConsistencyStats(prices: number[]): {
  minPrice: number;
  maxPrice: number;
  averagePrice: number;
  priceSpread: number;
  variancePercent: number;
  standardDeviation: number;
  stabilityPercent: number;
} {
  if (prices.length === 0) {
    return {
      minPrice: 0,
      maxPrice: 0,
      averagePrice: 0,
      priceSpread: 0,
      variancePercent: 0,
      standardDeviation: 0,
      stabilityPercent: 100,
    };
  }

  const minPrice = round2(Math.min(...prices));
  const maxPrice = round2(Math.max(...prices));
  const sum = prices.reduce((acc, p) => acc + p, 0);
  const averagePrice = round2(sum / prices.length);
  const priceSpread = round2(maxPrice - minPrice);
  const variancePercent = averagePrice > 0 ? round2((priceSpread / averagePrice) * 100) : 0;

  const sqDiffs = prices.map((p) => (p - averagePrice) ** 2);
  const variance = sqDiffs.reduce((acc, v) => acc + v, 0) / prices.length;
  const standardDeviation = round2(Math.sqrt(variance));

  const stabilityPercent = round2(Math.max(0, Math.min(100, 100 - variancePercent)));

  return {
    minPrice,
    maxPrice,
    averagePrice,
    priceSpread,
    variancePercent,
    standardDeviation,
    stabilityPercent,
  };
}

export function formatCurrency(amount: number, currency: CurrencyCode = 'USD'): string {
  const symbol = CURRENCY_SYMBOLS[currency] ?? '$';
  const rounded = Number.isFinite(amount) ? amount : 0;
  const formatted = rounded.toLocaleString('en-US', {
    minimumFractionDigits: currency === 'PKR' ? 0 : 2,
    maximumFractionDigits: currency === 'PKR' ? 0 : 2,
  });
  return `${symbol}${formatted}`;
}
