import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { calculateProposalTotals } from '../../shared/pricing.js';
import type {
  ConsistencyBatchSummary,
  ConsistencyTestRun,
  MissingInfoQuestion,
  Proposal,
  ProposalDetail,
  ProposalFeature,
  ScopeCreepWarning,
  UserProfile,
} from '../../shared/types.js';
import { buildConsistencyBatches } from './helpers.js';
import type {
  DevBlueprintRepository,
  ReplaceScopingData,
  SaveNewProposalData,
  UpdateProposalMetaData,
} from './types.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.resolve(__dirname, '..', 'data', 'dev-store.json');

interface StoreData {
  users: UserProfile[];
  proposals: Proposal[];
  features: ProposalFeature[];
  questions: MissingInfoQuestion[];
  warnings: ScopeCreepWarning[];
  consistencyRuns: ConsistencyTestRun[];
}

const EMPTY_STORE: StoreData = {
  users: [],
  proposals: [],
  features: [],
  questions: [],
  warnings: [],
  consistencyRuns: [],
};

export class DevFileRepository implements DevBlueprintRepository {
  private data: StoreData = structuredClone(EMPTY_STORE);
  private writeQueue: Promise<void> = Promise.resolve();

  async init(): Promise<void> {
    await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
    try {
      const raw = await fs.readFile(DATA_FILE, 'utf8');
      const parsed = JSON.parse(raw) as Partial<StoreData>;
      this.data = {
        users: parsed.users ?? [],
        proposals: parsed.proposals ?? [],
        features: parsed.features ?? [],
        questions: parsed.questions ?? [],
        warnings: parsed.warnings ?? [],
        consistencyRuns: parsed.consistencyRuns ?? [],
      };
    } catch {
      this.data = structuredClone(EMPTY_STORE);
      await this.persist();
    }
  }

  private persist(): Promise<void> {
    this.writeQueue = this.writeQueue.then(async () => {
      await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
      const tmp = `${DATA_FILE}.tmp`;
      await fs.writeFile(tmp, JSON.stringify(this.data, null, 2), 'utf8');
      await fs.rename(tmp, DATA_FILE);
    });
    return this.writeQueue;
  }

  async getOrCreateUser(
    clerkUserId: string,
    defaults?: Partial<Pick<UserProfile, 'email' | 'studioName' | 'defaultHourlyRate' | 'currency'>>
  ): Promise<UserProfile> {
    const existing = this.data.users.find((u) => u.clerkUserId === clerkUserId);
    if (existing) return { ...existing };
    const now = new Date().toISOString();
    const user: UserProfile = {
      id: crypto.randomUUID(),
      clerkUserId,
      email: defaults?.email ?? '',
      studioName: defaults?.studioName ?? 'My Web Studio',
      defaultHourlyRate: defaults?.defaultHourlyRate ?? 65,
      currency: defaults?.currency ?? 'USD',
      createdAt: now,
      updatedAt: now,
    };
    this.data.users.push(user);
    await this.persist();
    return { ...user };
  }

  async getUserByClerkId(clerkUserId: string): Promise<UserProfile | null> {
    const user = this.data.users.find((u) => u.clerkUserId === clerkUserId);
    return user ? { ...user } : null;
  }

  async updateUserProfile(
    clerkUserId: string,
    data: Partial<Pick<UserProfile, 'studioName' | 'defaultHourlyRate' | 'currency' | 'email'>>
  ): Promise<UserProfile> {
    const user = await this.getOrCreateUser(clerkUserId);
    const idx = this.data.users.findIndex((u) => u.clerkUserId === clerkUserId);
    const updated: UserProfile = {
      ...user,
      studioName: data.studioName ?? user.studioName,
      defaultHourlyRate: data.defaultHourlyRate ?? user.defaultHourlyRate,
      currency: data.currency ?? user.currency,
      email: data.email ?? user.email,
      updatedAt: new Date().toISOString(),
    };
    this.data.users[idx] = updated;
    await this.persist();
    return { ...updated };
  }

  async listProposals(ownerId: string): Promise<Proposal[]> {
    return this.data.proposals
      .filter((p) => p.ownerId === ownerId)
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
      .map((p) => ({ ...p }));
  }

  private hydrate(proposal: Proposal): ProposalDetail {
    const features = this.data.features
      .filter((f) => f.proposalId === proposal.id)
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((f) => ({ ...f }));
    const missingInfoQuestions = this.data.questions
      .filter((q) => q.proposalId === proposal.id)
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((q) => ({ ...q }));
    const scopeCreepWarnings = this.data.warnings
      .filter((w) => w.proposalId === proposal.id)
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((w) => ({ ...w }));
    const runs = this.data.consistencyRuns
      .filter((r) => r.proposalId === proposal.id)
      .map((r) => ({ ...r }));

    return {
      ...proposal,
      features,
      missingInfoQuestions,
      scopeCreepWarnings,
      consistencyBatches: buildConsistencyBatches(runs),
    };
  }

  async getProposalDetail(ownerId: string, proposalId: string): Promise<ProposalDetail | null> {
    const p = this.data.proposals.find((x) => x.id === proposalId && x.ownerId === ownerId);
    return p ? this.hydrate(p) : null;
  }

  async createProposal(data: SaveNewProposalData): Promise<ProposalDetail> {
    const now = new Date().toISOString();
    const id = crypto.randomUUID();
    const proposal: Proposal = {
      id,
      ownerId: data.ownerId,
      slug: data.slug,
      clientName: data.clientName,
      businessContext: data.businessContext,
      rawBrief: data.rawBrief,
      targetPages: data.targetPages,
      designPreferences: data.designPreferences,
      integrations: data.integrations,
      platformFocus: data.platformFocus,
      projectTitle: data.projectTitle,
      summary: data.summary,
      completenessScore: data.completenessScore,
      status: 'draft',
      hourlyRate: data.hourlyRate,
      currency: data.currency,
      wireframeJson: data.wireframeJson,
      basePrice: data.basePrice,
      totalPrice: data.totalPrice,
      totalHours: data.totalHours,
      internalNotes: data.internalNotes,
      exposeConsistencyPublicly: false,
      exclusionsAcknowledged: false,
      approvedAt: null,
      approvedByName: null,
      aiEngineUsed: data.aiEngineUsed,
      revisionCount: 1,
      createdAt: now,
      updatedAt: now,
    };
    this.data.proposals.push(proposal);

    for (const f of data.features) {
      this.data.features.push({ id: crypto.randomUUID(), proposalId: id, ...f });
    }
    for (const q of data.missingInfoQuestions) {
      this.data.questions.push({ id: crypto.randomUUID(), proposalId: id, ...q });
    }
    for (const w of data.scopeCreepWarnings) {
      this.data.warnings.push({ id: crypto.randomUUID(), proposalId: id, ...w });
    }

    await this.persist();
    return this.hydrate(proposal);
  }

  async replaceProposalScoping(
    ownerId: string,
    proposalId: string,
    data: ReplaceScopingData
  ): Promise<ProposalDetail | null> {
    const idx = this.data.proposals.findIndex((p) => p.id === proposalId && p.ownerId === ownerId);
    if (idx === -1) return null;

    const current = this.data.proposals[idx];
    const updated: Proposal = {
      ...current,
      projectTitle: data.projectTitle,
      summary: data.summary,
      completenessScore: data.completenessScore,
      hourlyRate: data.hourlyRate,
      currency: data.currency,
      wireframeJson: data.wireframeJson,
      basePrice: data.basePrice,
      totalPrice: data.totalPrice,
      totalHours: data.totalHours,
      aiEngineUsed: data.aiEngineUsed,
      revisionCount: current.revisionCount + 1,
      updatedAt: new Date().toISOString(),
    };
    this.data.proposals[idx] = updated;

    this.data.features = this.data.features.filter((f) => f.proposalId !== proposalId);
    this.data.questions = this.data.questions.filter((q) => q.proposalId !== proposalId);
    this.data.warnings = this.data.warnings.filter((w) => w.proposalId !== proposalId);

    for (const f of data.features) {
      this.data.features.push({ id: crypto.randomUUID(), proposalId, ...f });
    }
    for (const q of data.missingInfoQuestions) {
      this.data.questions.push({ id: crypto.randomUUID(), proposalId, ...q });
    }
    for (const w of data.scopeCreepWarnings) {
      this.data.warnings.push({ id: crypto.randomUUID(), proposalId, ...w });
    }

    await this.persist();
    return this.hydrate(updated);
  }

  async updateProposalMeta(
    ownerId: string,
    proposalId: string,
    data: UpdateProposalMetaData
  ): Promise<ProposalDetail | null> {
    const idx = this.data.proposals.findIndex((p) => p.id === proposalId && p.ownerId === ownerId);
    if (idx === -1) return null;
    const current = this.data.proposals[idx];
    const updated: Proposal = {
      ...current,
      internalNotes: data.internalNotes ?? current.internalNotes,
      status: data.status ?? current.status,
      exposeConsistencyPublicly: data.exposeConsistencyPublicly ?? current.exposeConsistencyPublicly,
      clientName: data.clientName ?? current.clientName,
      projectTitle: data.projectTitle ?? current.projectTitle,
      updatedAt: new Date().toISOString(),
    };
    this.data.proposals[idx] = updated;
    await this.persist();
    return this.hydrate(updated);
  }

  async updateQuestionAnswers(
    ownerId: string,
    proposalId: string,
    answers: Array<{ questionId: string; answer: string }>
  ): Promise<void> {
    const p = this.data.proposals.find((x) => x.id === proposalId && x.ownerId === ownerId);
    if (!p) return;
    for (const item of answers) {
      const q = this.data.questions.find((x) => x.id === item.questionId && x.proposalId === proposalId);
      if (q) q.answer = item.answer;
    }
    await this.persist();
  }

  private recalcTotals(proposalId: string): void {
    const p = this.data.proposals.find((x) => x.id === proposalId);
    if (!p) return;
    const features = this.data.features.filter((f) => f.proposalId === proposalId);
    const totals = calculateProposalTotals(features);
    p.basePrice = totals.basePrice;
    p.totalPrice = totals.totalPrice;
    p.totalHours = totals.totalHours;
    p.updatedAt = new Date().toISOString();
  }

  async toggleFeatureSelectionOwner(
    ownerId: string,
    proposalId: string,
    featureId: string,
    isSelected: boolean
  ): Promise<ProposalDetail | null> {
    const p = this.data.proposals.find((x) => x.id === proposalId && x.ownerId === ownerId);
    if (!p) return null;
    const f = this.data.features.find(
      (x) => x.id === featureId && x.proposalId === proposalId && x.isOptional
    );
    if (f) f.isSelected = isSelected;
    this.recalcTotals(proposalId);
    await this.persist();
    return this.hydrate(p);
  }

  async deleteProposal(ownerId: string, proposalId: string): Promise<boolean> {
    const idx = this.data.proposals.findIndex((p) => p.id === proposalId && p.ownerId === ownerId);
    if (idx === -1) return false;
    this.data.proposals.splice(idx, 1);
    this.data.features = this.data.features.filter((f) => f.proposalId !== proposalId);
    this.data.questions = this.data.questions.filter((q) => q.proposalId !== proposalId);
    this.data.warnings = this.data.warnings.filter((w) => w.proposalId !== proposalId);
    this.data.consistencyRuns = this.data.consistencyRuns.filter((r) => r.proposalId !== proposalId);
    await this.persist();
    return true;
  }

  async saveConsistencyBatch(
    ownerId: string,
    proposalId: string,
    batchId: string,
    runs: Array<Omit<ConsistencyTestRun, 'id' | 'proposalId' | 'batchId' | 'createdAt'>>
  ): Promise<ConsistencyBatchSummary> {
    const p = this.data.proposals.find((x) => x.id === proposalId && x.ownerId === ownerId);
    if (!p) {
      throw new Error('Proposal not found or access denied');
    }
    const now = new Date().toISOString();
    const inserted: ConsistencyTestRun[] = runs.map((r) => {
      const record: ConsistencyTestRun = {
        id: crypto.randomUUID(),
        proposalId,
        batchId,
        createdAt: now,
        ...r,
      };
      this.data.consistencyRuns.push(record);
      return record;
    });
    await this.persist();
    return buildConsistencyBatches(inserted)[0];
  }

  async getPublicProposalBySlug(slug: string): Promise<{ proposal: ProposalDetail; studioName: string } | null> {
    const p = this.data.proposals.find((x) => x.slug === slug);
    if (!p) return null;
    const user = await this.getUserByClerkId(p.ownerId);
    return {
      proposal: this.hydrate(p),
      studioName: user?.studioName ?? 'DevBlueprint Studio',
    };
  }

  async toggleFeatureSelectionPublic(
    slug: string,
    featureId: string,
    isSelected: boolean
  ): Promise<{ proposal: ProposalDetail; studioName: string } | null> {
    const p = this.data.proposals.find((x) => x.slug === slug);
    if (!p) return null;
    if (p.status === 'approved') {
      throw new Error('Proposal is already approved and locked.');
    }
    const f = this.data.features.find(
      (x) => x.id === featureId && x.proposalId === p.id && x.isOptional
    );
    if (f) f.isSelected = isSelected;
    this.recalcTotals(p.id);
    await this.persist();
    return this.getPublicProposalBySlug(slug);
  }

  async approveProposalPublic(
    slug: string,
    approvedByName: string,
    exclusionsAcknowledged: boolean
  ): Promise<{ proposal: ProposalDetail; studioName: string } | null> {
    if (!exclusionsAcknowledged) {
      throw new Error('You must acknowledge the excluded scope-creep items before approving.');
    }
    const p = this.data.proposals.find((x) => x.slug === slug);
    if (!p) return null;
    if (p.status !== 'approved') {
      p.status = 'approved';
      p.exclusionsAcknowledged = true;
      p.approvedAt = new Date().toISOString();
      p.approvedByName = approvedByName;
      p.updatedAt = p.approvedAt;
      await this.persist();
    }
    return this.getPublicProposalBySlug(slug);
  }
}
