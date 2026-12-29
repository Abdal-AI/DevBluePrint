import { config } from '../config.js';
import type { ComplexityLevel, ImpactLevel, RiskLevel } from '../../shared/types.js';

const GEMINI_FLASH_URL =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';
const SHORT_TIMEOUT_MS = 7000;

export interface LiteResult<T> {
  data: T;
  source: 'gemini' | 'local';
}

/**
 * Lightweight Gemini API helper strictly using standard generateContent endpoint.
 * Timeout: 7 seconds. Returns null silently on missing key, error, timeout, or empty output.
 * Parses text strictly from: data.candidates[0].content.parts[0].text
 */
async function callGeminiLite(prompt: string): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim() || config.geminiApiKey;
  if (!apiKey) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), SHORT_TIMEOUT_MS);

  try {
    const response = await fetch(GEMINI_FLASH_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [{ text: prompt }],
          },
        ],
      }),
      signal: controller.signal,
    });

    if (!response.ok) return null;
    const data = (await response.json()) as {
      candidates?: Array<{
        content?: {
          parts?: Array<{ text?: string }>;
        };
      }>;
    };

    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    return typeof text === 'string' && text.trim().length > 0 ? text.trim() : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function tryParseJson<T>(raw: string | null): T | null {
  if (!raw) return null;
  try {
    const cleaned = raw
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/```\s*$/i, '')
      .trim();
    return JSON.parse(cleaned) as T;
  } catch {
    return null;
  }
}

/**
 * Helper Task 1: Polish client's rough notes into a clean hero headline & tagline.
 */
export async function polishHeroCopy(input: {
  brandName: string;
  websiteTypeLabel: string;
  rawBrief: string;
  fallbackHeadline: string;
  fallbackTagline: string;
}): Promise<LiteResult<{ headline: string; tagline: string }>> {
  const prompt = `You are a sharp copywriter. Polish the client's rough brief into a concise website hero headline (max 9 words) and tagline (max 14 words).
Brand: ${input.brandName}
Website Type: ${input.websiteTypeLabel}
Client Notes: ${input.rawBrief.slice(0, 500)}
Return ONLY valid JSON: {"headline":"...","tagline":"..."}`;

  const parsed = tryParseJson<{ headline?: string; tagline?: string }>(await callGeminiLite(prompt));
  if (parsed?.headline && parsed?.tagline) {
    return {
      data: {
        headline: parsed.headline.trim().slice(0, 120),
        tagline: parsed.tagline.trim().slice(0, 180),
      },
      source: 'gemini',
    };
  }
  return {
    data: { headline: input.fallbackHeadline, tagline: input.fallbackTagline },
    source: 'local',
  };
}

/**
 * Helper Task 2: Suggest 3–5 clarification questions for incomplete or vague briefs.
 */
export async function suggestClarificationQuestions(input: {
  brandName: string;
  websiteTypeLabel: string;
  rawBrief: string;
  fallback: Array<{
    question: string;
    category: string;
    whyItMatters: string;
    impactOnPrice: ImpactLevel;
  }>;
}): Promise<
  LiteResult<
    Array<{
      question: string;
      category: string;
      whyItMatters: string;
      impactOnPrice: ImpactLevel;
    }>
  >
> {
  const prompt = `Given this vague website brief, suggest 4 crisp clarification questions to ask the client before quoting.
Brand: ${input.brandName} (${input.websiteTypeLabel})
Brief: ${input.rawBrief.slice(0, 500)}
Return ONLY a valid JSON array: [{"question":"...","category":"Payments|Technical|Design|Content|Timeline","whyItMatters":"...","impactOnPrice":"Low|Medium|High"}]`;

  const parsed = tryParseJson<
    Array<{ question?: string; category?: string; whyItMatters?: string; impactOnPrice?: string }>
  >(await callGeminiLite(prompt));

  if (Array.isArray(parsed) && parsed.length >= 2) {
    const valid = parsed
      .filter((q) => q.question && q.whyItMatters)
      .slice(0, 5)
      .map((q) => ({
        question: String(q.question).trim(),
        category: String(q.category || 'Technical').trim(),
        whyItMatters: String(q.whyItMatters).trim(),
        impactOnPrice: (['Low', 'Medium', 'High'].includes(String(q.impactOnPrice))
          ? q.impactOnPrice
          : 'Medium') as ImpactLevel,
      }));
    if (valid.length >= 2) {
      return { data: valid, source: 'gemini' };
    }
  }
  return { data: input.fallback, source: 'local' };
}

/**
 * Helper Task 3: Generate brief scope creep warning bullets for potential hidden extras.
 */
export async function generateScopeCreepBullets(input: {
  brandName: string;
  websiteTypeLabel: string;
  rawBrief: string;
  currency: string;
  fallback: Array<{
    feature: string;
    reasonExcluded: string;
    riskLevel: RiskLevel;
    estimatedExtraCost: string;
  }>;
}): Promise<
  LiteResult<
    Array<{
      feature: string;
      reasonExcluded: string;
      riskLevel: RiskLevel;
      estimatedExtraCost: string;
    }>
  >
> {
  const prompt = `List 4 realistic out-of-scope extras (scope creep warnings) NOT included in the base build for this website.
Brand: ${input.brandName} (${input.websiteTypeLabel})
Brief: ${input.rawBrief.slice(0, 400)}
Currency: ${input.currency}
Return ONLY a valid JSON array: [{"feature":"...","reasonExcluded":"short 1-sentence reason","riskLevel":"Low|Medium|High","estimatedExtraCost":"range in ${input.currency}"}]`;

  const parsed = tryParseJson<
    Array<{
      feature?: string;
      reasonExcluded?: string;
      riskLevel?: string;
      estimatedExtraCost?: string;
    }>
  >(await callGeminiLite(prompt));

  if (Array.isArray(parsed) && parsed.length >= 2) {
    const valid = parsed
      .filter((w) => w.feature && w.reasonExcluded)
      .slice(0, 6)
      .map((w) => ({
        feature: String(w.feature).trim(),
        reasonExcluded: String(w.reasonExcluded).trim(),
        riskLevel: (['Low', 'Medium', 'High'].includes(String(w.riskLevel))
          ? w.riskLevel
          : 'Medium') as RiskLevel,
        estimatedExtraCost: String(w.estimatedExtraCost || 'Quoted separately').trim(),
      }));
    if (valid.length >= 2) {
      return { data: valid, source: 'gemini' };
    }
  }
  return { data: input.fallback, source: 'local' };
}

/**
 * Helper Task 4: Write short, plain-English per-feature justification notes explaining hours & cost.
 */
export async function writeFeatureJustifications(input: {
  websiteTypeLabel: string;
  features: Array<{ name: string; complexity: ComplexityLevel; estimatedHours: number; fallbackReason: string }>;
}): Promise<LiteResult<Record<string, string>>> {
  const featureList = input.features
    .slice(0, 10)
    .map((f, i) => `${i + 1}. "${f.name}" (${f.complexity}, ${f.estimatedHours}h)`)
    .join('\n');

  const prompt = `Write one short plain-English sentence per feature explaining why it requires those hours and complexity for a ${input.websiteTypeLabel}.
Features:
${featureList}
Return ONLY a valid JSON object mapping each exact feature name to its 1-sentence justification.`;

  const parsed = tryParseJson<Record<string, string>>(await callGeminiLite(prompt));
  if (parsed && typeof parsed === 'object') {
    const out: Record<string, string> = {};
    let hits = 0;
    for (const f of input.features) {
      const text = parsed[f.name];
      if (typeof text === 'string' && text.trim().length > 10) {
        out[f.name] = text.trim();
        hits++;
      } else {
        out[f.name] = f.fallbackReason;
      }
    }
    if (hits > 0) return { data: out, source: 'gemini' };
  }

  const fallbackMap: Record<string, string> = {};
  for (const f of input.features) fallbackMap[f.name] = f.fallbackReason;
  return { data: fallbackMap, source: 'local' };
}
