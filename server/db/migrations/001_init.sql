-- DevBlueprint PostgreSQL Schema (001_init.sql)
-- Strict multi-tenant isolation via owner_id (Clerk User ID)

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Studio User Profiles
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  clerk_user_id TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL DEFAULT '',
  studio_name TEXT NOT NULL DEFAULT 'My Web Studio',
  default_hourly_rate NUMERIC(10, 2) NOT NULL DEFAULT 65.00 CHECK (default_hourly_rate > 0),
  currency TEXT NOT NULL DEFAULT 'USD' CHECK (currency IN ('USD', 'EUR', 'GBP', 'PKR', 'CAD', 'AUD')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Proposals
CREATE TABLE IF NOT EXISTS proposals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  client_name TEXT NOT NULL,
  business_context TEXT NOT NULL DEFAULT '',
  raw_brief TEXT NOT NULL,
  target_pages TEXT NOT NULL DEFAULT '',
  design_preferences TEXT NOT NULL DEFAULT '',
  integrations TEXT NOT NULL DEFAULT '',
  platform_focus TEXT NOT NULL DEFAULT 'WooCommerce' CHECK (platform_focus IN ('WordPress', 'WooCommerce', 'Custom Web')),
  project_title TEXT NOT NULL,
  summary TEXT NOT NULL DEFAULT '',
  completeness_score INTEGER NOT NULL DEFAULT 0 CHECK (completeness_score BETWEEN 0 AND 100),
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'sent', 'approved')),
  hourly_rate NUMERIC(10, 2) NOT NULL DEFAULT 65.00 CHECK (hourly_rate > 0),
  currency TEXT NOT NULL DEFAULT 'USD' CHECK (currency IN ('USD', 'EUR', 'GBP', 'PKR', 'CAD', 'AUD')),
  wireframe_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  base_price NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
  total_price NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
  total_hours NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
  internal_notes TEXT NOT NULL DEFAULT '',
  expose_consistency_publicly BOOLEAN NOT NULL DEFAULT FALSE,
  exclusions_acknowledged BOOLEAN NOT NULL DEFAULT FALSE,
  approved_at TIMESTAMPTZ,
  approved_by_name TEXT,
  ai_engine_used TEXT NOT NULL DEFAULT 'gemini' CHECK (ai_engine_used IN ('gemini', 'demo-fallback')),
  revision_count INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_proposals_owner_id ON proposals(owner_id);
CREATE INDEX IF NOT EXISTS idx_proposals_slug ON proposals(slug);
CREATE INDEX IF NOT EXISTS idx_proposals_status ON proposals(owner_id, status);

-- 3. Itemized Proposal Features (Feature B: Price Reason, Hours, Complexity)
CREATE TABLE IF NOT EXISTS proposal_features (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  proposal_id UUID NOT NULL REFERENCES proposals(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'Core Setup',
  is_optional BOOLEAN NOT NULL DEFAULT FALSE,
  is_selected BOOLEAN NOT NULL DEFAULT TRUE,
  complexity TEXT NOT NULL CHECK (complexity IN ('Low', 'Medium', 'High', 'Very High')),
  estimated_hours NUMERIC(8, 2) NOT NULL CHECK (estimated_hours > 0),
  hourly_rate NUMERIC(10, 2) NOT NULL CHECK (hourly_rate > 0),
  complexity_multiplier NUMERIC(4, 2) NOT NULL DEFAULT 1.00,
  calculated_cost NUMERIC(12, 2) NOT NULL CHECK (calculated_cost >= 0),
  price_reason TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_proposal_features_proposal_id ON proposal_features(proposal_id);

-- 4. Missing-Information Questions (Feature A)
CREATE TABLE IF NOT EXISTS missing_info_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  proposal_id UUID NOT NULL REFERENCES proposals(id) ON DELETE CASCADE,
  question TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Technical',
  why_it_matters TEXT NOT NULL DEFAULT '',
  impact_on_price TEXT NOT NULL CHECK (impact_on_price IN ('Low', 'Medium', 'High')),
  answer TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_missing_info_questions_proposal_id ON missing_info_questions(proposal_id);

-- 5. Scope Creep Warnings (Feature D: Excluded from Base Price)
CREATE TABLE IF NOT EXISTS scope_creep_warnings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  proposal_id UUID NOT NULL REFERENCES proposals(id) ON DELETE CASCADE,
  feature TEXT NOT NULL,
  reason_excluded TEXT NOT NULL,
  risk_level TEXT NOT NULL CHECK (risk_level IN ('Low', 'Medium', 'High')),
  estimated_extra_cost TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_scope_creep_warnings_proposal_id ON scope_creep_warnings(proposal_id);

-- 6. Multi-Run Consistency Test Runs (Feature C)
CREATE TABLE IF NOT EXISTS consistency_test_runs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  proposal_id UUID NOT NULL REFERENCES proposals(id) ON DELETE CASCADE,
  batch_id UUID NOT NULL,
  run_number INTEGER NOT NULL,
  total_price NUMERIC(12, 2) NOT NULL,
  total_hours NUMERIC(10, 2) NOT NULL,
  feature_count INTEGER NOT NULL,
  completeness_score INTEGER NOT NULL DEFAULT 0,
  delta_from_avg NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
  raw_json_summary TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_consistency_runs_proposal_id ON consistency_test_runs(proposal_id);
CREATE INDEX IF NOT EXISTS idx_consistency_runs_batch_id ON consistency_test_runs(batch_id);
