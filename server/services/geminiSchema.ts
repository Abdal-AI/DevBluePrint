import { Type } from '@google/genai';
import { z } from 'zod';

export const ComplexityEnum = z.enum(['Low', 'Medium', 'High', 'Very High']);
export const ImpactEnum = z.enum(['Low', 'Medium', 'High']);
export const RiskEnum = z.enum(['Low', 'Medium', 'High']);

export const WireframeSectionTypeEnum = z.enum([
  'hero',
  'features',
  'product-grid',
  'service-grid',
  'stats',
  'testimonials',
  'checkout',
  'booking',
  'cta',
  'faq',
  'about',
  'contact',
  'gallery',
  'tracking',
]);

export const AIScopingOutputSchema = z.object({
  completenessScore: z.number().min(0).max(100),
  projectTitle: z.string().min(3).max(140),
  summary: z.string().min(10).max(1000),
  missingInfoQuestions: z
    .array(
      z.object({
        question: z.string().min(5),
        category: z.string().min(2),
        whyItMatters: z.string().min(5),
        impactOnPrice: ImpactEnum,
      })
    )
    .default([]),
  features: z
    .array(
      z.object({
        name: z.string().min(2),
        description: z.string().min(5),
        category: z.string().min(2),
        isOptional: z.boolean(),
        complexity: ComplexityEnum,
        estimatedHours: z.number().positive().max(400),
        priceReason: z.string().min(8),
      })
    )
    .min(1),
  scopeCreepWarnings: z
    .array(
      z.object({
        feature: z.string().min(2),
        reasonExcluded: z.string().min(5),
        riskLevel: RiskEnum,
        estimatedExtraCost: z.string().min(1),
      })
    )
    .min(1),
  wireframe: z.object({
    brandName: z.string().min(1),
    tagline: z.string().optional(),
    primaryColor: z.string().optional(),
    navLinks: z.array(z.string().min(1)).min(2).max(7),
    footerLinks: z.array(z.string()).optional(),
    sections: z
      .array(
        z.object({
          type: WireframeSectionTypeEnum,
          heading: z.string().min(2),
          subheading: z.string().optional(),
          ctaText: z.string().optional(),
          page: z.string().optional(),
          items: z
            .array(
              z.object({
                title: z.string(),
                subtitle: z.string().optional(),
                price: z.string().optional(),
                tag: z.string().optional(),
              })
            )
            .optional(),
        })
      )
      .min(2),
  }),
});

export type ValidatedAIScopingOutput = z.infer<typeof AIScopingOutputSchema>;

/**
 * Strict Gemini Structured Output schema passed via config.responseSchema
 */
export const GEMINI_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  required: [
    'completenessScore',
    'projectTitle',
    'summary',
    'missingInfoQuestions',
    'features',
    'scopeCreepWarnings',
    'wireframe',
  ],
  properties: {
    completenessScore: {
      type: Type.INTEGER,
      description: '0-100 score evaluating how complete and unambiguous the client brief is.',
    },
    projectTitle: {
      type: Type.STRING,
      description: 'Concise professional proposal title.',
    },
    summary: {
      type: Type.STRING,
      description: '2-3 sentence executive summary of the proposed build.',
    },
    missingInfoQuestions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        required: ['question', 'category', 'whyItMatters', 'impactOnPrice'],
        properties: {
          question: { type: Type.STRING },
          category: { type: Type.STRING },
          whyItMatters: { type: Type.STRING },
          impactOnPrice: { type: Type.STRING, enum: ['Low', 'Medium', 'High'] },
        },
      },
    },
    features: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        required: [
          'name',
          'description',
          'category',
          'isOptional',
          'complexity',
          'estimatedHours',
          'priceReason',
        ],
        properties: {
          name: { type: Type.STRING },
          description: { type: Type.STRING },
          category: { type: Type.STRING },
          isOptional: { type: Type.BOOLEAN },
          complexity: { type: Type.STRING, enum: ['Low', 'Medium', 'High', 'Very High'] },
          estimatedHours: { type: Type.NUMBER },
          priceReason: { type: Type.STRING },
        },
      },
    },
    scopeCreepWarnings: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        required: ['feature', 'reasonExcluded', 'riskLevel', 'estimatedExtraCost'],
        properties: {
          feature: { type: Type.STRING },
          reasonExcluded: { type: Type.STRING },
          riskLevel: { type: Type.STRING, enum: ['Low', 'Medium', 'High'] },
          estimatedExtraCost: { type: Type.STRING },
        },
      },
    },
    wireframe: {
      type: Type.OBJECT,
      required: ['brandName', 'navLinks', 'sections'],
      properties: {
        brandName: { type: Type.STRING },
        tagline: { type: Type.STRING },
        primaryColor: { type: Type.STRING },
        navLinks: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        footerLinks: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        sections: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            required: ['type', 'heading'],
            properties: {
              type: {
                type: Type.STRING,
                enum: [
                  'hero',
                  'features',
                  'product-grid',
                  'service-grid',
                  'stats',
                  'testimonials',
                  'checkout',
                  'booking',
                  'cta',
                  'faq',
                  'about',
                  'contact',
                  'gallery',
                  'tracking',
                ],
              },
              heading: { type: Type.STRING },
              subheading: { type: Type.STRING },
              ctaText: { type: Type.STRING },
              page: { type: Type.STRING },
              items: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  required: ['title'],
                  properties: {
                    title: { type: Type.STRING },
                    subtitle: { type: Type.STRING },
                    price: { type: Type.STRING },
                    tag: { type: Type.STRING },
                  },
                },
              },
            },
          },
        },
      },
    },
  },
};
