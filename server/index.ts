import cors from 'cors';
import express, { type NextFunction, type Request, type Response } from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { config } from './config.js';
import { initDatabase } from './db/index.js';
import { attachClerkIfEnabled } from './middleware/auth.js';
import { healthRouter } from './routes/health.js';
import { authRouter } from './routes/auth.js';
import { userPortalRouter } from './routes/userPortal.js';
import { adminSubmissionsRouter } from './routes/adminSubmissions.js';
import { previewRouter } from './routes/preview.js';
import { proposalsRouter } from './routes/proposals.js';
import { publicRouter } from './routes/public.js';
import { studioRouter } from './routes/studio.js';
import { seedDemoDataIfEmpty } from './db/seed.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function bootstrap() {
  await initDatabase();

  if (config.allowDemoMode) {
    await seedDemoDataIfEmpty();
  }

  const app = express();

  app.use(
    cors({
      origin: config.nodeEnv === 'production' ? config.clientUrl : true,
      credentials: true,
    })
  );
  app.use(express.json({ limit: '2mb' }));
  app.use(attachClerkIfEnabled);

  // API routes
  app.use('/api/health', healthRouter);
  app.use('/api/auth', authRouter);
  app.use('/api/user', userPortalRouter);
  app.use('/api/admin', adminSubmissionsRouter);
  app.use('/api/preview', previewRouter);
  app.use('/api/studio', studioRouter);
  app.use('/api/proposals', proposalsRouter);
  app.use('/api/public', publicRouter);

  // Serve built frontend in production
  if (config.nodeEnv === 'production') {
    const distPath = path.resolve(__dirname, '..', '..', 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // Centralized error handler
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    console.error('[DevBlueprint API Error]:', err);
    const message = err instanceof Error ? err.message : 'Internal server error';
    res.status(500).json({ error: message });
  });

  app.listen(config.port, () => {
    console.log(
      `\n🚀 DevBlueprint API listening on http://localhost:${config.port}\n` +
        `   DB Mode:   ${config.modes.database}\n` +
        `   Auth Mode: ${config.modes.auth}\n` +
        `   AI Mode:   ${config.modes.ai}${config.modes.ai === 'gemini' ? ` (${config.geminiModel})` : ''}\n`
    );
  });
}

bootstrap().catch((err) => {
  console.error('Failed to start DevBlueprint server:', err);
  process.exit(1);
});
