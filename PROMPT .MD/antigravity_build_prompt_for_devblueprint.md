# Master Build Prompt: DevBlueprint (AI-Powered Website Scoping, Live Wireframing & Automated Pricing Platform)

You are a senior full-stack AI engineer and product architect. Build **DevBlueprint**, a full-stack, multi-tenant AI web application designed to automate website project scoping, live visual wireframing, and transparent price estimation for freelance web developers and digital agencies (with specialized support for **WordPress** and **WooCommerce** workflows).

This project is an academic Machine Learning (ML) project for **Muhammad Abdal** (BS Artificial Intelligence, 5th Semester, IMSciences Peshawar) and must strictly implement the core proposal **plus all four instructor-mandated features** approved by **Faiza Bibi**.

---

## 1. Tech Stack & Architecture

Follow a clean, production-grade full-stack architecture with strict multi-tenant data isolation:

- **Frontend:** React, TypeScript, Tailwind CSS
- **Backend & API Layer:** Node.js, Express.js (RESTful API, server-side ownership verification, prompt orchestration, deterministic price recalculation)
- **AI & Reasoning Engine:** Google Gemini API using strict structured JSON schema outputs (no free-form parsing; validate all AI responses against a schema before saving or rendering)
- **Authentication & Privacy:** Clerk Authentication (enforcing studio-level data isolation so freelancers/agencies cannot view each other's drafts or client data)
- **Database & Persistence:** PostgreSQL (storing user profiles, proposals, itemized feature breakdowns, pricing tiers, consistency test runs, missing-information Q&A, scope creep warnings, and client approval statuses)

---

## 2. Core End-to-End Workflow (From Proposal)

Implement a seamless four-stage pipeline:

1. **Client Intake & Requirement Capture:**
   - Studio enters the client's name, business context, and a plain-language brief (target pages, WordPress/WooCommerce features, design preferences, third-party integrations, hourly rate / currency preference).
2. **AI Requirement Decomposition & Price Recommendation:**
   - Backend sends a structured prompt to the Google Gemini API.
   - Gemini extracts explicit and implicit technical deliverables, assigns complexity levels, estimates development hours, calculates itemized costs, detects missing information, and generates a scope-creep exclusion list.
3. **Live Wireframe & Component Preview:**
   - Using the structured JSON output from Gemini, the frontend dynamically renders an interactive visual wireframe preview of the proposed website (navigation bar, hero section, product/service grids, checkout/booking modules, footer, and page tabs).
4. **Interactive Client Negotiation & Approval Portal (`/p/:slug`):**
   - Generates a private, shareable, sanitized public link (`/p/:slug`) for the client (no internal studio notes or private drafts exposed).
   - Clients can toggle optional add-on features on/off, watch the total price and estimated hours update deterministically in real time, review what is *not* included, and click **Approve Proposal** to lock in the scope.

---

## 3. Mandatory Instructor Enhancements (CRITICAL — Must Be Fully Implemented)

The instructor approved the proposal specifically requiring these **four features**. Make them first-class citizens in both the backend schema and the frontend UI:

### Feature A: Missing-Information Questions (When the Client Brief Is Incomplete)
- **Purpose:** Prevent guesswork when a client submits a vague brief (e.g., *"I need an online store with payment gateways"*).
- **Backend Logic:**
  - When analyzing the brief, Gemini must evaluate completeness (`completenessScore`: 0–100) and generate a list of targeted **missing-information questions** (e.g., *Which payment gateways? Stripe, JazzCash, EasyPaisa, or Cash on Delivery?*, *Approximate number of products?*, *Do you already have hosting and a domain?*, *Do you need multi-currency or multilingual support?*).
  - Store each question with: `id`, `question`, `category` (e.g., Technical, Design, Content, Payments, Timeline), `whyItMatters`, and `impactOnPrice` (e.g., `Low`, `Medium`, `High`).
- **Frontend UI:**
  - Display a prominent **"Clarification Needed"** panel whenever `completenessScore < 85` or questions exist.
  - Allow the developer/client to answer the questions right in the UI and click **"Re-Run Scoping with Answers"** to regenerate a more accurate quote and wireframe.

### Feature B: Itemized Price Reason with Hours & Complexity Level
- **Purpose:** Justify every dollar of the recommended price transparently so freelancers can defend their quotes.
- **Backend Logic:**
  - Every single feature/deliverable in the proposal JSON must include:
    - `name` (string)
    - `description` (string)
    - `category` (e.g., `Core Setup`, `Design`, `WooCommerce`, `Integrations`, `SEO`)
    - `isOptional` (boolean — optional add-ons can be toggled on `/p/:slug`)
    - `complexity` (`Low` | `Medium` | `High` | `Very High`)
    - `estimatedHours` (number)
    - `hourlyRate` (number, pulled from studio settings)
    - `calculatedCost` (number — computed **deterministically on the backend** as `estimatedHours * hourlyRate * complexityMultiplier`, never trusted blindly from the LLM)
    - `priceReason` (string — a clear, plain-English justification explaining *why* this feature takes those hours and carries that complexity level)
- **Frontend UI:**
  - Show a clean itemized breakdown table with color-coded **Complexity Badges** (`Low`, `Medium`, `High`, `Very High`), **Estimated Hours**, **Line-Item Price**, and an expandable/inline **"Price Reason"** explanation for every feature.
  - Clearly show the formula used for calculation so pricing is fully auditable.

### Feature C: Multi-Run Consistency & Price-Variance Tester
- **Purpose:** Academically evaluate LLM stability by testing the *same* client brief multiple times and visualizing how the price changes across runs.
- **Backend Logic:**
  - Build a dedicated API endpoint: `POST /api/proposals/:id/consistency-test` accepting `{ runs: number }` (default `3` or `5`, max `5`).
  - Run the exact same client brief through the Gemini API `N` times independently and store every run in PostgreSQL (`consistency_test_runs` table) with: `runNumber`, `totalPrice`, `totalHours`, `featureCount`, `completenessScore`, `timestamp`, and `rawJsonSummary`.
  - Compute summary statistics on the backend:
    - `minPrice`, `maxPrice`, `averagePrice`
    - `priceSpread` (`maxPrice - minPrice`)
    - `variancePercent` (`((maxPrice - minPrice) / averagePrice) * 100`)
    - `standardDeviation`
- **Frontend UI:**
  - Add a **"Test Pricing Consistency"** tab/section inside the studio dashboard for each proposal.
  - Include a button to run the same brief multiple times (e.g., 3x or 5x).
  - Display:
    - A side-by-side comparison table of each run (Run #, Total Price, Total Hours, Feature Count, Delta vs. Average).
    - A clean bar/line chart showing the price fluctuation across runs.
    - Key metric cards: **Min Price**, **Max Price**, **Average Price**, **Price Change / Spread**, and **Stability %**.

### Feature D: Scope Creep Warning List (Excluded from Base Price)
- **Purpose:** Eliminate mid-project disputes by explicitly listing features that clients often assume are included—but are **NOT** part of the base quote.
- **Backend Logic:**
  - Gemini must generate a dedicated `scopeCreepWarnings` array for every proposal containing realistic exclusions tailored to the client's brief (e.g., *Multilingual Translation*, *Custom Logo & Brand Identity*, *Ongoing Monthly Maintenance*, *Premium Paid Plugin Licenses*, *Manual Product Data Entry*, *Advanced Technical SEO Audit*, *Copywriting*).
  - Each item must include:
    - `feature` (string)
    - `reasonExcluded` (string)
    - `riskLevel` (`Low` | `Medium` | `High`)
    - `estimatedExtraCost` (number or range string, so clients know what it would cost if added later)
- **Frontend UI:**
  - Render a visually distinct **"Scope Creep Warning — Not Included in Base Price"** section with warning badges on **both** the internal Studio Dashboard and the public Client Approval Portal (`/p/:slug`).
  - Require the client to acknowledge the exclusions (e.g., a checkbox: *"I understand these items are excluded from the base price"*) before submitting formal approval.

---

## 4. Database Schema Requirements (PostgreSQL)

Create clean migrations/schema models for at least the following tables:
- `users` (Clerk user ID, studio name, default hourly rate, currency)
- `proposals` (id, owner_id, slug, client_name, business_context, raw_brief, completeness_score, status [`draft`, `sent`, `approved`], wireframe_json, base_price, total_price, total_hours, created_at, updated_at)
- `proposal_features` (id, proposal_id, name, description, category, is_optional, is_selected, complexity, estimated_hours, calculated_cost, price_reason)
- `missing_info_questions` (id, proposal_id, question, category, why_it_matters, impact_on_price, answer)
- `scope_creep_warnings` (id, proposal_id, feature, reason_excluded, risk_level, estimated_extra_cost)
- `consistency_test_runs` (id, proposal_id, batch_id, run_number, total_price, total_hours, feature_count, delta_from_avg, created_at)

---

## 5. Strict JSON Output Schema for Gemini

Enforce a deterministic JSON schema when calling the Google Gemini API so responses reliably drive the UI and backend math:

```json
{
  "completenessScore": 72,
  "projectTitle": "string",
  "summary": "string",
  "missingInfoQuestions": [
    {
      "question": "string",
      "category": "Payments",
      "whyItMatters": "string",
      "impactOnPrice": "High"
    }
  ],
  "features": [
    {
      "name": "string",
      "description": "string",
      "category": "WooCommerce",
      "isOptional": false,
      "complexity": "Medium",
      "estimatedHours": 8,
      "priceReason": "string"
    }
  ],
  "scopeCreepWarnings": [
    {
      "feature": "string",
      "reasonExcluded": "string",
      "riskLevel": "High",
      "estimatedExtraCost": "$250 - $400"
    }
  ],
  "wireframe": {
    "brandName": "string",
    "navLinks": ["Home", "Shop", "About", "Contact"],
    "sections": [
      {
        "type": "hero",
        "heading": "string",
        "subheading": "string",
        "ctaText": "string"
      }
    ]
  }
}
```

> **Important:** The backend must compute `calculatedCost` and `totalPrice` from `estimatedHours`, `complexity`, and the studio's `hourlyRate` rather than relying on the LLM for arithmetic.

---

## 6. Security & Design Guidelines

- **Owner-Scoped Queries:** Every studio dashboard endpoint must verify the authenticated Clerk `userId` owns the requested proposal.
- **Public vs. Private Route Separation:** `/p/:slug` only returns sanitized proposal data (no internal studio notes or consistency test logs unless explicitly toggled public).
- **UI/UX Polish:** Use a modern, clean SaaS design (subtle borders, clear typography, responsive layout, loading skeletons during AI generation, clear empty states, and smooth interactive toggles on `/p/:slug`).
- **Error Handling:** Gracefully handle Gemini API failures, rate limits, or malformed JSON with automatic retry/fallback validation and user-friendly toast messages.

---

## 7. Build Order & Verification

1. Set up the project structure, PostgreSQL schema, and environment variables (`.env.example`).
2. Implement Clerk auth middleware and multi-tenant API routes.
3. Build the Gemini structured-output scoping service + deterministic pricing calculator.
4. Implement all four instructor-mandated features (Missing-Info Questions, Price Reasons w/ Hours & Complexity, Multi-Run Consistency Tester, and Scope Creep Warnings).
5. Build the Studio Dashboard, Live JSON-Driven Wireframe Previewer, and Interactive Client Approval Portal (`/p/:slug`).
6. Verify end-to-end with a sample vague WordPress/WooCommerce brief (e.g., *"I need an online store for my clothing brand with payment gateways and delivery tracking"*).