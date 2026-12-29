import { Router } from 'express';
import { z } from 'zod';
import { getRepository } from '../db/index.js';
import {
  type AuthenticatedRequest,
  requireAdminRole,
  requireStudioAuth,
  requireUserRoleForProposalCreation,
} from '../middleware/auth.js';
import {
  createProposalFromIntake,
  reScopeProposalWithAnswers,
  runConsistencyTest,
} from '../services/proposalService.js';

export const proposalsRouter = Router();
proposalsRouter.use(requireStudioAuth);

const CreateProposalSchema = z.object({
  clientName: z.string().min(2, 'Client name is required').max(120),
  businessContext: z.string().max(1000).optional().default(''),
  rawBrief: z.string().min(15, 'Please provide at least a short client brief').max(6000),
  targetPages: z.string().max(500).optional().default(''),
  designPreferences: z.string().max(500).optional().default(''),
  integrations: z.string().max(500).optional().default(''),
  platformFocus: z.enum(['WordPress', 'WooCommerce', 'Custom Web']).optional().default('WooCommerce'),
  hourlyRate: z.number().min(5).max(1000).optional(),
  currency: z.enum(['USD', 'EUR', 'GBP', 'PKR', 'CAD', 'AUD']).optional(),
  internalNotes: z.string().max(3000).optional().default(''),
});

const ReScopeSchema = z.object({
  answers: z.array(
    z.object({
      questionId: z.string().min(1),
      answer: z.string().max(1500),
    })
  ),
  additionalContext: z.string().max(2000).optional(),
  hourlyRate: z.number().min(5).max(1000).optional(),
  currency: z.enum(['USD', 'EUR', 'GBP', 'PKR', 'CAD', 'AUD']).optional(),
});

const ConsistencyTestSchema = z.object({
  runs: z.number().int().min(2).max(5).optional().default(3),
});

const UpdateMetaSchema = z.object({
  internalNotes: z.string().max(3000).optional(),
  status: z.enum(['draft', 'sent', 'approved']).optional(),
  exposeConsistencyPublicly: z.boolean().optional(),
  clientName: z.string().min(2).max(120).optional(),
  projectTitle: z.string().min(3).max(140).optional(),
});

const ToggleFeatureSchema = z.object({
  isSelected: z.boolean(),
});

// List proposals owned by the authenticated studio only
proposalsRouter.get('/', async (req: AuthenticatedRequest, res, next) => {
  try {
    const proposals = await getRepository().listProposals(req.userId!);
    res.json(proposals);
  } catch (err) {
    next(err);
  }
});

// Create & AI-scope a new proposal — STRICTLY BLOCKED for admins with 403 Forbidden
proposalsRouter.post('/', requireUserRoleForProposalCreation, async (req: AuthenticatedRequest, res, next) => {
  try {
    const parsed = CreateProposalSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Validation failed', details: parsed.error.flatten() });
      return;
    }
    const user = await getRepository().getOrCreateUser(req.userId!);
    const created = await createProposalFromIntake(req.userId!, user, parsed.data);
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

// Get full proposal detail (owner-scoped)
proposalsRouter.get('/:id', async (req: AuthenticatedRequest, res, next) => {
  try {
    const proposal = await getRepository().getProposalDetail(req.userId!, String(req.params.id));
    if (!proposal) {
      res.status(404).json({ error: 'Proposal not found' });
      return;
    }
    res.json(proposal);
  } catch (err) {
    next(err);
  }
});

// Update internal studio notes, status, or visibility flags (owner-scoped)
proposalsRouter.patch('/:id', async (req: AuthenticatedRequest, res, next) => {
  try {
    const parsed = UpdateMetaSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid update payload', details: parsed.error.flatten() });
      return;
    }
    const updated = await getRepository().updateProposalMeta(
      req.userId!,
      String(req.params.id),
      parsed.data
    );
    if (!updated) {
      res.status(404).json({ error: 'Proposal not found' });
      return;
    }
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

// Feature A: Re-scoping is blocked for admin (read-only console rule)
proposalsRouter.post('/:id/re-scope', requireUserRoleForProposalCreation, async (req: AuthenticatedRequest, res, next) => {
  try {
    const parsed = ReScopeSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid clarification answers', details: parsed.error.flatten() });
      return;
    }
    const updated = await reScopeProposalWithAnswers(
      req.userId!,
      String(req.params.id),
      parsed.data
    );
    if (!updated) {
      res.status(404).json({ error: 'Proposal not found' });
      return;
    }
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

// Feature toggle is blocked for admin (read-only console rule)
proposalsRouter.patch('/:id/features/:featureId', requireUserRoleForProposalCreation, async (req: AuthenticatedRequest, res, next) => {
  try {
    const parsed = ToggleFeatureSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid toggle payload' });
      return;
    }
    const updated = await getRepository().toggleFeatureSelectionOwner(
      req.userId!,
      String(req.params.id),
      String(req.params.featureId),
      parsed.data.isSelected
    );
    if (!updated) {
      res.status(404).json({ error: 'Proposal or feature not found' });
      return;
    }
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

// Feature C: Multi-Run Consistency & Price-Variance Tester (Admin read-only analysis)
proposalsRouter.post('/:id/consistency-test', requireAdminRole, async (req: AuthenticatedRequest, res, next) => {
  try {
    const parsed = ConsistencyTestSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      res.status(400).json({ error: 'Runs must be an integer between 2 and 5' });
      return;
    }
    const batch = await runConsistencyTest(
      req.userId!,
      String(req.params.id),
      parsed.data.runs
    );
    res.status(201).json(batch);
  } catch (err) {
    next(err);
  }
});

// Delete proposal (owner-scoped)
proposalsRouter.delete('/:id', async (req: AuthenticatedRequest, res, next) => {
  try {
    const deleted = await getRepository().deleteProposal(req.userId!, String(req.params.id));
    if (!deleted) {
      res.status(404).json({ error: 'Proposal not found' });
      return;
    }
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});
