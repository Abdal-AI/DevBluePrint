import crypto from 'node:crypto';
import { Router } from 'express';
import { z } from 'zod';
import { config, DEMO_USERS } from '../config.js';
import { extractBearerSession, signSessionToken } from '../middleware/auth.js';

export const authRouter = Router();

const LoginSchema = z.object({
  email: z.string().email('Please enter a valid email address.'),
  password: z.string().min(1, 'Password is required.'),
  expectedRole: z.enum(['admin', 'user']).optional(),
});

function timingSafeEqualStr(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

/**
 * Current signed session inspection endpoint.
 */
authRouter.get('/me', (req, res) => {
  const session = extractBearerSession(req);
  if (!session) {
    res.json({ authenticated: false, session: null });
    return;
  }
  res.json({
    authenticated: true,
    session: {
      role: session.role,
      email: session.email,
      name: session.name,
      userId: session.userId,
      studioId: session.studioId,
    },
  });
});

/**
 * Role-based login endpoint wired to /user-login.html and /admin-login.html.
 * Issues a signed HMAC session token carrying role: 'admin' | 'user'.
 */
authRouter.post('/login', async (req, res, next) => {
  try {
    const parsed = LoginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid login credentials.' });
      return;
    }

    const email = parsed.data.email.trim().toLowerCase();
    const password = parsed.data.password;
    const expectedRole = parsed.data.expectedRole;

    const adminEmail = (process.env.ADMIN_EMAIL || (config.allowDemoMode ? 'admin@codewithabdal.com' : '')).toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD || (config.allowDemoMode ? 'admin123' : '');

    const clientEmail = (process.env.CLIENT_EMAIL || (config.allowDemoMode ? 'client@example.com' : '')).toLowerCase();
    const clientPassword = process.env.CLIENT_PASSWORD || (config.allowDemoMode ? 'client123' : '');

    if (!adminEmail && !clientEmail) {
      res.status(503).json({
        error: 'Password login credentials are not configured. Use Clerk sign-in or enable ALLOW_DEMO_MODE.',
      });
      return;
    }

    // Check Admin credentials
    if (adminEmail && email === adminEmail && timingSafeEqualStr(password, adminPassword)) {
      if (expectedRole === 'user') {
        res.status(403).json({
          error: 'This is an administrator account. Please sign in through the Admin Login page.',
        });
        return;
      }
      const token = signSessionToken({
        role: 'admin',
        email,
        name: DEMO_USERS[0].studioName,
        userId: DEMO_USERS[0].clerkUserId,
        studioId: DEMO_USERS[0].clerkUserId,
      });
      res.json({
        ok: true,
        token,
        role: 'admin',
        email,
        name: DEMO_USERS[0].studioName,
        demoStudioId: DEMO_USERS[0].clerkUserId,
        redirectTo: '/dashboard',
      });
      return;
    }

    // Check Client / User credentials
    if (clientEmail && email === clientEmail && timingSafeEqualStr(password, clientPassword)) {
      if (expectedRole === 'admin') {
        res.status(403).json({
          error: 'This is a client account. Please use the Client Login portal.',
        });
        return;
      }
      const userId = `client_${crypto.createHash('sha256').update(email).digest('hex').slice(0, 12)}`;
      const token = signSessionToken({
        role: 'user',
        email,
        name: 'Client Account',
        userId,
        studioId: DEMO_USERS[0].clerkUserId,
      });
      res.json({
        ok: true,
        token,
        role: 'user',
        email,
        name: 'Client Account',
        redirectTo: '/client',
      });
      return;
    }

    res.status(401).json({
      error: 'Invalid email or password. Please verify your credentials and try again.',
    });
  } catch (err) {
    next(err);
  }
});
