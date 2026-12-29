import { Router } from 'express';
import { getRepository } from '../db/index.js';
import { type AuthenticatedRequest, requireAdminRole } from '../middleware/auth.js';
import { extractClientEmail } from './userPortal.js';

export const adminSubmissionsRouter = Router();

// Strict role === "admin" enforcement on every route
adminSubmissionsRouter.use(requireAdminRole);

/**
 * GET /api/admin/submissions
 * Read-only inbox returning ONLY locked client proposals (`status === "approved"` / `"LOCKED"`).
 */
adminSubmissionsRouter.get('/submissions', async (req: AuthenticatedRequest, res, next) => {
  try {
    const repo = getRepository();
    const proposals = await repo.listProposals(req.userId!);
    const lockedOnly = proposals.filter((p) => p.status === 'approved');

    const enriched = await Promise.all(
      lockedOnly.map(async (p) => {
        const detail = await repo.getProposalDetail(req.userId!, p.id);
        const selectedFeatures = detail
          ? detail.features.filter((f) => !f.isOptional || f.isSelected)
          : [];
        return {
          id: p.id,
          slug: p.slug,
          clientName: p.clientName,
          clientEmail: extractClientEmail(p.internalNotes) || 'client@portal',
          projectTitle: p.projectTitle,
          summary: p.summary,
          platformFocus: p.platformFocus,
          rawBrief: p.rawBrief,
          completenessScore: p.completenessScore,
          basePrice: p.basePrice,
          totalPrice: p.totalPrice,
          totalHours: p.totalHours,
          currency: p.currency,
          status: 'LOCKED' as const,
          lockedAt: p.approvedAt || p.updatedAt,
          approvedByName: p.approvedByName || p.clientName,
          selectedFeaturesCount: selectedFeatures.length,
          selectedFeatures,
          exclusionsAcknowledged: p.exclusionsAcknowledged,
          scopeCreepWarningsCount: detail?.scopeCreepWarnings.length ?? 0,
        };
      })
    );

    enriched.sort(
      (a, b) => new Date(b.lockedAt).getTime() - new Date(a.lockedAt).getTime()
    );

    res.json(enriched);
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/admin/submissions/:id
 * Read-only detail view for a single locked client submission.
 */
adminSubmissionsRouter.get('/submissions/:id', async (req: AuthenticatedRequest, res, next) => {
  try {
    const repo = getRepository();
    const detail = await repo.getProposalDetail(req.userId!, String(req.params.id));
    if (!detail || detail.status !== 'approved') {
      res.status(404).json({ error: 'Locked submission not found.' });
      return;
    }

    res.json({
      ...detail,
      status: 'approved',
      submissionStatus: 'LOCKED',
      clientEmail: extractClientEmail(detail.internalNotes) || 'client@portal',
      lockedAt: detail.approvedAt || detail.updatedAt,
    });
  } catch (err) {
    next(err);
  }
});
