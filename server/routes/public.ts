import { Router } from 'express';
import { z } from 'zod';
import { getRepository } from '../db/index.js';
import { sanitizeProposalForPublic } from '../services/proposalService.js';

export const publicRouter = Router();

const ToggleFeatureSchema = z.object({
  isSelected: z.boolean(),
});

const ApproveSchema = z.object({
  approvedByName: z.string().min(2, 'Please enter your full name to approve').max(120),
  exclusionsAcknowledged: z.literal(true, {
    errorMap: () => ({
      message: 'You must acknowledge the excluded scope-creep items before approving.',
    }),
  }),
});

// Sanitized public proposal payload for /p/:slug
publicRouter.get('/proposals/:slug', async (req, res, next) => {
  try {
    const result = await getRepository().getPublicProposalBySlug(String(req.params.slug));
    if (!result) {
      res.status(404).json({ error: 'Proposal link not found or expired.' });
      return;
    }
    res.json(sanitizeProposalForPublic(result.proposal, result.studioName));
  } catch (err) {
    next(err);
  }
});

// Clients toggle optional add-ons with deterministic backend recalculation
publicRouter.patch('/proposals/:slug/features/:featureId', async (req, res, next) => {
  try {
    const parsed = ToggleFeatureSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid toggle request' });
      return;
    }
    const result = await getRepository().toggleFeatureSelectionPublic(
      String(req.params.slug),
      String(req.params.featureId),
      parsed.data.isSelected
    );
    if (!result) {
      res.status(404).json({ error: 'Proposal or feature not found.' });
      return;
    }
    res.json(sanitizeProposalForPublic(result.proposal, result.studioName));
  } catch (err) {
    if (err instanceof Error && err.message.includes('already approved')) {
      res.status(409).json({ error: err.message });
      return;
    }
    next(err);
  }
});

// Formal approval requiring explicit scope-creep exclusion acknowledgment
publicRouter.post('/proposals/:slug/approve', async (req, res, next) => {
  try {
    const parsed = ApproveSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Please complete all required fields.',
      });
      return;
    }
    const result = await getRepository().approveProposalPublic(
      String(req.params.slug),
      parsed.data.approvedByName.trim(),
      parsed.data.exclusionsAcknowledged
    );
    if (!result) {
      res.status(404).json({ error: 'Proposal not found.' });
      return;
    }
    res.json(sanitizeProposalForPublic(result.proposal, result.studioName));
  } catch (err) {
    next(err);
  }
});
