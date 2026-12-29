import dotenv from 'dotenv';

dotenv.config();

const nodeEnv = process.env.NODE_ENV || 'development';
const hasDatabaseUrl = Boolean(process.env.DATABASE_URL && process.env.DATABASE_URL.trim().length > 0);
const hasGeminiKey = Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim().length > 0);
const hasClerkKeys = Boolean(
  process.env.CLERK_SECRET_KEY &&
    process.env.CLERK_SECRET_KEY.trim().length > 0 &&
    (process.env.CLERK_PUBLISHABLE_KEY || process.env.VITE_CLERK_PUBLISHABLE_KEY)
);

const allowDemoMode =
  process.env.ALLOW_DEMO_MODE !== 'false' && nodeEnv !== 'production';

export const config = {
  port: Number(process.env.PORT || 3001),
  nodeEnv,
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  databaseUrl: process.env.DATABASE_URL?.trim() || '',
  geminiApiKey: process.env.GEMINI_API_KEY?.trim() || '',
  geminiModel: process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash',
  clerkSecretKey: process.env.CLERK_SECRET_KEY?.trim() || '',
  clerkPublishableKey:
    process.env.CLERK_PUBLISHABLE_KEY?.trim() ||
    process.env.VITE_CLERK_PUBLISHABLE_KEY?.trim() ||
    '',
  allowDemoMode,
  modes: {
    database: hasDatabaseUrl ? ('postgres' as const) : ('dev-store' as const),
    auth: hasClerkKeys ? ('clerk' as const) : ('demo-auth' as const),
    ai: hasGeminiKey ? ('gemini' as const) : ('demo-fallback' as const),
  },
};

export const DEMO_USERS = [
  {
    clerkUserId: 'demo_studio_alpha',
    email: 'abdal@devblueprint.demo',
    studioName: 'Abdal Web Studio',
    defaultHourlyRate: 65,
    currency: 'USD' as const,
  },
  {
    clerkUserId: 'demo_studio_beta',
    email: 'team@peshawardigital.demo',
    studioName: 'Peshawar Digital Agency',
    defaultHourlyRate: 85,
    currency: 'USD' as const,
  },
];
