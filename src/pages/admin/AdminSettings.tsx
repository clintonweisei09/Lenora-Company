import { useEffect, useState } from 'react';
import {
  Save, Loader2, Building2, Phone, Globe, BarChart3, MapPin,
  BookOpen, Layers, Megaphone, Plus, Trash2,
} from 'lucide-react';
import { saveSiteSettings } from '@/lib/admin';
import { useSiteSettings } from '@/hooks/useSiteSettings';
import { logActivity } from '@/lib/uploads';
import { isValidEmail, isSafeHttpUrl } from '@/lib/validation';
import { useToast } from '@/components/ui/Toast';
import { ImageUpload } from '@/components/admin/ImageUpload';
import type { ProcessStep, SiteSettings, StatItem } from '@/types';
import { fieldCls } from '@/components/admin/FormFields';

export function AdminSettings() {
  const { settings, refreshSettings } = useSiteSettings();
  const { toast } = useToast();
  const [form, setForm] = useState<SiteSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const update = <K extends keyof SiteSettings>(key: K, value: SiteSettings[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const updateStat = (index: number, patch: Partial<StatItem>) => {
    setForm((prev) => ({
      ...prev,
      stats: prev.stats.map((s, i) => (i === index ? { ...s, ...patch } : s)),
    }));
  };

  const updateProcessStep = (index: number, patch: Partial<ProcessStep>) => {
    setForm((prev) => ({
      ...prev,
      services_process: prev.services_process.map((s, i) => (i === index ? { ...s, ...patch } : s)),
    }));
  };

  const addProcessStep = () => {
    if (form.services_process.length >= 6) return;
    const nextNum = String(form.services_process.length + 1).padStart(2, '0');
    setForm((prev) => ({
      ...prev,
      services_process: [...prev.services_process, { step: nextNum, title: '', description: '' }],
    }));
  };

  const removeProcessStep = (index: number) => {
    setForm((prev) => ({
      ...prev,
      services_process: prev.services_process.filter((_, i) => i !== index),
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!form.company_name.trim()) {
      setError('Company name is required.');
      return;
    }
    if (form.email.trim() && !isValidEmail(form.email.trim())) {
      setError('Please enter a valid company email address.');
      return;
    }
    for (const urlField of ['linkedin_url', 'twitter_url', 'facebook_url', 'instagram_url'] as const) {
      const val = form[urlField].trim();
      if (val && !isSafeHttpUrl(val)) {
        setError('Social URLs must start with https:// or http://');
        return;
      }
    }
    if (form.home_cta_image.trim() && !isSafeHttpUrl(form.home_cta_image.trim())) {
      setError('Homepage CTA background image URL must start with https:// or http://');
      return;
    }

    setSaving(true);
    try {
      await saveSiteSettings(form);
      await refreshSettings();
      await logActivity('update', 'site_settings', 'Global site settings');
      toast('Site settings saved!', 'success');
    } catch (err: any) {
      setError(err.message || 'Failed to save settings.');
      toast(err.message || 'Failed to save settings.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-8 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-navy-950 dark:text-white">Site Settings</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Configure real contact details, office location, social links, and KPI counters shown across the website.
          </p>
        </div>
        <button type="submit" disabled={saving} className="btn-primary !py-2.5 text-sm shrink-0 disabled:opacity-60">
          {saving ? <Loader2 size={16} className="animate-spin" /> : <><Save size={16} /> Save Settings</>}
        </button>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 p-4 text-sm text-red-600 dark:text-red-400">
          {error}
        </div>
      )}

      {/* Brand */}
      <SectionCard icon={Building2} title="Company Identity">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Company Name *">
            <input type="text" required value={form.company_name} onChange={(e) => update('company_name', e.target.value)} className={fieldCls} />
          </Field>
          <Field label="Tagline">
            <input type="text" value={form.tagline} onChange={(e) => update('tagline', e.target.value)} className={fieldCls} />
          </Field>
        </div>
      </SectionCard>

      {/* Contact */}
      <SectionCard icon={Phone} title="Contact Details" hint="Leave any field blank to hide it on the public site.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Display Phone">
            <input type="text" value={form.phone} onChange={(e) => update('phone', e.target.value)} placeholder="+254 700 000 000" className={fieldCls} />
          </Field>
          <Field label="WhatsApp Number (digits only, with country code)">
            <input type="text" value={form.whatsapp} onChange={(e) => update('whatsapp', e.target.value.replace(/\D/g, ''))} placeholder="254700000000" className={fieldCls} />
          </Field>
          <Field label="Public Email">
            <input type="email" value={form.email} onChange={(e) => update('email', e.target.value)} placeholder="info@yourcompany.com" className={fieldCls} />
          </Field>
          <Field label="Business Hours">
            <input type="text" value={form.hours} onChange={(e) => update('hours', e.target.value)} placeholder="Monday – Friday: 8:00 AM – 5:00 PM" className={fieldCls} />
          </Field>
        </div>
      </SectionCard>

      {/* Location */}
      <SectionCard icon={MapPin} title="Office Location & Map Pin" hint="Add latitude/longitude to show an interactive OpenStreetMap pin on Contact & Quote pages.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full Address">
            <input type="text" value={form.address} onChange={(e) => update('address', e.target.value)} placeholder="Building, Street, City, Country" className={fieldCls} />
          </Field>
          <Field label="Short Address (Footer)">
            <input type="text" value={form.address_short} onChange={(e) => update('address_short', e.target.value)} placeholder="City, Country" className={fieldCls} />
          </Field>
          <Field label="Latitude">
            <input
              type="number"
              step="any"
              value={form.office_lat ?? ''}
              onChange={(e) => update('office_lat', e.target.value === '' ? null : Number(e.target.value))}
              placeholder="-1.2656"
              className={fieldCls}
            />
          </Field>
          <Field label="Longitude">
            <input
              type="number"
              step="any"
              value={form.office_lng ?? ''}
              onChange={(e) => update('office_lng', e.target.value === '' ? null : Number(e.target.value))}
              placeholder="36.8108"
              className={fieldCls}
            />
          </Field>
        </div>
      </SectionCard>

      {/* Social Links */}
      <SectionCard icon={Globe} title="Social Media Links" hint="Leave blank to hide icons.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="LinkedIn URL">
            <input type="url" value={form.linkedin_url} onChange={(e) => update('linkedin_url', e.target.value)} placeholder="https://linkedin.com/company/..." className={fieldCls} />
          </Field>
          <Field label="Twitter / X URL">
            <input type="url" value={form.twitter_url} onChange={(e) => update('twitter_url', e.target.value)} placeholder="https://x.com/..." className={fieldCls} />
          </Field>
          <Field label="Facebook URL">
            <input type="url" value={form.facebook_url} onChange={(e) => update('facebook_url', e.target.value)} placeholder="https://facebook.com/..." className={fieldCls} />
          </Field>
          <Field label="Instagram URL">
            <input type="url" value={form.instagram_url} onChange={(e) => update('instagram_url', e.target.value)} placeholder="https://instagram.com/..." className={fieldCls} />
          </Field>
        </div>
      </SectionCard>

      {/* KPI Stats */}
      <SectionCard icon={BarChart3} title="Homepage & About KPI Stats" hint="Displayed in the 4-column counter strip.">
        <div className="grid gap-4 sm:grid-cols-2">
          {form.stats.map((stat, i) => (
            <div key={i} className="rounded-xl border border-slate-200 dark:border-navy-700 p-4 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-gold-500">Stat #{i + 1}</p>
              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-2">
                  <label className="mb-1 block text-xs text-slate-500">Value</label>
                  <input
                    type="number"
                    value={stat.value}
                    onChange={(e) => updateStat(i, { value: Number(e.target.value) || 0 })}
                    className={fieldCls}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-500">Suffix</label>
                  <input
                    type="text"
                    value={stat.suffix}
                    onChange={(e) => updateStat(i, { suffix: e.target.value })}
                    placeholder="+"
                    className={fieldCls}
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-500">Label</label>
                <input
                  type="text"
                  value={stat.label}
                  onChange={(e) => updateStat(i, { label: e.target.value })}
                  className={fieldCls}
                />
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* About Page Story, Mission & Vision */}
      <SectionCard icon={BookOpen} title="About Page Story, Mission & Vision" hint="Customize the history, mission, and vision displayed on the About page.">
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Eyebrow">
            <input type="text" value={form.about_eyebrow} onChange={(e) => update('about_eyebrow', e.target.value)} placeholder="Our Story" className={fieldCls} />
          </Field>
          <div className="sm:col-span-2">
            <Field label="Story Heading">
              <input type="text" value={form.about_title} onChange={(e) => update('about_title', e.target.value)} className={fieldCls} />
            </Field>
          </div>
        </div>
        <Field label="Story Paragraphs (separate each paragraph with a blank line)">
          <textarea
            rows={6}
            value={(form.about_paragraphs || []).join('\n\n')}
            onChange={(e) =>
              update(
                'about_paragraphs',
                e.target.value.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean)
              )
            }
            className={fieldCls}
          />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Our Mission">
            <textarea rows={4} value={form.about_mission} onChange={(e) => update('about_mission', e.target.value)} className={fieldCls} />
          </Field>
          <Field label="Our Vision">
            <textarea rows={4} value={form.about_vision} onChange={(e) => update('about_vision', e.target.value)} className={fieldCls} />
          </Field>
        </div>
      </SectionCard>

      {/* Services Process Steps */}
      <SectionCard icon={Layers} title="Services Process Steps" hint="Shown in the 'How We Work' section on the Services page (up to 6 steps).">
        <div className="space-y-3">
          {form.services_process.map((item, i) => (
            <div key={i} className="rounded-xl border border-slate-200 dark:border-navy-700 p-4 space-y-3">
              <div className="flex items-center gap-3">
                <input
                  type="text"
                  value={item.step}
                  onChange={(e) => updateProcessStep(i, { step: e.target.value })}
                  placeholder="01"
                  className="w-16 rounded-xl border border-slate-300 dark:border-navy-700 bg-slate-50 dark:bg-navy-900 px-3 py-2 text-sm font-semibold text-gold-500 text-center"
                />
                <input
                  type="text"
                  value={item.title}
                  onChange={(e) => updateProcessStep(i, { title: e.target.value })}
                  placeholder="Step title (e.g. Consult & Plan)"
                  className={fieldCls}
                />
                <button
                  type="button"
                  onClick={() => removeProcessStep(i)}
                  className="rounded-lg p-2 text-slate-400 hover:bg-red-500/10 hover:text-red-500 shrink-0"
                  aria-label="Remove step"
                >
                  <Trash2 size={15} />
                </button>
              </div>
              <textarea
                rows={2}
                value={item.description}
                onChange={(e) => updateProcessStep(i, { description: e.target.value })}
                placeholder="Brief step description"
                className={fieldCls}
              />
            </div>
          ))}
          {form.services_process.length < 6 && (
            <button type="button" onClick={addProcessStep} className="btn-outline !py-2 text-xs">
              <Plus size={14} /> Add Process Step
            </button>
          )}
        </div>
      </SectionCard>

      {/* Homepage Bottom CTA Banner */}
      <SectionCard icon={Megaphone} title="Homepage CTA Banner" hint="The closing call-to-action banner at the bottom of the homepage.">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Field label="CTA Headline">
              <input type="text" value={form.home_cta_title} onChange={(e) => update('home_cta_title', e.target.value)} className={fieldCls} />
            </Field>
          </div>
          <div className="sm:col-span-2">
            <Field label="CTA Subtitle">
              <textarea rows={2} value={form.home_cta_subtitle} onChange={(e) => update('home_cta_subtitle', e.target.value)} className={fieldCls} />
            </Field>
          </div>
          <Field label="Primary Button Label">
            <input type="text" value={form.home_cta_primary_label} onChange={(e) => update('home_cta_primary_label', e.target.value)} className={fieldCls} />
          </Field>
          <Field label="Primary Button Link">
            <input type="text" value={form.home_cta_primary_link} onChange={(e) => update('home_cta_primary_link', e.target.value)} placeholder="/quote" className={fieldCls} />
          </Field>
          <Field label="Secondary Button Label">
            <input type="text" value={form.home_cta_secondary_label} onChange={(e) => update('home_cta_secondary_label', e.target.value)} className={fieldCls} />
          </Field>
          <Field label="Secondary Button Link">
            <input type="text" value={form.home_cta_secondary_link} onChange={(e) => update('home_cta_secondary_link', e.target.value)} placeholder="/properties" className={fieldCls} />
          </Field>
          <div className="sm:col-span-2">
            <ImageUpload
              label="Background Image"
              value={form.home_cta_image}
              onChange={(v) => update('home_cta_image', v)}
              folder="site"
            />
          </div>
        </div>
      </SectionCard>

      <div className="flex justify-end pb-4">
        <button type="submit" disabled={saving} className="btn-primary !py-2.5 text-sm disabled:opacity-60">
          {saving ? <Loader2 size={16} className="animate-spin" /> : <><Save size={16} /> Save Settings</>}
        </button>
      </div>
    </form>
  );
}

function SectionCard({
  icon: Icon,
  title,
  hint,
  children,
}: {
  icon: typeof Building2;
  title: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl bg-white dark:bg-navy-800 border border-slate-200 dark:border-navy-700/50 p-6 space-y-5">
      <div>
        <h3 className="font-display text-lg font-semibold text-navy-950 dark:text-white flex items-center gap-2">
          <Icon size={18} className="text-gold-500" /> {title}
        </h3>
        {hint && <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{hint}</p>}
      </div>
      {children}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-navy-800 dark:text-slate-200">{label}</label>
      {children}
    </div>
  );
}
