import { useEffect, useState } from 'react';
import { Save, ShieldCheck } from 'lucide-react';
import type { CurrencyCode } from '@shared/types';
import { api } from '@/lib/api';
import { useStudioAuth } from '@/lib/auth';
import { useToast } from '@/components/ui/Toast';

export function SettingsPage() {
  const { profile, refreshProfile, activeDemoUserId } = useStudioAuth();
  const { notify } = useToast();
  const [studioName, setStudioName] = useState('');
  const [email, setEmail] = useState('');
  const [defaultHourlyRate, setDefaultHourlyRate] = useState(65);
  const [currency, setCurrency] = useState<CurrencyCode>('USD');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setStudioName(profile.studioName);
      setEmail(profile.email);
      setDefaultHourlyRate(profile.defaultHourlyRate);
      setCurrency(profile.currency);
    }
  }, [profile, activeDemoUserId]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.updateStudioProfile({
        studioName: studioName.trim(),
        email: email.trim(),
        defaultHourlyRate: Number(defaultHourlyRate),
        currency,
      });
      await refreshProfile();
      notify('Studio settings updated!', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to save settings', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">Studio Settings</h1>
        <p className="text-sm text-slate-400 mt-0.5">
          Configure defaults applied to all new proposals scoped under this tenant account.
        </p>
      </div>

      <form onSubmit={handleSave} className="glass-panel rounded-2xl p-6 space-y-5">
        <div>
          <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1.5">
            Studio / Agency Name
          </label>
          <input
            type="text"
            required
            value={studioName}
            onChange={(e) => setStudioName(e.target.value)}
            className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1.5">
            Contact Email
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1.5">
              Default Hourly Rate
            </label>
            <input
              type="number"
              min={5}
              max={1000}
              required
              value={defaultHourlyRate}
              onChange={(e) => setDefaultHourlyRate(Number(e.target.value))}
              className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1.5">
              Default Currency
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

        <div className="rounded-xl bg-emerald-500/10 border border-emerald-400/25 p-3.5 flex items-start gap-2.5 text-xs text-emerald-100">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <strong className="text-emerald-200">Multi-Tenant Tenant ID:</strong>{' '}
            <code className="font-mono bg-black/30 px-1.5 py-0.5 rounded border border-emerald-400/25 text-emerald-300">
              {profile?.clerkUserId}
            </code>
            <p className="mt-1 text-slate-300">
              All API queries strictly scope data to this ID so no other freelancer or agency can read or modify your drafts.
            </p>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="glass-button-green inline-flex items-center gap-2 rounded-full text-sm font-semibold px-5 py-2.5 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Defaults'}
          </button>
        </div>
      </form>
    </div>
  );
}
