import { Router } from 'express';
import { z } from 'zod';
import { getRepository } from '../db/index.js';
import {
  type AuthenticatedRequest,
  requireUserRoleForProposalCreation,
} from '../middleware/auth.js';
import { createProposalFromIntake, sanitizeProposalForPublic } from '../services/proposalService.js';

export const userPortalRouter = Router();

const CLIENT_EMAIL_TAG = 'CLIENT_EMAIL:';

function encodeClientMeta(email: string, existingNotes = ''): string {
  const clean = existingNotes
    .split('\n')
    .filter((line) => !line.startsWith(CLIENT_EMAIL_TAG))
    .join('\n')
    .trim();
  const tag = `${CLIENT_EMAIL_TAG}${email.trim().toLowerCase()}`;
  return clean ? `${tag}\n${clean}` : tag;
}

export function extractClientEmail(internalNotes: string): string {
  const line = (internalNotes || '')
    .split('\n')
    .find((l) => l.startsWith(CLIENT_EMAIL_TAG));
  return line ? line.slice(CLIENT_EMAIL_TAG.length).trim() : '';
}

const DraftSchema = z.object({
  clientName: z.string().min(2, 'Please enter your name or brand name').max(120),
  clientEmail: z.string().email('Please enter a valid email address').optional(),
  businessContext: z.string().max(1000).optional().default(''),
  rawBrief: z.string().min(12, 'Please describe your project (at least 12 characters)').max(6000),
  targetPages: z.string().max(500).optional().default(''),
  designPreferences: z.string().max(500).optional().default(''),
  integrations: z.string().max(500).optional().default(''),
  platformFocus: z.enum(['WordPress', 'WooCommerce', 'Custom Web']).optional().default('WooCommerce'),
  currency: z.enum(['USD', 'EUR', 'GBP', 'PKR', 'CAD', 'AUD']).optional().default('USD'),
});

const LockSubmissionSchema = z.object({
  proposalId: z.string().min(1).optional(),
  approvedByName: z.string().min(2).max(120).optional(),
  exclusionsAcknowledged: z.boolean().optional().default(true),
  // Optional inline creation fields if locking directly without creating a draft first
  clientName: z.string().min(2).max(120).optional(),
  clientEmail: z.string().email().optional(),
  businessContext: z.string().max(1000).optional(),
  rawBrief: z.string().min(12).max(6000).optional(),
  targetPages: z.string().max(500).optional(),
  designPreferences: z.string().max(500).optional(),
  integrations: z.string().max(500).optional(),
  platformFocus: z.enum(['WordPress', 'WooCommerce', 'Custom Web']).optional(),
  currency: z.enum(['USD', 'EUR', 'GBP', 'PKR', 'CAD', 'AUD']).optional(),
});

const ToggleFeatureSchema = z.object({
  isSelected: z.boolean(),
});

// List the logged-in client's own submissions (draft + locked)
userPortalRouter.get('/submissions', requireUserRoleForProposalCreation, async (req: AuthenticatedRequest, res, next) => {
  try {
    const repo = getRepository();
    const all = await repo.listProposals(req.userId!);
    const clientEmail = req.session!.email.toLowerCase();
    const mine = all.filter((p) => extractClientEmail(p.internalNotes) === clientEmail);
    const hydrated = await Promise.all(mine.map((p) => repo.getProposalDetail(req.userId!, p.id)));
    const user = await repo.getUserByClerkId(req.userId!);

    res.json(
      hydrated
        .filter((p): p is NonNullable<typeof p> => Boolean(p))
        .map((p) => ({
          ...sanitizeProposalForPublic(p, user?.studioName ?? 'DevBlueprint Studio'),
          submissionStatus: p.status === 'approved' ? 'LOCKED' : 'DRAFT',
          lockedAt: p.approvedAt,
          rawBrief: p.rawBrief,
          selectedFeaturesCount: p.features.filter((f) => !f.isOptional || f.isSelected).length,
        }))
    );
  } catch (err) {
    next(err);
  }
});

// Create & scope a client draft proposal (BLOCKED for admin role with 403)
userPortalRouter.post('/drafts', requireUserRoleForProposalCreation, async (req: AuthenticatedRequest, res, next) => {
  try {
    const parsed = DraftSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid project brief' });
      return;
    }

    const repo = getRepository();
    const studioUser = await repo.getOrCreateUser(req.userId!);
    const email = (parsed.data.clientEmail || req.session!.email).trim().toLowerCase();

    const created = await createProposalFromIntake(req.userId!, studioUser, {
      clientName: parsed.data.clientName,
      businessContext: parsed.data.businessContext,
      rawBrief: parsed.data.rawBrief,
      targetPages: parsed.data.targetPages,
      designPreferences: parsed.data.designPreferences,
      integrations: parsed.data.integrations,
      platformFocus: parsed.data.platformFocus,
      currency: parsed.data.currency,
      hourlyRate: studioUser.defaultHourlyRate,
      internalNotes: encodeClientMeta(email),
    });

    res.status(201).json({
      ...sanitizeProposalForPublic(created, studioUser.studioName),
      submissionStatus: 'DRAFT',
      lockedAt: null,
      rawBrief: created.rawBrief,
    });
  } catch (err) {
    next(err);
  }
});

// Client toggles optional add-on switches on their own unlocked draft (BLOCKED for admin with 403)
userPortalRouter.patch(
  '/drafts/:id/features/:featureId',
  requireUserRoleForProposalCreation,
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const parsed = ToggleFeatureSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'Invalid toggle payload' });
        return;
      }
      const repo = getRepository();
      const existing = await repo.getProposalDetail(req.userId!, String(req.params.id));
      if (!existing || extractClientEmail(existing.internalNotes) !== req.session!.email.toLowerCase()) {
        res.status(404).json({ error: 'Draft proposal not found' });
        return;
      }
      if (existing.status === 'approved') {
        res.status(409).json({ error: 'This proposal is already locked and cannot be edited.' });
        return;
      }
      const updated = await repo.toggleFeatureSelectionOwner(
        req.userId!,
        existing.id,
        String(req.params.featureId),
        parsed.data.isSelected
      );
      if (!updated) {
        res.status(404).json({ error: 'Feature not found' });
        return;
      }
      const studioUser = await repo.getUserByClerkId(req.userId!);
      res.json({
        ...sanitizeProposalForPublic(updated, studioUser?.studioName ?? 'DevBlueprint Studio'),
        submissionStatus: 'DRAFT',
        lockedAt: null,
        rawBrief: updated.rawBrief,
      });
    } catch (err) {
      next(err);
    }
  }
);

/**
 * Core mandated endpoint:
 * POST /api/user/lock-submission
 * - Allowed: role === "user" (clients only)
 * - Blocked: role === "admin" -> 403 Forbidden: "Admins cannot create or submit proposals from the Admin Dashboard."
 */
userPortalRouter.post(
  '/lock-submission',
  requireUserRoleForProposalCreation,
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const parsed = LockSubmissionSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid submission payload' });
        return;
      }

      if (!parsed.data.exclusionsAcknowledged) {
        res.status(400).json({
          error: 'Please acknowledge the excluded scope items before locking your submission.',
        });
        return;
      }

      const repo = getRepository();
      const studioUser = await repo.getOrCreateUser(req.userId!);
      const clientEmail = (parsed.data.clientEmail || req.session!.email).trim().toLowerCase();

      let targetId = parsed.data.proposalId;
      let targetSlug: string | null = null;
      let approverName = (parsed.data.approvedByName || parsed.data.clientName || req.session!.name).trim();

      if (targetId) {
        const existing = await repo.getProposalDetail(req.userId!, targetId);
        if (!existing || extractClientEmail(existing.internalNotes) !== req.session!.email.toLowerCase()) {
          res.status(404).json({ error: 'Draft proposal not found' });
          return;
        }
        targetSlug = existing.slug;
        approverName = (parsed.data.approvedByName || existing.clientName).trim();
      } else {
        if (!parsed.data.clientName || !parsed.data.rawBrief) {
          res.status(400).json({
            error: 'Provide either proposalId (existing draft) or clientName + rawBrief.',
          });
          return;
        }
        const created = await createProposalFromIntake(req.userId!, studioUser, {
          clientName: parsed.data.clientName,
          businessContext: parsed.data.businessContext || '',
          rawBrief: parsed.data.rawBrief,
          targetPages: parsed.data.targetPages || '',
          designPreferences: parsed.data.designPreferences || '',
          integrations: parsed.data.integrations || '',
          platformFocus: parsed.data.platformFocus || 'WooCommerce',
          currency: parsed.data.currency || studioUser.currency,
          hourlyRate: studioUser.defaultHourlyRate,
          internalNotes: encodeClientMeta(clientEmail),
        });
        targetId = created.id;
        targetSlug = created.slug;
        approverName = (parsed.data.approvedByName || created.clientName).trim();
      }

      const locked = await repo.approveProposalPublic(targetSlug!, approverName, true);
      if (!locked) {
        res.status(404).json({ error: 'Unable to lock submission.' });
        return;
      }

      res.status(201).json({
        ...sanitizeProposalForPublic(locked.proposal, locked.studioName),
        status: 'LOCKED',
        submissionStatus: 'LOCKED',
        clientEmail,
        lockedAt: locked.proposal.approvedAt,
        rawBrief: locked.proposal.rawBrief,
      });
    } catch (err) {
      next(err);
    }
  }
);
