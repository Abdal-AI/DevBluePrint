import { Router } from 'express';
import { z } from 'zod';
import { getRepository } from '../db/index.js';
import { type AuthenticatedRequest, requireStudioAuth } from '../middleware/auth.js';

export const studioRouter = Router();
studioRouter.use(requireStudioAuth);

const UpdateProfileSchema = z.object({
  studioName: z.string().min(2).max(100).optional(),
  defaultHourlyRate: z.number().min(5).max(1000).optional(),
  currency: z.enum(['USD', 'EUR', 'GBP', 'PKR', 'CAD', 'AUD']).optional(),
  email: z.string().email().or(z.literal('')).optional(),
});

studioRouter.get('/profile', async (req: AuthenticatedRequest, res, next) => {
  try {
    const profile = await getRepository().getOrCreateUser(req.userId!);
    res.json(profile);
  } catch (err) {
    next(err);
  }
});

studioRouter.put('/profile', async (req: AuthenticatedRequest, res, next) => {
  try {
    const parsed = UpdateProfileSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid profile settings', details: parsed.error.flatten() });
      return;
    }
    const updated = await getRepository().updateUserProfile(req.userId!, parsed.data);
    res.json(updated);
  } catch (err) {
    next(err);
  }
});
