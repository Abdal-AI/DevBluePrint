import { formatCurrency } from '../../shared/pricing.js';
import {
  detectWebsiteType,
  WEBSITE_TYPE_MAP,
  type WebsiteTypeId,
} from '../../shared/templateTypes.js';
import type { AIScopingOutput, CurrencyCode } from '../../shared/types.js';
import {
  generateScopeCreepBullets,
  polishHeroCopy,
  suggestClarificationQuestions,
  writeFeatureJustifications,
} from './geminiLiteClient.js';

export interface ScopingPromptContext {
  clientName: string;
  businessContext: string;
  rawBrief: string;
  targetPages?: string;
  designPreferences?: string;
  integrations?: string;
  platformFocus: 'WordPress' | 'WooCommerce' | 'Custom Web';
  currency: CurrencyCode;
  hourlyRate: number;
  answeredQuestions?: Array<{ question: string; category: string; answer: string }>;
  consistencyRunSeed?: number;
}

export interface ScopingGenerationResult {
  output: AIScopingOutput;
  engine: 'gemini' | 'demo-fallback';
}

/**
 * Hybrid Scoping Engine:
 * 1. Builds a deterministic, niche-accurate scope & 18-type preview structure locally (instant, zero failure).
 * 2. Runs up to 4 lightweight Gemini `gemini-2.5-flash:generateContent` helper tasks in parallel
 *    (hero copy polish, clarification questions, scope creep bullets, per-feature justifications).
 * 3. Silently falls back to local copy if the API key is missing, rate-limited, fails, or times out.
 */
export async function generateScopingOutput(
  ctx: ScopingPromptContext
): Promise<ScopingGenerationResult> {
  const localOutput = buildLocalHybridScope(ctx);
  const websiteTypeId = detectWebsiteType(
    `${ctx.rawBrief} ${ctx.businessContext} ${ctx.targetPages || ''}`,
    ctx.platformFocus
  );
  const typeMeta = WEBSITE_TYPE_MAP[websiteTypeId];

  // Skip external calls on synthetic multi-run variance checks to keep tests fast & deterministic
  if (ctx.consistencyRunSeed !== undefined) {
    return { output: localOutput, engine: 'demo-fallback' };
  }

  const heroSection = localOutput.wireframe.sections[0];
  const [heroRes, questionsRes, warningsRes, reasonsRes] = await Promise.all([
    polishHeroCopy({
      brandName: ctx.clientName.trim() || 'Your Brand',
      websiteTypeLabel: typeMeta.label,
      rawBrief: ctx.rawBrief,
      fallbackHeadline: heroSection?.heading || typeMeta.heroTitleDefault(ctx.clientName || 'Your Brand'),
      fallbackTagline: localOutput.wireframe.tagline || typeMeta.taglineDefault,
    }),
    suggestClarificationQuestions({
      brandName: ctx.clientName.trim() || 'Your Brand',
      websiteTypeLabel: typeMeta.label,
      rawBrief: ctx.rawBrief,
      fallback: localOutput.missingInfoQuestions,
    }),
    generateScopeCreepBullets({
      brandName: ctx.clientName.trim() || 'Your Brand',
      websiteTypeLabel: typeMeta.label,
      rawBrief: ctx.rawBrief,
      currency: ctx.currency,
      fallback: localOutput.scopeCreepWarnings,
    }),
    writeFeatureJustifications({
      websiteTypeLabel: typeMeta.label,
      features: localOutput.features.map((f) => ({
        name: f.name,
        complexity: f.complexity,
        estimatedHours: f.estimatedHours,
        fallbackReason: f.priceReason,
      })),
    }),
  ]);

  const anyGemini =
    heroRes.source === 'gemini' ||
    questionsRes.source === 'gemini' ||
    warningsRes.source === 'gemini' ||
    reasonsRes.source === 'gemini';

  const updatedSections = [...localOutput.wireframe.sections];
  if (updatedSections[0]) {
    updatedSections[0] = {
      ...updatedSections[0],
      heading: heroRes.data.headline,
      subheading: heroRes.data.tagline,
    };
  }

  return {
    engine: anyGemini ? 'gemini' : 'demo-fallback',
    output: {
      ...localOutput,
      missingInfoQuestions: questionsRes.data,
      scopeCreepWarnings: warningsRes.data,
      features: localOutput.features.map((f) => ({
        ...f,
        priceReason: reasonsRes.data[f.name] || f.priceReason,
      })),
      wireframe: {
        ...localOutput.wireframe,
        tagline: heroRes.data.tagline,
        sections: updatedSections,
      },
    },
  };
}

function buildLocalHybridScope(ctx: ScopingPromptContext): AIScopingOutput {
  const combined = `${ctx.rawBrief} ${ctx.businessContext} ${ctx.integrations || ''} ${ctx.targetPages || ''}`;
  const lower = combined.toLowerCase();
  const typeId: WebsiteTypeId = detectWebsiteType(combined, ctx.platformFocus);
  const meta = WEBSITE_TYPE_MAP[typeId];

  const isStoreLike = typeId === 'ecommerce' || typeId === 'marketplace';
  const hasDeliveryTracking = /track|delivery|shipping|courier|tcs|leopards|dispatch/.test(lower);
  const hasBooking = typeId === 'booking' || typeId === 'healthcare' || /book|appointment|reservation/.test(lower);
  const hasSpecificGateway = /stripe|paypal|jazzcash|easypaisa|razorpay|payfast/.test(lower);
  const hasProductCount = /\b\d{1,5}\s*(product|sku|item)/.test(lower);
  const hasHostingMention = /hosting|domain|cpanel|server|cloudflare|siteground|hostinger/.test(lower);

  const answered = (ctx.answeredQuestions ?? []).filter((q) => q.answer && q.answer.trim().length > 0);
  const answersText = answered.map((a) => a.answer.toLowerCase()).join(' ');

  let completeness = 55;
  if (ctx.rawBrief.trim().length > 130) completeness += 10;
  if (ctx.businessContext.trim().length > 20) completeness += 6;
  if (ctx.targetPages?.trim()) completeness += 6;
  if (ctx.designPreferences?.trim()) completeness += 5;
  if (hasSpecificGateway || /stripe|jazzcash|easypaisa|cod|paypal/.test(answersText)) completeness += 6;
  if (hasProductCount || /\b\d+/.test(answersText)) completeness += 5;
  if (hasHostingMention || /hosting|domain/.test(answersText)) completeness += 5;
  completeness += Math.min(24, answered.length * 7);
  completeness = Math.min(96, Math.max(44, completeness));

  const seed = ctx.consistencyRunSeed;
  const jitter = (base: number, step: number): number => {
    if (seed === undefined) return base;
    const wave = Math.sin((seed + 1) * 2.13 + base * 0.77);
    const delta = Math.round(wave * step * 2) / 2;
    return Math.max(1, base + delta);
  };

  const brandName = ctx.clientName.trim() || 'Your Brand';
  const currency = ctx.currency;
  const rangeStr = (lowUsd: number, highUsd: number) => {
    const rate =
      currency === 'PKR'
        ? 278
        : currency === 'EUR'
        ? 0.92
        : currency === 'GBP'
        ? 0.79
        : currency === 'CAD'
        ? 1.38
        : currency === 'AUD'
        ? 1.52
        : 1;
    const lo = Math.round((lowUsd * rate) / 10) * 10;
    const hi = Math.round((highUsd * rate) / 10) * 10;
    return `${formatCurrency(lo, currency)} - ${formatCurrency(hi, currency)}`;
  };

  const missingInfoQuestions: AIScopingOutput['missingInfoQuestions'] = [];
  if (isStoreLike && !hasSpecificGateway && !/stripe|jazzcash|easypaisa|cod|paypal/.test(answersText)) {
    missingInfoQuestions.push({
      question: 'Which payment gateways should be enabled at launch (Stripe, PayPal, JazzCash, EasyPaisa, or Cash on Delivery)?',
      category: 'Payments',
      whyItMatters: 'Each payment gateway requires separate API credentials, webhook verification, and sandbox QA testing.',
      impactOnPrice: 'High',
    });
  }
  if (!hasHostingMention && !/hosting|domain/.test(answersText)) {
    missingInfoQuestions.push({
      question: 'Do you already own a domain name and hosting plan, or should we set those up for you?',
      category: 'Infrastructure',
      whyItMatters: 'DNS, SSL certificates, staging sync, and server caching depend on your hosting stack.',
      impactOnPrice: 'Medium',
    });
  }
  if (!ctx.designPreferences?.trim() && !/brand|logo|color|minimal|modern/.test(answersText)) {
    missingInfoQuestions.push({
      question: 'Do you already have a logo, brand colors, and visual assets ready for launch?',
      category: 'Design',
      whyItMatters: 'Creating visual direction and placeholder assets from scratch adds design hours prior to buildout.',
      impactOnPrice: 'Medium',
    });
  }
  if (!/week|month|deadline|launch/.test(`${lower} ${answersText}`)) {
    missingInfoQuestions.push({
      question: 'What is your target launch date and who will provide final content approval?',
      category: 'Timeline',
      whyItMatters: 'Tighter timelines require parallel sprint allocation and prioritized QA cycles.',
      impactOnPrice: 'Low',
    });
  }
  if (typeId === 'ecommerce' && !hasProductCount && !/\d+/.test(answersText)) {
    missingInfoQuestions.push({
      question: 'Approximately how many products/SKUs and variants will be included at launch?',
      category: 'Technical',
      whyItMatters: 'Filtering performance, database indexing, and catalog setup scale with product count.',
      impactOnPrice: 'High',
    });
  }

  const features: AIScopingOutput['features'] = [
    {
      name: `${ctx.platformFocus} Core Architecture & Staging Setup`,
      description: 'Configure core environment, SSL, automated daily backups, security hardening, and clean URL routing.',
      category: 'Core Setup',
      isOptional: false,
      complexity: 'Low',
      estimatedHours: jitter(6, 1),
      priceReason: 'Establishes a secure, backed-up production and staging foundation with transactional email delivery.',
    },
    {
      name: `${meta.shortLabel} Responsive UI & Navigation System`,
      description: `Custom mobile-first design implementing tailored sections and navigation (${meta.navLinks.join(', ')}).`,
      category: 'Design',
      isOptional: false,
      complexity: 'Medium',
      estimatedHours: jitter(14, 2),
      priceReason: 'Covers responsive desktop/tablet/mobile layouts, typography tokens, and reusable section components.',
    },
  ];

  if (isStoreLike) {
    features.push(
      {
        name: typeId === 'marketplace' ? 'Multi-Vendor Storefronts & Commission Engine' : 'Catalog, Variants & Category Filtering',
        description:
          typeId === 'marketplace'
            ? 'Vendor onboarding dashboard, product approval queue, commission splits, and payout tracking.'
            : 'Product archives, category/price filters, variant swatches, inventory sync, and slide-out cart drawer.',
        category: 'WooCommerce',
        isOptional: false,
        complexity: typeId === 'marketplace' ? 'Very High' : 'High',
        estimatedHours: jitter(typeId === 'marketplace' ? 24 : 15, 2),
        priceReason:
          typeId === 'marketplace'
            ? 'Vendor role permissions, commission calculations, and multi-seller order splitting carry Very High complexity.'
            : 'Attribute filtering, variable inventory rules, and mobile card usability require careful engineering.',
      },
      {
        name: 'Checkout & Payment Gateway Integration',
        description: 'Configured payment gateways, webhook checks, automated order receipts, and mobile checkout QA.',
        category: 'WooCommerce',
        isOptional: false,
        complexity: 'High',
        estimatedHours: jitter(11, 1.5),
        priceReason: 'Revenue-critical checkout flows require end-to-end sandbox validation and failure recovery states.',
      }
    );
  } else if (typeId === 'lms') {
    features.push({
      name: 'Course Builder, Lessons, Quizzes & Certificates',
      description: 'Structured curriculum modules, student progress tracking, quiz grading, and downloadable PDF certificates.',
      category: 'LMS',
      isOptional: false,
      complexity: 'High',
      estimatedHours: jitter(18, 2),
      priceReason: 'Role-gated student access, quiz logic, and progress persistence require multi-state backend setup.',
    });
  } else if (typeId === 'saas') {
    features.push({
      name: 'Interactive App Dashboard & Pricing Tier Module',
      description: 'Product showcase, interactive KPI/chart dashboard previews, monthly/annual billing toggle, and onboarding CTA.',
      category: 'Product UI',
      isOptional: false,
      complexity: 'High',
      estimatedHours: jitter(16, 2),
      priceReason: 'Data visualizations, responsive dashboard states, and conversion-tuned pricing tiers add UI complexity.',
    });
  } else if (typeId === 'realestate') {
    features.push({
      name: 'Property Directory, Search Filters & Tour Scheduler',
      description: 'Filter listings by price, bedrooms, and location with map overview and private viewing booking form.',
      category: 'Listings',
      isOptional: false,
      complexity: 'High',
      estimatedHours: jitter(15, 2),
      priceReason: 'Faceted search queries and custom property post schemas require structured database indexing.',
    });
  } else if (typeId === 'nonprofit') {
    features.push({
      name: 'Donation Campaigns & Live Progress Meters',
      description: 'Recurring/one-time donation options, campaign goal bars, automated donor receipts, and impact counters.',
      category: 'Donations',
      isOptional: false,
      complexity: 'High',
      estimatedHours: jitter(13, 1.5),
      priceReason: 'Secure donor payment flows and real-time campaign goal calculations require verified webhook updates.',
    });
  } else if (hasBooking) {
    features.push({
      name: 'Online Booking Calendar & Automated Reminders',
      description: 'Service selection, live availability slots, double-booking protection, and email/SMS confirmations.',
      category: 'Integrations',
      isOptional: false,
      complexity: 'High',
      estimatedHours: jitter(12, 1.5),
      priceReason: 'Time-slot conflict prevention, reminders, and calendar sync push scheduling modules into High complexity.',
    });
  } else {
    features.push({
      name: `${meta.shortLabel} Core Content & Interactive Modules`,
      description: `Build primary dynamic sections tailored to ${meta.label} with easy CMS editing and contact/lead capture.`,
      category: 'Core Build',
      isOptional: false,
      complexity: 'Medium',
      estimatedHours: jitter(12, 1.5),
      priceReason: 'Tailoring custom layouts, interactive filters/tabs, and lead forms ensures strong conversion on all devices.',
    });
  }

  if (hasDeliveryTracking && isStoreLike) {
    features.push({
      name: 'Order & Delivery Tracking Module',
      description: 'Branded tracking page displaying fulfillment status milestones and courier lookup links.',
      category: 'Integrations',
      isOptional: false,
      complexity: 'High',
      estimatedHours: jitter(9, 1.5),
      priceReason: 'Order status lookup, courier webhooks, and error fallback states require dedicated integration QA.',
    });
  }

  features.push(
    {
      name: 'Performance Tuning, Technical SEO & Launch QA',
      description: 'Caching, WebP optimization, Core Web Vitals, XML sitemap, schema markup, and cross-browser launch QA.',
      category: 'SEO',
      isOptional: false,
      complexity: 'Medium',
      estimatedHours: jitter(8, 1),
      priceReason: 'Ensures fast mobile load times, search visibility, and clean cross-device rendering before go-live.',
    },
    {
      name: 'WhatsApp Quick Chat & Support Automation',
      description: 'Floating WhatsApp widget with pre-filled inquiry messages and quick-reply hours notice.',
      category: 'Integrations',
      isOptional: true,
      complexity: 'Low',
      estimatedHours: jitter(4, 0.5),
      priceReason: 'Lightweight integration covering widget placement, mobile tap ergonomics, and greeting configuration.',
    },
    {
      name: 'Email Newsletter & Lead Nurture Automation',
      description: 'Subscription form connected to Mailchimp/FluentCRM with automated welcome email flow.',
      category: 'Marketing',
      isOptional: true,
      complexity: 'Medium',
      estimatedHours: jitter(6, 1),
      priceReason: 'Includes list sync, SPF/DKIM email authentication checks, and welcome automation testing.',
    },
    {
      name: 'Multi-Language & RTL Layout Support',
      description: 'Add a secondary language switcher with full right-to-left CSS mirroring and translated UI labels.',
      category: 'Integrations',
      isOptional: true,
      complexity: 'Very High',
      estimatedHours: jitter(12, 2),
      priceReason: 'Internationalizing templates, RTL layouts, and transactional notifications adds high QA overhead.',
    },
    {
      name: 'GA4 Analytics & Conversion Tracking Suite',
      description: 'Configure enhanced GA4 events, form/checkout conversions, and dashboard reporting.',
      category: 'SEO',
      isOptional: true,
      complexity: 'Low',
      estimatedHours: jitter(4, 0.5),
      priceReason: 'Event tagging, deduplication checks, and funnel goal validation take ~4 structured hours.',
    }
  );

  if (seed !== undefined && seed % 2 === 1) {
    features.push({
      name: 'WCAG AA Accessibility & Keyboard Audit',
      description: 'Focus indicators, ARIA landmark checks, and contrast pass across primary templates.',
      category: 'Design',
      isOptional: false,
      complexity: 'Low',
      estimatedHours: jitter(4, 0.5),
      priceReason: 'Structured manual and automated accessibility sweep across interactive navigation and forms.',
    });
  }

  const scopeCreepWarnings: AIScopingOutput['scopeCreepWarnings'] = [
    {
      feature: 'Custom Logo Design & Full Brand Identity',
      reasonExcluded: 'Quote covers web implementation using your existing logo and colors; brand identity design is separate.',
      riskLevel: 'High',
      estimatedExtraCost: rangeStr(250, 550),
    },
    {
      feature: 'Paid Third-Party Plugin & Hosting Renewals',
      reasonExcluded: 'Commercial licenses, premium APIs, domain, and hosting bills are paid directly by the client.',
      riskLevel: 'Medium',
      estimatedExtraCost: rangeStr(120, 350),
    },
    {
      feature: 'Copywriting & Custom Photography',
      reasonExcluded: 'Final copy, legal policies, and high-res photos are supplied by the client prior to build.',
      riskLevel: 'Medium',
      estimatedExtraCost: rangeStr(200, 550),
    },
    {
      feature: 'Ongoing Monthly Maintenance & Feature Retainer',
      reasonExcluded: 'Updates, monitoring, and enhancements beyond the 14-day post-launch warranty require a care plan.',
      riskLevel: 'High',
      estimatedExtraCost: `${rangeStr(95, 220)}/mo`,
    },
    {
      feature: 'Off-Page SEO & Paid Ad Campaigns',
      reasonExcluded: 'Technical on-page SEO baseline is included; ongoing backlink outreach and ad management are excluded.',
      riskLevel: 'Low',
      estimatedExtraCost: `${rangeStr(300, 700)}/mo`,
    },
  ];

  return {
    completenessScore: completeness,
    projectTitle: `${brandName} — ${meta.label}`,
    summary: `Custom ${meta.label} for ${brandName} built with tailored navigation (${meta.navLinks.slice(0, 4).join(', ')}), responsive UX, deterministic itemized pricing, and clear scope boundaries.`,
    missingInfoQuestions: completeness >= 88 ? missingInfoQuestions.slice(0, 1) : missingInfoQuestions.slice(0, 5),
    features,
    scopeCreepWarnings,
    wireframe: {
      brandName,
      tagline: meta.taglineDefault,
      primaryColor: meta.accentColor,
      navLinks: meta.navLinks,
      footerLinks: ['Privacy Policy', 'Terms', 'Contact'],
      sections: [
        {
          type: 'hero',
          page: meta.navLinks[0],
          heading: meta.heroTitleDefault(brandName),
          subheading: ctx.businessContext || meta.heroSubtitleDefault,
          ctaText: meta.ctaPrimary,
        },
        {
          type: 'features',
          page: meta.navLinks[0],
          heading: `Built for ${meta.shortLabel}`,
          subheading: meta.taglineDefault,
          items: [
            { title: meta.ctaPrimary, subtitle: 'Primary conversion flow tailored to your audience.' },
            { title: 'Mobile-First Speed', subtitle: 'Clean responsive performance across desktop & mobile.' },
            { title: 'Easy Updates', subtitle: 'Edit pages and content anytime without touching code.' },
          ],
        },
      ],
    },
  };
}
