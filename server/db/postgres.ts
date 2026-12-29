import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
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
import { config } from '../config.js';
import { buildConsistencyBatches } from './helpers.js';
import type {
  DevBlueprintRepository,
  ReplaceScopingData,
  SaveNewProposalData,
  UpdateProposalMetaData,
} from './types.js';

const { Pool } = pg;
const __dirname = path.dirname(fileURLToPath(import.meta.url));

function mapUser(row: Record<string, unknown>): UserProfile {
  return {
    id: String(row.id),
    clerkUserId: String(row.clerk_user_id),
    email: String(row.email ?? ''),
    studioName: String(row.studio_name ?? 'My Web Studio'),
    defaultHourlyRate: Number(row.default_hourly_rate ?? 65),
    currency: (row.currency as UserProfile['currency']) ?? 'USD',
    createdAt: new Date(row.created_at as string).toISOString(),
    updatedAt: new Date(row.updated_at as string).toISOString(),
  };
}

function mapProposal(row: Record<string, unknown>): Proposal {
  return {
    id: String(row.id),
    ownerId: String(row.owner_id),
    slug: String(row.slug),
    clientName: String(row.client_name),
    businessContext: String(row.business_context ?? ''),
    rawBrief: String(row.raw_brief),
    targetPages: String(row.target_pages ?? ''),
    designPreferences: String(row.design_preferences ?? ''),
    integrations: String(row.integrations ?? ''),
    platformFocus: (row.platform_focus as Proposal['platformFocus']) ?? 'WooCommerce',
    projectTitle: String(row.project_title),
    summary: String(row.summary ?? ''),
    completenessScore: Number(row.completeness_score ?? 0),
    status: (row.status as Proposal['status']) ?? 'draft',
    hourlyRate: Number(row.hourly_rate ?? 65),
    currency: (row.currency as Proposal['currency']) ?? 'USD',
    wireframeJson: (row.wireframe_json as Proposal['wireframeJson']) ?? {
      brandName: 'Brand',
      navLinks: ['Home'],
      sections: [],
    },
    basePrice: Number(row.base_price ?? 0),
    totalPrice: Number(row.total_price ?? 0),
    totalHours: Number(row.total_hours ?? 0),
    internalNotes: String(row.internal_notes ?? ''),
    exposeConsistencyPublicly: Boolean(row.expose_consistency_publicly),
    exclusionsAcknowledged: Boolean(row.exclusions_acknowledged),
    approvedAt: row.approved_at ? new Date(row.approved_at as string).toISOString() : null,
    approvedByName: row.approved_by_name ? String(row.approved_by_name) : null,
    aiEngineUsed: (row.ai_engine_used as Proposal['aiEngineUsed']) ?? 'gemini',
    revisionCount: Number(row.revision_count ?? 1),
    createdAt: new Date(row.created_at as string).toISOString(),
    updatedAt: new Date(row.updated_at as string).toISOString(),
  };
}

function mapFeature(row: Record<string, unknown>): ProposalFeature {
  return {
    id: String(row.id),
    proposalId: String(row.proposal_id),
    name: String(row.name),
    description: String(row.description ?? ''),
    category: String(row.category ?? 'Core Setup'),
    isOptional: Boolean(row.is_optional),
    isSelected: Boolean(row.is_selected),
    complexity: row.complexity as ProposalFeature['complexity'],
    estimatedHours: Number(row.estimated_hours),
    hourlyRate: Number(row.hourly_rate),
    complexityMultiplier: Number(row.complexity_multiplier),
    calculatedCost: Number(row.calculated_cost),
    priceReason: String(row.price_reason ?? ''),
    sortOrder: Number(row.sort_order ?? 0),
  };
}

function mapQuestion(row: Record<string, unknown>): MissingInfoQuestion {
  return {
    id: String(row.id),
    proposalId: String(row.proposal_id),
    question: String(row.question),
    category: String(row.category ?? 'Technical'),
    whyItMatters: String(row.why_it_matters ?? ''),
    impactOnPrice: row.impact_on_price as MissingInfoQuestion['impactOnPrice'],
    answer: row.answer != null ? String(row.answer) : null,
    sortOrder: Number(row.sort_order ?? 0),
  };
}

function mapWarning(row: Record<string, unknown>): ScopeCreepWarning {
  return {
    id: String(row.id),
    proposalId: String(row.proposal_id),
    feature: String(row.feature),
    reasonExcluded: String(row.reason_excluded),
    riskLevel: row.risk_level as ScopeCreepWarning['riskLevel'],
    estimatedExtraCost: String(row.estimated_extra_cost),
    sortOrder: Number(row.sort_order ?? 0),
  };
}

function mapConsistencyRun(row: Record<string, unknown>): ConsistencyTestRun {
  return {
    id: String(row.id),
    proposalId: String(row.proposal_id),
    batchId: String(row.batch_id),
    runNumber: Number(row.run_number),
    totalPrice: Number(row.total_price),
    totalHours: Number(row.total_hours),
    featureCount: Number(row.feature_count),
    completenessScore: Number(row.completeness_score ?? 0),
    deltaFromAvg: Number(row.delta_from_avg ?? 0),
    rawJsonSummary: String(row.raw_json_summary ?? ''),
    createdAt: new Date(row.created_at as string).toISOString(),
  };
}

export class PostgresRepository implements DevBlueprintRepository {
  private pool: pg.Pool;

  constructor() {
    this.pool = new Pool({
      connectionString: config.databaseUrl,
      max: 15,
    });
  }

  async init(): Promise<void> {
    await this.pool.query('SELECT 1');
    const migrationPath = path.join(__dirname, 'migrations', '001_init.sql');
    const sql = await fs.readFile(migrationPath, 'utf8');
    await this.pool.query(sql);
  }

  async getOrCreateUser(
    clerkUserId: string,
    defaults?: Partial<Pick<UserProfile, 'email' | 'studioName' | 'defaultHourlyRate' | 'currency'>>
  ): Promise<UserProfile> {
    const existing = await this.pool.query('SELECT * FROM users WHERE clerk_user_id = $1', [clerkUserId]);
    if (existing.rows[0]) {
      return mapUser(existing.rows[0]);
    }
    const inserted = await this.pool.query(
      `INSERT INTO users (clerk_user_id, email, studio_name, default_hourly_rate, currency)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (clerk_user_id) DO UPDATE SET updated_at = NOW()
       RETURNING *`,
      [
        clerkUserId,
        defaults?.email ?? '',
        defaults?.studioName ?? 'My Web Studio',
        defaults?.defaultHourlyRate ?? 65,
        defaults?.currency ?? 'USD',
      ]
    );
    return mapUser(inserted.rows[0]);
  }

  async getUserByClerkId(clerkUserId: string): Promise<UserProfile | null> {
    const res = await this.pool.query('SELECT * FROM users WHERE clerk_user_id = $1', [clerkUserId]);
    return res.rows[0] ? mapUser(res.rows[0]) : null;
  }

  async updateUserProfile(
    clerkUserId: string,
    data: Partial<Pick<UserProfile, 'studioName' | 'defaultHourlyRate' | 'currency' | 'email'>>
  ): Promise<UserProfile> {
    const current = await this.getOrCreateUser(clerkUserId);
    const res = await this.pool.query(
      `UPDATE users
       SET studio_name = $2,
           default_hourly_rate = $3,
           currency = $4,
           email = $5,
           updated_at = NOW()
       WHERE clerk_user_id = $1
       RETURNING *`,
      [
        clerkUserId,
        data.studioName ?? current.studioName,
        data.defaultHourlyRate ?? current.defaultHourlyRate,
        data.currency ?? current.currency,
        data.email ?? current.email,
      ]
    );
    return mapUser(res.rows[0]);
  }

  async listProposals(ownerId: string): Promise<Proposal[]> {
    const res = await this.pool.query(
      'SELECT * FROM proposals WHERE owner_id = $1 ORDER BY updated_at DESC',
      [ownerId]
    );
    return res.rows.map(mapProposal);
  }

  private async hydrateProposal(proposalRow: Record<string, unknown>): Promise<ProposalDetail> {
    const proposal = mapProposal(proposalRow);
    const [featuresRes, questionsRes, warningsRes, runsRes] = await Promise.all([
      this.pool.query(
        'SELECT * FROM proposal_features WHERE proposal_id = $1 ORDER BY sort_order ASC, id ASC',
        [proposal.id]
      ),
      this.pool.query(
        'SELECT * FROM missing_info_questions WHERE proposal_id = $1 ORDER BY sort_order ASC, id ASC',
        [proposal.id]
      ),
      this.pool.query(
        'SELECT * FROM scope_creep_warnings WHERE proposal_id = $1 ORDER BY sort_order ASC, id ASC',
        [proposal.id]
      ),
      this.pool.query(
        'SELECT * FROM consistency_test_runs WHERE proposal_id = $1 ORDER BY created_at DESC, run_number ASC',
        [proposal.id]
      ),
    ]);

    return {
      ...proposal,
      features: featuresRes.rows.map(mapFeature),
      missingInfoQuestions: questionsRes.rows.map(mapQuestion),
      scopeCreepWarnings: warningsRes.rows.map(mapWarning),
      consistencyBatches: buildConsistencyBatches(runsRes.rows.map(mapConsistencyRun)),
    };
  }

  async getProposalDetail(ownerId: string, proposalId: string): Promise<ProposalDetail | null> {
    const res = await this.pool.query(
      'SELECT * FROM proposals WHERE id = $1 AND owner_id = $2',
      [proposalId, ownerId]
    );
    if (!res.rows[0]) return null;
    return this.hydrateProposal(res.rows[0]);
  }

  async createProposal(data: SaveNewProposalData): Promise<ProposalDetail> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      const propRes = await client.query(
        `INSERT INTO proposals (
          owner_id, slug, client_name, business_context, raw_brief,
          target_pages, design_preferences, integrations, platform_focus,
          project_title, summary, completeness_score, status, hourly_rate,
          currency, wireframe_json, base_price, total_price, total_hours,
          internal_notes, ai_engine_used
        ) VALUES (
          $1, $2, $3, $4, $5,
          $6, $7, $8, $9,
          $10, $11, $12, 'draft', $13,
          $14, $15::jsonb, $16, $17, $18,
          $19, $20
        ) RETURNING *`,
        [
          data.ownerId,
          data.slug,
          data.clientName,
          data.businessContext,
          data.rawBrief,
          data.targetPages,
          data.designPreferences,
          data.integrations,
          data.platformFocus,
          data.projectTitle,
          data.summary,
          data.completenessScore,
          data.hourlyRate,
          data.currency,
          JSON.stringify(data.wireframeJson),
          data.basePrice,
          data.totalPrice,
          data.totalHours,
          data.internalNotes,
          data.aiEngineUsed,
        ]
      );
      const proposalId = String(propRes.rows[0].id);

      for (const f of data.features) {
        await client.query(
          `INSERT INTO proposal_features (
            proposal_id, name, description, category, is_optional, is_selected,
            complexity, estimated_hours, hourly_rate, complexity_multiplier,
            calculated_cost, price_reason, sort_order
          ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`,
          [
            proposalId,
            f.name,
            f.description,
            f.category,
            f.isOptional,
            f.isSelected,
            f.complexity,
            f.estimatedHours,
            f.hourlyRate,
            f.complexityMultiplier,
            f.calculatedCost,
            f.priceReason,
            f.sortOrder,
          ]
        );
      }

      for (const q of data.missingInfoQuestions) {
        await client.query(
          `INSERT INTO missing_info_questions (
            proposal_id, question, category, why_it_matters, impact_on_price, answer, sort_order
          ) VALUES ($1,$2,$3,$4,$5,$6,$7)`,
          [proposalId, q.question, q.category, q.whyItMatters, q.impactOnPrice, q.answer, q.sortOrder]
        );
      }

      for (const w of data.scopeCreepWarnings) {
        await client.query(
          `INSERT INTO scope_creep_warnings (
            proposal_id, feature, reason_excluded, risk_level, estimated_extra_cost, sort_order
          ) VALUES ($1,$2,$3,$4,$5,$6)`,
          [proposalId, w.feature, w.reasonExcluded, w.riskLevel, w.estimatedExtraCost, w.sortOrder]
        );
      }

      await client.query('COMMIT');
      return this.hydrateProposal(propRes.rows[0]);
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  async replaceProposalScoping(
    ownerId: string,
    proposalId: string,
    data: ReplaceScopingData
  ): Promise<ProposalDetail | null> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      const updated = await client.query(
        `UPDATE proposals
         SET project_title = $3,
             summary = $4,
             completeness_score = $5,
             hourly_rate = $6,
             currency = $7,
             wireframe_json = $8::jsonb,
             base_price = $9,
             total_price = $10,
             total_hours = $11,
             ai_engine_used = $12,
             revision_count = revision_count + 1,
             updated_at = NOW()
         WHERE id = $1 AND owner_id = $2
         RETURNING *`,
        [
          proposalId,
          ownerId,
          data.projectTitle,
          data.summary,
          data.completenessScore,
          data.hourlyRate,
          data.currency,
          JSON.stringify(data.wireframeJson),
          data.basePrice,
          data.totalPrice,
          data.totalHours,
          data.aiEngineUsed,
        ]
      );
      if (!updated.rows[0]) {
        await client.query('ROLLBACK');
        return null;
      }

      await client.query('DELETE FROM proposal_features WHERE proposal_id = $1', [proposalId]);
      await client.query('DELETE FROM missing_info_questions WHERE proposal_id = $1', [proposalId]);
      await client.query('DELETE FROM scope_creep_warnings WHERE proposal_id = $1', [proposalId]);

      for (const f of data.features) {
        await client.query(
          `INSERT INTO proposal_features (
            proposal_id, name, description, category, is_optional, is_selected,
            complexity, estimated_hours, hourly_rate, complexity_multiplier,
            calculated_cost, price_reason, sort_order
          ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`,
          [
            proposalId,
            f.name,
            f.description,
            f.category,
            f.isOptional,
            f.isSelected,
            f.complexity,
            f.estimatedHours,
            f.hourlyRate,
            f.complexityMultiplier,
            f.calculatedCost,
            f.priceReason,
            f.sortOrder,
          ]
        );
      }

      for (const q of data.missingInfoQuestions) {
        await client.query(
          `INSERT INTO missing_info_questions (
            proposal_id, question, category, why_it_matters, impact_on_price, answer, sort_order
          ) VALUES ($1,$2,$3,$4,$5,$6,$7)`,
          [proposalId, q.question, q.category, q.whyItMatters, q.impactOnPrice, q.answer, q.sortOrder]
        );
      }

      for (const w of data.scopeCreepWarnings) {
        await client.query(
          `INSERT INTO scope_creep_warnings (
            proposal_id, feature, reason_excluded, risk_level, estimated_extra_cost, sort_order
          ) VALUES ($1,$2,$3,$4,$5,$6)`,
          [proposalId, w.feature, w.reasonExcluded, w.riskLevel, w.estimatedExtraCost, w.sortOrder]
        );
      }

      await client.query('COMMIT');
      return this.hydrateProposal(updated.rows[0]);
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  async updateProposalMeta(
    ownerId: string,
    proposalId: string,
    data: UpdateProposalMetaData
  ): Promise<ProposalDetail | null> {
    const existing = await this.pool.query(
      'SELECT * FROM proposals WHERE id = $1 AND owner_id = $2',
      [proposalId, ownerId]
    );
    if (!existing.rows[0]) return null;
    const row = existing.rows[0];

    const updated = await this.pool.query(
      `UPDATE proposals
       SET internal_notes = $3,
           status = $4,
           expose_consistency_publicly = $5,
           client_name = $6,
           project_title = $7,
           updated_at = NOW()
       WHERE id = $1 AND owner_id = $2
       RETURNING *`,
      [
        proposalId,
        ownerId,
        data.internalNotes ?? row.internal_notes,
        data.status ?? row.status,
        data.exposeConsistencyPublicly ?? row.expose_consistency_publicly,
        data.clientName ?? row.client_name,
        data.projectTitle ?? row.project_title,
      ]
    );
    return this.hydrateProposal(updated.rows[0]);
  }

  async updateQuestionAnswers(
    ownerId: string,
    proposalId: string,
    answers: Array<{ questionId: string; answer: string }>
  ): Promise<void> {
    const ownerCheck = await this.pool.query(
      'SELECT id FROM proposals WHERE id = $1 AND owner_id = $2',
      [proposalId, ownerId]
    );
    if (!ownerCheck.rows[0]) return;
    for (const item of answers) {
      await this.pool.query(
        'UPDATE missing_info_questions SET answer = $1 WHERE id = $2 AND proposal_id = $3',
        [item.answer, item.questionId, proposalId]
      );
    }
  }

  private async recalculateAndSaveTotals(proposalId: string): Promise<void> {
    const featuresRes = await this.pool.query(
      'SELECT is_optional, is_selected, calculated_cost, estimated_hours FROM proposal_features WHERE proposal_id = $1',
      [proposalId]
    );
    const totals = calculateProposalTotals(
      featuresRes.rows.map((r) => ({
        isOptional: Boolean(r.is_optional),
        isSelected: Boolean(r.is_selected),
        calculatedCost: Number(r.calculated_cost),
        estimatedHours: Number(r.estimated_hours),
      }))
    );
    await this.pool.query(
      `UPDATE proposals SET base_price = $2, total_price = $3, total_hours = $4, updated_at = NOW() WHERE id = $1`,
      [proposalId, totals.basePrice, totals.totalPrice, totals.totalHours]
    );
  }

  async toggleFeatureSelectionOwner(
    ownerId: string,
    proposalId: string,
    featureId: string,
    isSelected: boolean
  ): Promise<ProposalDetail | null> {
    const ownerCheck = await this.pool.query(
      'SELECT status FROM proposals WHERE id = $1 AND owner_id = $2',
      [proposalId, ownerId]
    );
    if (!ownerCheck.rows[0]) return null;
    await this.pool.query(
      `UPDATE proposal_features SET is_selected = $1 WHERE id = $2 AND proposal_id = $3 AND is_optional = TRUE`,
      [isSelected, featureId, proposalId]
    );
    await this.recalculateAndSaveTotals(proposalId);
    return this.getProposalDetail(ownerId, proposalId);
  }

  async deleteProposal(ownerId: string, proposalId: string): Promise<boolean> {
    const res = await this.pool.query(
      'DELETE FROM proposals WHERE id = $1 AND owner_id = $2 RETURNING id',
      [proposalId, ownerId]
    );
    return Boolean(res.rowCount && res.rowCount > 0);
  }

  async saveConsistencyBatch(
    ownerId: string,
    proposalId: string,
    batchId: string,
    runs: Array<Omit<ConsistencyTestRun, 'id' | 'proposalId' | 'batchId' | 'createdAt'>>
  ): Promise<ConsistencyBatchSummary> {
    const ownerCheck = await this.pool.query(
      'SELECT id FROM proposals WHERE id = $1 AND owner_id = $2',
      [proposalId, ownerId]
    );
    if (!ownerCheck.rows[0]) {
      throw new Error('Proposal not found or access denied');
    }

    const inserted: ConsistencyTestRun[] = [];
    for (const r of runs) {
      const res = await this.pool.query(
        `INSERT INTO consistency_test_runs (
          proposal_id, batch_id, run_number, total_price, total_hours,
          feature_count, completeness_score, delta_from_avg, raw_json_summary
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
        RETURNING *`,
        [
          proposalId,
          batchId,
          r.runNumber,
          r.totalPrice,
          r.totalHours,
          r.featureCount,
          r.completenessScore,
          r.deltaFromAvg,
          r.rawJsonSummary,
        ]
      );
      inserted.push(mapConsistencyRun(res.rows[0]));
    }

    return buildConsistencyBatches(inserted)[0];
  }

  async getPublicProposalBySlug(slug: string): Promise<{ proposal: ProposalDetail; studioName: string } | null> {
    const res = await this.pool.query('SELECT * FROM proposals WHERE slug = $1', [slug]);
    if (!res.rows[0]) return null;
    const proposal = await this.hydrateProposal(res.rows[0]);
    const user = await this.getUserByClerkId(proposal.ownerId);
    return { proposal, studioName: user?.studioName ?? 'DevBlueprint Studio' };
  }

  async toggleFeatureSelectionPublic(
    slug: string,
    featureId: string,
    isSelected: boolean
  ): Promise<{ proposal: ProposalDetail; studioName: string } | null> {
    const res = await this.pool.query('SELECT id, status FROM proposals WHERE slug = $1', [slug]);
    if (!res.rows[0]) return null;
    if (res.rows[0].status === 'approved') {
      throw new Error('Proposal is already approved and locked.');
    }
    const proposalId = String(res.rows[0].id);
    await this.pool.query(
      `UPDATE proposal_features SET is_selected = $1 WHERE id = $2 AND proposal_id = $3 AND is_optional = TRUE`,
      [isSelected, featureId, proposalId]
    );
    await this.recalculateAndSaveTotals(proposalId);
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
    const updated = await this.pool.query(
      `UPDATE proposals
       SET status = 'approved',
           exclusions_acknowledged = TRUE,
           approved_at = NOW(),
           approved_by_name = $2,
           updated_at = NOW()
       WHERE slug = $1 AND status <> 'approved'
       RETURNING *`,
      [slug, approvedByName]
    );
    if (!updated.rows[0]) {
      const existing = await this.getPublicProposalBySlug(slug);
      if (!existing) return null;
      return existing;
    }
    const proposal = await this.hydrateProposal(updated.rows[0]);
    const user = await this.getUserByClerkId(proposal.ownerId);
    return { proposal, studioName: user?.studioName ?? 'DevBlueprint Studio' };
  }
}
