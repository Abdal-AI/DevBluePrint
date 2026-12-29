import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Sparkles, Wand2 } from 'lucide-react';
import type { CurrencyCode } from '@shared/types';
import { api } from '@/lib/api';
import { useStudioAuth } from '@/lib/auth';
import { ScopingGenerationSkeleton } from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/Toast';

const SAMPLE_BRIEFS = [
  {
    label: 'Vague Clothing Store',
    clientName: 'Safa Clothing Co.',
    platformFocus: 'WooCommerce' as const,
    businessContext: 'Growing online apparel brand targeting nationwide shoppers.',
    rawBrief: 'I need an online store for my clothing brand with payment gateways and delivery tracking.',
    targetPages: '',
    designPreferences: '',
    integrations: '',
  },
  {
    label: 'Organic Skincare Brand',
    clientName: 'Aura Botanicals',
    platformFocus: 'WooCommerce' as const,
    businessContext: 'Small-batch organic skincare and haircare brand selling serums and bundles online.',
    rawBrief:
      'I need a clean, warm WooCommerce store for my organic skincare and hair care brand with Cash on Delivery, JazzCash, WhatsApp support chat, and order tracking.',
    targetPages: 'Home, Shop, Track Order, About, Contact',
    designPreferences: 'Warm off-white botanical earth tones, editorial serif headings',
    integrations: 'JazzCash, EasyPaisa, WhatsApp, TCS Tracking',
  },
  {
    label: 'Dental Clinic Site',
    clientName: 'Margalla Dental Care',
    platformFocus: 'WordPress' as const,
    businessContext: 'Private specialist dental clinic with 6 doctors in Islamabad.',
    rawBrief:
      'We need a modern WordPress website with doctor profiles, treatment details, patient FAQs, and online appointment booking with Google Calendar sync and automated reminders.',
    targetPages: 'Home, Services, Doctors, About, Contact',
    designPreferences: 'Clean calm clinical teal & white layout',
    integrations: 'Google Calendar, SMTP Email, WhatsApp Chat',
  },
];

export function NewProposalPage() {
  const navigate = useNavigate();
  const { profile } = useStudioAuth();
  const { notify } = useToast();

  const [clientName, setClientName] = useState('');
  const [businessContext, setBusinessContext] = useState('');
  const [platformFocus, setPlatformFocus] = useState<'WordPress' | 'WooCommerce' | 'Custom Web'>('WooCommerce');
  const [rawBrief, setRawBrief] = useState('');
  const [targetPages, setTargetPages] = useState('');
  const [designPreferences, setDesignPreferences] = useState('');
  const [integrations, setIntegrations] = useState('');
  const [hourlyRate, setHourlyRate] = useState<number>(65);
  const [currency, setCurrency] = useState<CurrencyCode>('USD');
  const [internalNotes, setInternalNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (profile) {
      setHourlyRate(profile.defaultHourlyRate);
      setCurrency(profile.currency);
    }
  }, [profile]);

  const applySample = (sample: (typeof SAMPLE_BRIEFS)[number]) => {
    setClientName(sample.clientName);
    setBusinessContext(sample.businessContext);
    setPlatformFocus(sample.platformFocus);
    setRawBrief(sample.rawBrief);
    setTargetPages(sample.targetPages);
    setDesignPreferences(sample.designPreferences);
    setIntegrations(sample.integrations);
    notify(`Loaded sample brief: ${sample.label}`, 'info');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (clientName.trim().length < 2) {
      notify('Please enter the client name.', 'error');
      return;
    }
    if (rawBrief.trim().length < 15) {
      notify('Please enter a client brief (at least 15 characters).', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      const created = await api.createProposal({
        clientName: clientName.trim(),
        businessContext: businessContext.trim(),
        rawBrief: rawBrief.trim(),
        targetPages: targetPages.trim(),
        designPreferences: designPreferences.trim(),
        integrations: integrations.trim(),
        platformFocus,
        hourlyRate: Number(hourlyRate),
        currency,
        internalNotes: internalNotes.trim(),
      });
      notify('Proposal scoped, live preview generated & deterministic prices calculated!', 'success');
      navigate(`/proposals/${created.id}`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to generate proposal', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitting) {
    return (
      <div className="max-w-3xl mx-auto py-8">
        <ScopingGenerationSkeleton label={`Scoping "${clientName}" with structured AI output...`} />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <button
          type="button"
          onClick={() => navigate('/dashboard')}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-emerald-300 mb-2 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to proposals
        </button>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">
          Stage 1: Client Intake &amp; Brief Capture
        </h1>
        <p className="text-sm text-slate-400 mt-0.5">
          Paste a plain-language client brief. DevBlueprint detects missing info, generates itemized cost reasons, flags scope creep, and builds a clickable WordPress preview.
        </p>
      </div>

      {/* Quick Sample Loaders */}
      <div className="glass-panel rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-emerald-500/25">
        <div className="flex items-center gap-2 text-xs font-semibold text-emerald-300">
          <Wand2 className="w-4 h-4 text-emerald-400" />
          Load a sample brief:
        </div>
        <div className="flex flex-wrap gap-2">
          {SAMPLE_BRIEFS.map((s) => (
            <button
              key={s.label}
              type="button"
              onClick={() => applySample(s)}
              className="glass-button-subtle rounded-full text-xs font-medium px-3 py-1.5 cursor-pointer"
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="glass-panel rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1.5">
              Client / Brand Name *
            </label>
            <input
              type="text"
              required
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              placeholder="e.g., Khaas Apparel"
              className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1.5">
              Platform Focus
            </label>
            <select
              value={platformFocus}
              onChange={(e) => setPlatformFocus(e.target.value as 'WordPress' | 'WooCommerce' | 'Custom Web')}
              className="glass-input glass-select w-full rounded-xl px-3.5 py-2.5 text-sm"
            >
              <option value="WooCommerce">WooCommerce Online Store</option>
              <option value="WordPress">WordPress Business Website</option>
              <option value="Custom Web">Custom Web Application</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1.5">
            Business Context
          </label>
          <input
            type="text"
            value={businessContext}
            onChange={(e) => setBusinessContext(e.target.value)}
            placeholder="e.g., Organic skincare brand selling serums & bundles nationwide"
            className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1.5">
            Plain-Language Client Brief *
          </label>
          <textarea
            rows={5}
            required
            value={rawBrief}
            onChange={(e) => setRawBrief(e.target.value)}
            placeholder="Paste what the client asked for — even if vague! E.g. 'I need an online store for my clothing brand with payment gateways and delivery tracking.'"
            className="glass-input w-full rounded-xl px-3.5 py-3 text-sm leading-relaxed"
          />
          <p className="text-[11px] text-slate-500 mt-1">
            Tip: Short or vague briefs intentionally trigger a lower completeness score and a rich <strong className="text-amber-300">Clarification Needed</strong> panel.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div>
            <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1.5">
              Target Pages (Optional)
            </label>
            <input
              type="text"
              value={targetPages}
              onChange={(e) => setTargetPages(e.target.value)}
              placeholder="Home, Shop, Track Order, About"
              className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1.5">
              Design Preferences (Optional)
            </label>
            <input
              type="text"
              value={designPreferences}
              onChange={(e) => setDesignPreferences(e.target.value)}
              placeholder="Warm earth tones, editorial serif"
              className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1.5">
              Integrations (Optional)
            </label>
            <input
              type="text"
              value={integrations}
              onChange={(e) => setIntegrations(e.target.value)}
              placeholder="Stripe, JazzCash, TCS API"
              className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2 border-t border-white/[0.08]">
          <div>
            <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1.5">
              Hourly Rate (Deterministic Formula)
            </label>
            <input
              type="number"
              min={5}
              max={1000}
              step="1"
              value={hourlyRate}
              onChange={(e) => setHourlyRate(Number(e.target.value))}
              className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1.5">
              Currency
            </label>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              className="glass-input glass-select w-full rounded-xl px-3.5 py-2.5 text-sm"
            >
              <option value="USD">USD ($)</option>
              <option value="PKR">PKR (Rs)</option>
              <option value="EUR">EUR (€)</option>
              <option value="GBP">GBP (£)</option>
              <option value="CAD">CAD (CA$)</option>
              <option value="AUD">AUD (A$)</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1.5">
            Internal Studio Notes (Private — Never Shown on /p/:slug)
          </label>
          <textarea
            rows={2}
            value={internalNotes}
            onChange={(e) => setInternalNotes(e.target.value)}
            placeholder="Margin notes, discount flexibility, internal timeline risks..."
            className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="glass-button-subtle rounded-full text-sm font-semibold px-5 py-2.5 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="glass-button-green inline-flex items-center gap-2 rounded-full text-sm font-semibold px-6 py-3 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            Generate Scope, Price &amp; Preview
          </button>
        </div>
      </form>
    </div>
  );
}
