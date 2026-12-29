import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { clerkMiddleware, getAuth } from '@clerk/express';
import { config, DEMO_USERS } from '../config.js';
import { getRepository } from '../db/index.js';

export type SessionRole = 'admin' | 'user';

export interface SessionPayload {
  role: SessionRole;
  email: string;
  name: string;
  userId: string;
  studioId: string;
  exp: number;
}

export interface AuthenticatedRequest extends Request {
  userId?: string;
  session?: SessionPayload;
}

const SESSION_SECRET =
  process.env.AUTH_SESSION_SECRET ||
  process.env.CLERK_SECRET_KEY ||
  'devblueprint-local-session-secret-change-in-prod';

export function signSessionToken(payload: Omit<SessionPayload, 'exp'>, ttlSeconds = 60 * 60 * 24): string {
  const full: SessionPayload = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };
  const body = Buffer.from(JSON.stringify(full)).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url');
  return `${body}.${sig}`;
}

export function verifySessionToken(token: string): SessionPayload | null {
  try {
    const [body, sig] = token.split('.');
    if (!body || !sig) return null;
    const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url');
    const a = Buffer.from(sig);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    const decoded = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as SessionPayload;
    if (!decoded.exp || decoded.exp < Math.floor(Date.now() / 1000)) return null;
    if (decoded.role !== 'admin' && decoded.role !== 'user') return null;
    return decoded;
  } catch {
    return null;
  }
}

export function extractBearerSession(req: Request): SessionPayload | null {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  if (!token) return null;
  return verifySessionToken(token);
}

/**
 * Mounts Clerk middleware globally when Clerk credentials are configured.
 */
export const attachClerkIfEnabled =
  config.modes.auth === 'clerk'
    ? clerkMiddleware()
    : (_req: Request, _res: Response, next: NextFunction) => next();

/**
 * Resolves the caller's role & studio tenant ID.
 * Honors signed Bearer session tokens from POST /api/auth/login first,
 * then falls back to Clerk JWT (production) or demo studio header (local dev).
 */
export async function requireStudioAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const bearer = extractBearerSession(req);
    if (bearer) {
      req.session = bearer;
      req.userId = bearer.studioId;
      await getRepository().getOrCreateUser(bearer.studioId);
      next();
      return;
    }

    if (config.modes.auth === 'clerk') {
      const auth = getAuth(req);
      if (!auth || !auth.userId) {
        res.status(401).json({ error: 'Authentication required. Please sign in.' });
        return;
      }
      req.userId = auth.userId;
      req.session = {
        role: 'admin',
        email: '',
        name: 'Studio Admin',
        userId: auth.userId,
        studioId: auth.userId,
        exp: Math.floor(Date.now() / 1000) + 3600,
      };
      await getRepository().getOrCreateUser(auth.userId);
      next();
      return;
    }

    if (!config.allowDemoMode) {
      res.status(503).json({
        error: 'Authentication is not configured and demo mode is disabled.',
      });
      return;
    }

    const headerUserId = String(req.headers['x-demo-user-id'] || '').trim();
    const demoUser =
      DEMO_USERS.find((u) => u.clerkUserId === headerUserId) ?? DEMO_USERS[0];

    req.userId = demoUser.clerkUserId;
    req.session = {
      role: 'admin',
      email: demoUser.email,
      name: demoUser.studioName,
      userId: demoUser.clerkUserId,
      studioId: demoUser.clerkUserId,
      exp: Math.floor(Date.now() / 1000) + 3600,
    };
    await getRepository().getOrCreateUser(demoUser.clerkUserId, {
      email: demoUser.email,
      studioName: demoUser.studioName,
      defaultHourlyRate: demoUser.defaultHourlyRate,
      currency: demoUser.currency,
    });
    next();
  } catch (err) {
    next(err);
  }
}

/**
 * Requires strictly role === "admin" for Admin Dashboard read-only endpoints.
 */
export async function requireAdminRole(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  await requireStudioAuth(req, res, () => {
    if (!req.session || req.session.role !== 'admin') {
      res.status(403).json({ error: 'Forbidden: Admin access required.' });
      return;
    }
    next();
  });
}

/**
 * Requires strictly role === "user" (clients only) for creating & locking proposals.
 * Explicitly blocks admins with 403 Forbidden per core rule.
 */
export async function requireUserRoleForProposalCreation(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  await requireStudioAuth(req, res, () => {
    if (!req.session) {
      res.status(401).json({ error: 'Authentication required. Please log in as a client.' });
      return;
    }
    if (req.session.role === 'admin') {
      res.status(403).json({
        error: 'Admins cannot create or submit proposals from the Admin Dashboard.',
      });
      return;
    }
    next();
  });
}
