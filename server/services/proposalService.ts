import crypto from 'node:crypto';
import {
  calculateFeatureCost,
  calculateProposalTotals,
  computeConsistencyStats,
  round2,
} from '../../shared/pricing.js';
import type {
  AIScopingOutput,
  ConsistencyBatchSummary,
  CreateProposalInput,
  CurrencyCode,
  ProposalDetail,
  PublicProposal,
  ReScopeInput,
  UserProfile,
} from '../../shared/types.js';
import { getRepository } from '../db/index.js';
import { generateScopingOutput } from './geminiService.js';

function createSlug(clientName: string): string {
  const base = clientName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
  const rand = crypto.randomBytes(3).toString('hex');
  return `${base || 'proposal'}-${rand}`;
}

function hydrateCalculatedFeatures(
  aiOutput: AIScopingOutput,
  hourlyRate: number
) {
  return aiOutput.features.map((f, idx) => {
    const { complexityMultiplier, calculatedCost } = calculateFeatureCost(
      f.estimatedHours,
      hourlyRate,
      f.complexity
    );
    return {
      name: f.name,
      description: f.description,
      category: f.category,
      isOptional: f.isOptional,
      isSelected: !f.isOptional, // core features selected by default; optional add-ons start unchecked
      complexity: f.complexity,
      estimatedHours: round2(f.estimatedHours),
      hourlyRate: round2(hourlyRate),
      complexityMultiplier,
      calculatedCost,
      priceReason: f.priceReason,
      sortOrder: idx,
    };
  });
}

export async function createProposalFromIntake(
  ownerId: string,
  user: UserProfile,
  input: CreateProposalInput
): Promise<ProposalDetail> {
  const hourlyRate = input.hourlyRate && input.hourlyRate > 0 ? input.hourlyRate : user.defaultHourlyRate;
  const currency: CurrencyCode = input.currency ?? user.currency;
  const platformFocus = input.platformFocus ?? 'WooCommerce';

  const { output, engine } = await generateScopingOutput({
    clientName: input.clientName,
    businessContext: input.businessContext,
    rawBrief: input.rawBrief,
    targetPages: input.targetPages,
    designPreferences: input.designPreferences,
    integrations: input.integrations,
    platformFocus,
    currency,
    hourlyRate,
  });

  const features = hydrateCalculatedFeatures(output, hourlyRate);
  const totals = calculateProposalTotals(features);

  return getRepository().createProposal({
    ownerId,
    slug: createSlug(input.clientName),
    clientName: input.clientName.trim(),
    businessContext: (input.businessContext || '').trim(),
    rawBrief: input.rawBrief.trim(),
    targetPages: (input.targetPages || '').trim(),
    designPreferences: (input.designPreferences || '').trim(),
    integrations: (input.integrations || '').trim(),
    platformFocus,
    projectTitle: output.projectTitle,
    summary: output.summary,
    completenessScore: Math.round(output.completenessScore),
    hourlyRate: round2(hourlyRate),
    currency,
    wireframeJson: output.wireframe,
    basePrice: totals.basePrice,
    totalPrice: totals.totalPrice,
    totalHours: totals.totalHours,
    internalNotes: (input.internalNotes || '').trim(),
    aiEngineUsed: engine,
    features,
    missingInfoQuestions: output.missingInfoQuestions.map((q, idx) => ({
      question: q.question,
      category: q.category,
      whyItMatters: q.whyItMatters,
      impactOnPrice: q.impactOnPrice,
      answer: null,
      sortOrder: idx,
    })),
    scopeCreepWarnings: output.scopeCreepWarnings.map((w, idx) => ({
      feature: w.feature,
      reasonExcluded: w.reasonExcluded,
      riskLevel: w.riskLevel,
      estimatedExtraCost: w.estimatedExtraCost,
      sortOrder: idx,
    })),
  });
}

export async function reScopeProposalWithAnswers(
  ownerId: string,
  proposalId: string,
  input: ReScopeInput
): Promise<ProposalDetail | null> {
  const repo = getRepository();
  const existing = await repo.getProposalDetail(ownerId, proposalId);
  if (!existing) return null;

  await repo.updateQuestionAnswers(ownerId, proposalId, input.answers);

  const answersMap = new Map(input.answers.map((a) => [a.questionId, a.answer]));
  const answeredQuestions = existing.missingInfoQuestions.map((q) => ({
    question: q.question,
    category: q.category,
    answer: (answersMap.get(q.id) ?? q.answer ?? '').trim(),
  }));

  const hourlyRate = input.hourlyRate && input.hourlyRate > 0 ? input.hourlyRate : existing.hourlyRate;
  const currency = input.currency ?? existing.currency;
  const combinedBrief = input.additionalContext?.trim()
    ? `${existing.rawBrief}\n\nAdditional Notes: ${input.additionalContext.trim()}`
    : existing.rawBrief;

  const { output, engine } = await generateScopingOutput({
    clientName: existing.clientName,
    businessContext: existing.businessContext,
    rawBrief: combinedBrief,
    targetPages: existing.targetPages,
    designPreferences: existing.designPreferences,
    integrations: existing.integrations,
    platformFocus: existing.platformFocus,
    currency,
    hourlyRate,
    answeredQuestions,
  });

  const features = hydrateCalculatedFeatures(output, hourlyRate);
  const totals = calculateProposalTotals(features);

  return repo.replaceProposalScoping(ownerId, proposalId, {
    projectTitle: output.projectTitle,
    summary: output.summary,
    completenessScore: Math.round(output.completenessScore),
    hourlyRate: round2(hourlyRate),
    currency,
    wireframeJson: output.wireframe,
    basePrice: totals.basePrice,
    totalPrice: totals.totalPrice,
    totalHours: totals.totalHours,
    aiEngineUsed: engine,
    features,
    missingInfoQuestions: output.missingInfoQuestions.map((q, idx) => ({
      question: q.question,
      category: q.category,
      whyItMatters: q.whyItMatters,
      impactOnPrice: q.impactOnPrice,
      answer: null,
      sortOrder: idx,
    })),
    scopeCreepWarnings: output.scopeCreepWarnings.map((w, idx) => ({
      feature: w.feature,
      reasonExcluded: w.reasonExcluded,
      riskLevel: w.riskLevel,
      estimatedExtraCost: w.estimatedExtraCost,
      sortOrder: idx,
    })),
  });
}

/**
 * Feature C: Multi-Run Consistency & Price-Variance Tester
 * Executes the exact same brief N times independently and records deterministic totals + variance stats.
 */
export async function runConsistencyTest(
  ownerId: string,
  proposalId: string,
  runsRequested: number
): Promise<ConsistencyBatchSummary> {
  const repo = getRepository();
  const proposal = await repo.getProposalDetail(ownerId, proposalId);
  if (!proposal) {
    throw new Error('Proposal not found or access denied');
  }

  const runsCount = Math.min(5, Math.max(2, Math.round(runsRequested || 3)));
  const batchId = crypto.randomUUID();
  const answeredQuestions = proposal.missingInfoQuestions
    .filter((q) => q.answer && q.answer.trim().length > 0)
    .map((q) => ({ question: q.question, category: q.category, answer: q.answer as string }));

  const rawResults: Array<{
    runNumber: number;
    totalPrice: number;
    totalHours: number;
    featureCount: number;
    completenessScore: number;
    rawJsonSummary: string;
  }> = [];

  for (let i = 1; i <= runsCount; i++) {
    const { output } = await generateScopingOutput({
      clientName: proposal.clientName,
      businessContext: proposal.businessContext,
      rawBrief: proposal.rawBrief,
      targetPages: proposal.targetPages,
      designPreferences: proposal.designPreferences,
      integrations: proposal.integrations,
      platformFocus: proposal.platformFocus,
      currency: proposal.currency,
      hourlyRate: proposal.hourlyRate,
      answeredQuestions,
      consistencyRunSeed: i,
    });

    const calculatedFeatures = hydrateCalculatedFeatures(output, proposal.hourlyRate);
    // Use base scope totals (required items) for apples-to-apples stability comparison
    const totals = calculateProposalTotals(calculatedFeatures);
    const coreCount = calculatedFeatures.filter((f) => !f.isOptional).length;

    rawResults.push({
      runNumber: i,
      totalPrice: totals.basePrice,
      totalHours: totals.totalHours,
      featureCount: coreCount,
      completenessScore: Math.round(output.completenessScore),
      rawJsonSummary: JSON.stringify({
        projectTitle: output.projectTitle,
        coreFeatures: calculatedFeatures
          .filter((f) => !f.isOptional)
          .map((f) => ({ name: f.name, complexity: f.complexity, hours: f.estimatedHours, cost: f.calculatedCost })),
      }),
    });
  }

  const stats = computeConsistencyStats(rawResults.map((r) => r.totalPrice));
  const enrichedRuns = rawResults.map((r) => ({
    ...r,
    deltaFromAvg: round2(r.totalPrice - stats.averagePrice),
  }));

  return repo.saveConsistencyBatch(ownerId, proposalId, batchId, enrichedRuns);
}

/**
 * Strictly sanitizes proposal data for public client route /p/:slug.
 * Never exposes ownerId, internalNotes, rawBrief drafts, or private consistency test logs
 * unless the studio explicitly toggles exposeConsistencyPublicly = true.
 */
export function sanitizeProposalForPublic(
  proposal: ProposalDetail,
  studioName: string
): PublicProposal {
  return {
    id: proposal.id,
    slug: proposal.slug,
    studioName,
    clientName: proposal.clientName,
    businessContext: proposal.businessContext,
    designPreferences: proposal.designPreferences,
    projectTitle: proposal.projectTitle,
    summary: proposal.summary,
    platformFocus: proposal.platformFocus,
    completenessScore: proposal.completenessScore,
    status: proposal.status,
    hourlyRate: proposal.hourlyRate,
    currency: proposal.currency,
    wireframeJson: proposal.wireframeJson,
    basePrice: proposal.basePrice,
    totalPrice: proposal.totalPrice,
    totalHours: proposal.totalHours,
    exclusionsAcknowledged: proposal.exclusionsAcknowledged,
    approvedAt: proposal.approvedAt,
    approvedByName: proposal.approvedByName,
    features: proposal.features,
    scopeCreepWarnings: proposal.scopeCreepWarnings,
    missingInfoQuestions: proposal.missingInfoQuestions.map((q) => ({
      id: q.id,
      question: q.question,
      category: q.category,
      impactOnPrice: q.impactOnPrice,
      answer: q.answer,
    })),
    consistencySummary: proposal.exposeConsistencyPublicly
      ? proposal.consistencyBatches[0] ?? null
      : null,
    updatedAt: proposal.updatedAt,
  };
}
