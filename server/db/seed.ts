import { DEMO_USERS } from '../config.js';
import { getRepository, initDatabase } from './index.js';
import { createProposalFromIntake, runConsistencyTest } from '../services/proposalService.js';

export async function seedDemoDataIfEmpty(): Promise<void> {
  const repo = getRepository();
  const alpha = await repo.getOrCreateUser(DEMO_USERS[0].clerkUserId, {
    email: DEMO_USERS[0].email,
    studioName: DEMO_USERS[0].studioName,
    defaultHourlyRate: DEMO_USERS[0].defaultHourlyRate,
    currency: DEMO_USERS[0].currency,
  });

  const existingAlpha = await repo.listProposals(alpha.clerkUserId);
  if (existingAlpha.length === 0) {
    const sample = await createProposalFromIntake(alpha.clerkUserId, alpha, {
      clientName: 'Khaas Apparel',
      businessContext: 'Contemporary Pakistani clothing & pret fashion brand expanding into online retail.',
      rawBrief:
        'I need an online store for my clothing brand with payment gateways and delivery tracking.',
      platformFocus: 'WooCommerce',
      hourlyRate: 65,
      currency: 'USD',
      internalNotes:
        'INTERNAL ONLY: Client mentioned flexible budget up to $4,500 if courier webhook works smoothly. Do NOT share this note on /p/:slug.',
    });
    // Pre-run one 3-run consistency test batch so the chart & variance metrics look alive on first visit
    await runConsistencyTest(alpha.clerkUserId, sample.id, 3);
    await repo.updateProposalMeta(alpha.clerkUserId, sample.id, { status: 'sent' });
  }

  // Separate tenant (Studio Beta) to verify multi-tenant isolation immediately
  const beta = await repo.getOrCreateUser(DEMO_USERS[1].clerkUserId, {
    email: DEMO_USERS[1].email,
    studioName: DEMO_USERS[1].studioName,
    defaultHourlyRate: DEMO_USERS[1].defaultHourlyRate,
    currency: DEMO_USERS[1].currency,
  });

  const existingBeta = await repo.listProposals(beta.clerkUserId);
  if (existingBeta.length === 0) {
    await createProposalFromIntake(beta.clerkUserId, beta, {
      clientName: 'Peshawar Dental Care',
      businessContext: 'Multi-doctor private dental clinic looking for online appointment booking.',
      rawBrief:
        'We need a clean WordPress clinic website with doctor profiles, treatment pages, and online appointment booking with reminders.',
      platformFocus: 'WordPress',
      targetPages: 'Home, Treatments, Doctors, Book Appointment, Contact',
      designPreferences: 'Clean clinical white & teal minimal layout',
      hourlyRate: 85,
      currency: 'USD',
      internalNotes: 'PRIVATE AGENCY NOTE — visible ONLY to Peshawar Digital Agency.',
    });
  }
}

// Allow direct invocation via `npm run db:seed`
if (process.argv[1] && process.argv[1].endsWith('seed.ts')) {
  initDatabase()
    .then(() => seedDemoDataIfEmpty())
    .then(() => {
      console.log('Seeded DevBlueprint sample proposals successfully.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exit(1);
    });
}
