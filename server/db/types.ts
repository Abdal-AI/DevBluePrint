import type {
  ConsistencyBatchSummary,
  ConsistencyTestRun,
  CurrencyCode,
  MissingInfoQuestion,
  Proposal,
  ProposalDetail,
  ProposalFeature,
  ProposalStatus,
  ScopeCreepWarning,
  UserProfile,
  WireframeData,
} from '../../shared/types.js';

export interface SaveNewProposalData {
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
  hourlyRate: number;
  currency: CurrencyCode;
  wireframeJson: WireframeData;
  basePrice: number;
  totalPrice: number;
  totalHours: number;
  internalNotes: string;
  aiEngineUsed: 'gemini' | 'demo-fallback';
  features: Array<Omit<ProposalFeature, 'id' | 'proposalId'>>;
  missingInfoQuestions: Array<Omit<MissingInfoQuestion, 'id' | 'proposalId'>>;
  scopeCreepWarnings: Array<Omit<ScopeCreepWarning, 'id' | 'proposalId'>>;
}

export interface ReplaceScopingData {
  projectTitle: string;
  summary: string;
  completenessScore: number;
  hourlyRate: number;
  currency: CurrencyCode;
  wireframeJson: WireframeData;
  basePrice: number;
  totalPrice: number;
  totalHours: number;
  aiEngineUsed: 'gemini' | 'demo-fallback';
  features: Array<Omit<ProposalFeature, 'id' | 'proposalId'>>;
  missingInfoQuestions: Array<Omit<MissingInfoQuestion, 'id' | 'proposalId'>>;
  scopeCreepWarnings: Array<Omit<ScopeCreepWarning, 'id' | 'proposalId'>>;
}

export interface UpdateProposalMetaData {
  internalNotes?: string;
  status?: ProposalStatus;
  exposeConsistencyPublicly?: boolean;
  clientName?: string;
  projectTitle?: string;
}

export interface DevBlueprintRepository {
  init(): Promise<void>;

  // Users (multi-tenant studio profiles)
  getOrCreateUser(clerkUserId: string, defaults?: Partial<Pick<UserProfile, 'email' | 'studioName' | 'defaultHourlyRate' | 'currency'>>): Promise<UserProfile>;
  updateUserProfile(clerkUserId: string, data: Partial<Pick<UserProfile, 'studioName' | 'defaultHourlyRate' | 'currency' | 'email'>>): Promise<UserProfile>;
  getUserByClerkId(clerkUserId: string): Promise<UserProfile | null>;

  // Proposals (owner-scoped)
  listProposals(ownerId: string): Promise<Proposal[]>;
  getProposalDetail(ownerId: string, proposalId: string): Promise<ProposalDetail | null>;
  createProposal(data: SaveNewProposalData): Promise<ProposalDetail>;
  replaceProposalScoping(ownerId: string, proposalId: string, data: ReplaceScopingData): Promise<ProposalDetail | null>;
  updateProposalMeta(ownerId: string, proposalId: string, data: UpdateProposalMetaData): Promise<ProposalDetail | null>;
  updateQuestionAnswers(ownerId: string, proposalId: string, answers: Array<{ questionId: string; answer: string }>): Promise<void>;
  toggleFeatureSelectionOwner(ownerId: string, proposalId: string, featureId: string, isSelected: boolean): Promise<ProposalDetail | null>;
  deleteProposal(ownerId: string, proposalId: string): Promise<boolean>;

  // Consistency tester (owner-scoped)
  saveConsistencyBatch(
    ownerId: string,
    proposalId: string,
    batchId: string,
    runs: Array<Omit<ConsistencyTestRun, 'id' | 'proposalId' | 'batchId' | 'createdAt'>>
  ): Promise<ConsistencyBatchSummary>;

  // Public portal (sanitized slug-based access)
  getPublicProposalBySlug(slug: string): Promise<{
    proposal: ProposalDetail;
    studioName: string;
  } | null>;
  toggleFeatureSelectionPublic(slug: string, featureId: string, isSelected: boolean): Promise<{
    proposal: ProposalDetail;
    studioName: string;
  } | null>;
  approveProposalPublic(slug: string, approvedByName: string, exclusionsAcknowledged: boolean): Promise<{
    proposal: ProposalDetail;
    studioName: string;
  } | null>;
}
