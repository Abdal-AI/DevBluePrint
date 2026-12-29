export type ComplexityLevel = 'Low' | 'Medium' | 'High' | 'Very High';
export type RiskLevel = 'Low' | 'Medium' | 'High';
export type ImpactLevel = 'Low' | 'Medium' | 'High';
export type ProposalStatus = 'draft' | 'sent' | 'approved';
export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'PKR' | 'CAD' | 'AUD';

export interface UserProfile {
  id: string;
  clerkUserId: string;
  email: string;
  studioName: string;
  defaultHourlyRate: number;
  currency: CurrencyCode;
  createdAt: string;
  updatedAt: string;
}

export interface WireframeSection {
  type:
    | 'hero'
    | 'features'
    | 'product-grid'
    | 'service-grid'
    | 'stats'
    | 'testimonials'
    | 'checkout'
    | 'booking'
    | 'cta'
    | 'faq'
    | 'about'
    | 'contact'
    | 'gallery'
    | 'tracking';
  heading: string;
  subheading?: string;
  ctaText?: string;
  page?: string;
  items?: Array<{
    title: string;
    subtitle?: string;
    price?: string;
    tag?: string;
  }>;
}

export interface WireframeData {
  brandName: string;
  tagline?: string;
  primaryColor?: string;
  navLinks: string[];
  footerLinks?: string[];
  sections: WireframeSection[];
}

export interface ProposalFeature {
  id: string;
  proposalId: string;
  name: string;
  description: string;
  category: string;
  isOptional: boolean;
  isSelected: boolean;
  complexity: ComplexityLevel;
  estimatedHours: number;
  hourlyRate: number;
  complexityMultiplier: number;
  calculatedCost: number;
  priceReason: string;
  sortOrder: number;
}

export interface MissingInfoQuestion {
  id: string;
  proposalId: string;
  question: string;
  category: string;
  whyItMatters: string;
  impactOnPrice: ImpactLevel;
  answer: string | null;
  sortOrder: number;
}

export interface ScopeCreepWarning {
  id: string;
  proposalId: string;
  feature: string;
  reasonExcluded: string;
  riskLevel: RiskLevel;
  estimatedExtraCost: string;
  sortOrder: number;
}

export interface ConsistencyTestRun {
  id: string;
  proposalId: string;
  batchId: string;
  runNumber: number;
  totalPrice: number;
  totalHours: number;
  featureCount: number;
  completenessScore: number;
  deltaFromAvg: number;
  rawJsonSummary: string;
  createdAt: string;
}

export interface ConsistencyBatchSummary {
  batchId: string;
  createdAt: string;
  runsCount: number;
  minPrice: number;
  maxPrice: number;
  averagePrice: number;
  priceSpread: number;
  variancePercent: number;
  standardDeviation: number;
  stabilityPercent: number;
  runs: ConsistencyTestRun[];
}

export interface Proposal {
  id: string;
  ownerId: string;
  slug: string;
  clientName: string;
  businessContext: string;
  rawBrief: string;
  targetPages: string;
  designPreferences: string;
  integrations: string;
  platformFocus: 'WordPress' | 'WooCommerce' | 'Custom Web';
  projectTitle: string;
  summary: string;
  completenessScore: number;
  status: ProposalStatus;
  hourlyRate: number;
  currency: CurrencyCode;
  wireframeJson: WireframeData;
  basePrice: number;
  totalPrice: number;
  totalHours: number;
  internalNotes: string;
  exposeConsistencyPublicly: boolean;
  exclusionsAcknowledged: boolean;
  approvedAt: string | null;
  approvedByName: string | null;
  aiEngineUsed: 'gemini' | 'demo-fallback';
  revisionCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProposalDetail extends Proposal {
  features: ProposalFeature[];
  missingInfoQuestions: MissingInfoQuestion[];
  scopeCreepWarnings: ScopeCreepWarning[];
  consistencyBatches: ConsistencyBatchSummary[];
}

export interface PublicProposal {
  id: string;
  slug: string;
  studioName: string;
  clientName: string;
  businessContext: string;
  designPreferences: string;
  projectTitle: string;
  summary: string;
  platformFocus: 'WordPress' | 'WooCommerce' | 'Custom Web';
  completenessScore: number;
  status: ProposalStatus;
  hourlyRate: number;
  currency: CurrencyCode;
  wireframeJson: WireframeData;
  basePrice: number;
  totalPrice: number;
  totalHours: number;
  exclusionsAcknowledged: boolean;
  approvedAt: string | null;
  approvedByName: string | null;
  features: ProposalFeature[];
  scopeCreepWarnings: ScopeCreepWarning[];
  missingInfoQuestions: Array<Pick<MissingInfoQuestion, 'id' | 'question' | 'category' | 'impactOnPrice' | 'answer'>>;
  consistencySummary?: ConsistencyBatchSummary | null;
  updatedAt: string;
}

export interface CreateProposalInput {
  clientName: string;
  businessContext: string;
  rawBrief: string;
  targetPages?: string;
  designPreferences?: string;
  integrations?: string;
  platformFocus?: 'WordPress' | 'WooCommerce' | 'Custom Web';
  hourlyRate?: number;
  currency?: CurrencyCode;
  internalNotes?: string;
}

export interface ReScopeInput {
  answers: Array<{ questionId: string; answer: string }>;
  additionalContext?: string;
  hourlyRate?: number;
  currency?: CurrencyCode;
}

export interface SystemHealth {
  ok: boolean;
  version: string;
  modes: {
    database: 'postgres' | 'dev-store';
    auth: 'clerk' | 'demo-auth';
    ai: 'gemini' | 'demo-fallback';
  };
  geminiModel: string;
  demoModeAllowed: boolean;
}

export interface AIScopingOutput {
  completenessScore: number;
  projectTitle: string;
  summary: string;
  missingInfoQuestions: Array<{
    question: string;
    category: string;
    whyItMatters: string;
    impactOnPrice: ImpactLevel;
  }>;
  features: Array<{
    name: string;
    description: string;
    category: string;
    isOptional: boolean;
    complexity: ComplexityLevel;
    estimatedHours: number;
    priceReason: string;
  }>;
  scopeCreepWarnings: Array<{
    feature: string;
    reasonExcluded: string;
    riskLevel: RiskLevel;
    estimatedExtraCost: string;
  }>;
  wireframe: WireframeData;
}
