import { Router } from 'express';
import { z } from 'zod';
import { config } from '../config.js';
import { detectWebsiteType, WEBSITE_TYPE_MAP } from '../../shared/templateTypes.js';
import { polishHeroCopy } from '../services/geminiLiteClient.js';

export const previewRouter = Router();

const PolishCopySchema = z.object({
  brandName: z.string().min(1).max(140),
  rawBrief: z.string().max(4000).optional().default(''),
  websiteType: z.string().optional(),
});

previewRouter.get('/status', (_req, res) => {
  res.json({
    mode: 'hybrid-local-template',
    geminiConfigured: Boolean(config.geminiApiKey),
    model: 'gemini-2.5-flash',
    endpoint: 'generateContent',
  });
});

/**
 * Lightweight optional Gemini helper endpoint for polishing hero headline & tagline.
 * Silently falls back to local template copy if API key is missing, rate-limited, or times out.
 */
previewRouter.post('/polish-copy', async (req, res) => {
  const parsed = PolishCopySchema.safeParse(req.body ?? {});
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid input' });
    return;
  }

  const typeId = detectWebsiteType(parsed.data.rawBrief, parsed.data.websiteType);
  const meta = WEBSITE_TYPE_MAP[typeId];
  const fallbackHeadline = meta.heroTitleDefault(parsed.data.brandName.trim());
  const fallbackTagline = meta.taglineDefault;

  const result = await polishHeroCopy({
    brandName: parsed.data.brandName.trim(),
    websiteTypeLabel: meta.label,
    rawBrief: parsed.data.rawBrief || fallbackTagline,
    fallbackHeadline,
    fallbackTagline,
  });

  res.json({
    websiteType: typeId,
    headline: result.data.headline,
    tagline: result.data.tagline,
    source: result.source,
  });
});
