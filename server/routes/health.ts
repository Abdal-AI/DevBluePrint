import { Router } from 'express';
import { config, DEMO_USERS } from '../config.js';
import type { SystemHealth } from '../../shared/types.js';

export const healthRouter = Router();

healthRouter.get('/', (_req, res) => {
  const payload: SystemHealth = {
    ok: true,
    version: '1.0.0',
    modes: config.modes,
    geminiModel: config.geminiModel,
    demoModeAllowed: config.allowDemoMode,
  };
  res.json(payload);
});

healthRouter.get('/demo-studios', (_req, res) => {
  if (config.modes.auth === 'clerk') {
    res.json({ enabled: false, studios: [] });
    return;
  }
  res.json({
    enabled: true,
    studios: DEMO_USERS.map((u) => ({
      clerkUserId: u.clerkUserId,
      studioName: u.studioName,
      email: u.email,
      defaultHourlyRate: u.defaultHourlyRate,
      currency: u.currency,
    })),
  });
});
