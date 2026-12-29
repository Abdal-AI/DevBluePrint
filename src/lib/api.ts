import type {
  ConsistencyBatchSummary,
  CreateProposalInput,
  Proposal,
  ProposalDetail,
  PublicProposal,
  ReScopeInput,
  SystemHealth,
  UserProfile,
} from '@shared/types';

export interface DemoStudioInfo {
  clerkUserId: string;
  studioName: string;
  email: string;
  defaultHourlyRate: number;
  currency: string;
}

type TokenGetter = () => Promise<string | null>;

let activeTokenGetter: TokenGetter | null = null;
let activeDemoUserId = 'demo_studio_alpha';

export function setAuthTokenGetter(getter: TokenGetter | null) {
  activeTokenGetter = getter;
}

export function setActiveDemoUserId(userId: string) {
  activeDemoUserId = userId;
  try {
    localStorage.setItem('devblueprint_demo_user_id', userId);
  } catch {
    // ignore storage failures
  }
}

export function getActiveDemoUserId(): string {
  try {
    const saved = localStorage.getItem('devblueprint_demo_user_id');
    if (saved) {
      activeDemoUserId = saved;
    }
  } catch {
    // ignore
  }
  return activeDemoUserId;
}

export interface AdminLockedSubmission {
  id: string;
  slug: string;
  clientName: string;
  clientEmail: string;
  projectTitle: string;
  summary: string;
  platformFocus: 'WordPress' | 'WooCommerce' | 'Custom Web';
  rawBrief: string;
  completenessScore: number;
  basePrice: number;
  totalPrice: number;
  totalHours: number;
  currency: string;
  status: 'LOCKED';
  lockedAt: string;
  approvedByName: string;
  selectedFeaturesCount: number;
  selectedFeatures: ProposalDetail['features'];
  exclusionsAcknowledged: boolean;
  scopeCreepWarningsCount: number;
}

export interface AdminLockedSubmissionDetail extends ProposalDetail {
  submissionStatus: 'LOCKED';
  clientEmail: string;
  lockedAt: string;
}

export interface ClientPortalSubmission extends PublicProposal {
  submissionStatus: 'DRAFT' | 'LOCKED';
  lockedAt: string | null;
  rawBrief: string;
  selectedFeaturesCount?: number;
}

export interface AuthSessionInfo {
  role: 'admin' | 'user';
  email: string;
  name: string;
  userId: string;
  studioId: string;
}

export function getStoredSessionToken(): string | null {
  try {
    return localStorage.getItem('devblueprint_auth_token');
  } catch {
    return null;
  }
}

export function clearStoredSession() {
  try {
    localStorage.removeItem('devblueprint_auth_token');
    localStorage.removeItem('devblueprint_auth_role');
  } catch {
    // ignore
  }
}

async function request<T>(path: string, options: RequestInit = {}, auth = true): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };

  if (auth) {
    const storedToken = getStoredSessionToken();
    if (storedToken) {
      headers.Authorization = `Bearer ${storedToken}`;
    } else if (activeTokenGetter) {
      const token = await activeTokenGetter();
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
    } else {
      headers['X-Demo-User-Id'] = getActiveDemoUserId();
    }
  }

  const response = await fetch(path, { ...options, headers });

  if (!response.ok) {
    let errorMessage = `Request failed (${response.status})`;
    try {
      const data = await response.json();
      if (data?.error) errorMessage = data.error;
    } catch {
      // ignore json parse failure
    }
    throw new Error(errorMessage);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export const api = {
  getHealth: () => request<SystemHealth>('/api/health', {}, false),
  getDemoStudios: () =>
    request<{ enabled: boolean; studios: DemoStudioInfo[] }>('/api/health/demo-studios', {}, false),
  getSessionMe: () =>
    request<{ authenticated: boolean; session: AuthSessionInfo | null }>('/api/auth/me'),

  // Admin Read-Only Inbox (strictly role === "admin")
  getAdminSubmissions: () => request<AdminLockedSubmission[]>('/api/admin/submissions'),
  getAdminSubmission: (id: string) =>
    request<AdminLockedSubmissionDetail>(`/api/admin/submissions/${encodeURIComponent(id)}`),

  // Client / User Portal (strictly role === "user" — admins blocked with 403)
  getUserSubmissions: () => request<ClientPortalSubmission[]>('/api/user/submissions'),

  // Hybrid Local Template Engine + Lightweight Gemini Copy Helper
  getPreviewStatus: () =>
    request<{ mode: string; geminiConfigured: boolean; model: string; endpoint: string }>(
      '/api/preview/status',
      {},
      false
    ),
  polishPreviewCopy: (input: { brandName: string; rawBrief?: string; websiteType?: string }) =>
    request<{ websiteType: string; headline: string; tagline: string; source: 'gemini' | 'local' }>(
      '/api/preview/polish-copy',
      {
        method: 'POST',
        body: JSON.stringify(input),
      },
      false
    ),
  createClientDraft: (input: CreateProposalInput & { clientEmail?: string }) =>
    request<ClientPortalSubmission>('/api/user/drafts', {
      method: 'POST',
      body: JSON.stringify(input),
    }),
  toggleClientDraftFeature: (proposalId: string, featureId: string, isSelected: boolean) =>
    request<ClientPortalSubmission>(
      `/api/user/drafts/${encodeURIComponent(proposalId)}/features/${encodeURIComponent(featureId)}`,
      {
        method: 'PATCH',
        body: JSON.stringify({ isSelected }),
      }
    ),
  lockClientSubmission: (input: {
    proposalId?: string;
    approvedByName?: string;
    exclusionsAcknowledged: boolean;
    clientName?: string;
    clientEmail?: string;
    rawBrief?: string;
    businessContext?: string;
    platformFocus?: 'WordPress' | 'WooCommerce' | 'Custom Web';
    currency?: string;
  }) =>
    request<ClientPortalSubmission>('/api/user/lock-submission', {
      method: 'POST',
      body: JSON.stringify(input),
    }),

  // Studio Profile
  getStudioProfile: () => request<UserProfile>('/api/studio/profile'),
  updateStudioProfile: (data: Partial<Pick<UserProfile, 'studioName' | 'defaultHourlyRate' | 'currency' | 'email'>>) =>
    request<UserProfile>('/api/studio/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  // Proposals (owner-scoped)
  listProposals: () => request<Proposal[]>('/api/proposals'),
  getProposal: (id: string) => request<ProposalDetail>(`/api/proposals/${id}`),
  createProposal: (input: CreateProposalInput) =>
    request<ProposalDetail>('/api/proposals', {
      method: 'POST',
      body: JSON.stringify(input),
    }),
  updateProposalMeta: (
    id: string,
    data: Partial<Pick<Proposal, 'internalNotes' | 'status' | 'exposeConsistencyPublicly' | 'clientName' | 'projectTitle'>>
  ) =>
    request<ProposalDetail>(`/api/proposals/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
  reScopeProposal: (id: string, input: ReScopeInput) =>
    request<ProposalDetail>(`/api/proposals/${id}/re-scope`, {
      method: 'POST',
      body: JSON.stringify(input),
    }),
  toggleFeatureOwner: (proposalId: string, featureId: string, isSelected: boolean) =>
    request<ProposalDetail>(`/api/proposals/${proposalId}/features/${featureId}`, {
      method: 'PATCH',
      body: JSON.stringify({ isSelected }),
    }),
  runConsistencyTest: (proposalId: string, runs: number) =>
    request<ConsistencyBatchSummary>(`/api/proposals/${proposalId}/consistency-test`, {
      method: 'POST',
      body: JSON.stringify({ runs }),
    }),
  deleteProposal: (proposalId: string) =>
    request<void>(`/api/proposals/${proposalId}`, { method: 'DELETE' }),

  // Public Client Approval Portal (/p/:slug)
  getPublicProposal: (slug: string) =>
    request<PublicProposal>(`/api/public/proposals/${encodeURIComponent(slug)}`, {}, false),
  toggleFeaturePublic: (slug: string, featureId: string, isSelected: boolean) =>
    request<PublicProposal>(
      `/api/public/proposals/${encodeURIComponent(slug)}/features/${encodeURIComponent(featureId)}`,
      {
        method: 'PATCH',
        body: JSON.stringify({ isSelected }),
      },
      false
    ),
  approvePublicProposal: (slug: string, approvedByName: string, exclusionsAcknowledged: boolean) =>
    request<PublicProposal>(
      `/api/public/proposals/${encodeURIComponent(slug)}/approve`,
      {
        method: 'POST',
        body: JSON.stringify({ approvedByName, exclusionsAcknowledged }),
      },
      false
    ),
};
