import { useEffect, useState, useCallback } from 'react';
import {
  Save, Loader2, Plus, Trash2, Sparkles, ArrowUp, ArrowDown,
} from 'lucide-react';
import { getHomeSections } from '@/lib/data';
import { saveHomeSection } from '@/lib/admin';
import { DEFAULT_HOME_SECTIONS } from '@/lib/defaultContent';
import { logActivity } from '@/lib/uploads';
import { useToast } from '@/components/ui/Toast';
import { ImageUpload } from '@/components/admin/ImageUpload';
import { DynamicIcon } from '@/components/icons/DynamicIcon';
import type { HomeSection, HomeSectionImage } from '@/types';
import { fieldCls } from '@/components/admin/FormFields';

const ICON_OPTIONS = ['Building2', 'Route', 'Grid3x3', 'HardHat', 'Droplets', 'Home', 'Wrench', 'Hammer', 'Layers', 'Shield'];

export function AdminHomeSections() {
  const { toast } = useToast();
  const [sections, setSections] = useState<HomeSection[]>(DEFAULT_HOME_SECTIONS);
  const [activeKey, setActiveKey] = useState<string>(DEFAULT_HOME_SECTIONS[0].section_key);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [initializing, setInitializing] = useState(false);
  const [newImgUrl, setNewImgUrl] = useState('');
  const [newImgTitle, setNewImgTitle] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getHomeSections();
      if (data.length > 0) {
        setSections(data);
        setActiveKey((prev) => (data.some((s) => s.section_key === prev) ? prev : data[0].section_key));
      } else {
        setSections(DEFAULT_HOME_SECTIONS);
      }
    } catch {
      setSections(DEFAULT_HOME_SECTIONS);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const active = sections.find((s) => s.section_key === activeKey) || sections[0];

  const updateActive = (patch: Partial<HomeSection>) => {
    setSections((prev) =>
      prev.map((s) => (s.section_key === active.section_key ? { ...s, ...patch } : s))
    );
  };

  const handleSave = async () => {
    if (!active.title.trim()) {
      toast('Section title is required.', 'error');
      return;
    }
    setSaving(true);
    try {
      await saveHomeSection(active);
      await logActivity('update', 'home_section', active.title);
      toast(`${active.title} saved!`, 'success');
    } catch (e: any) {
      toast(e.message || 'Failed to save section', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleInitializeAll = async () => {
    setInitializing(true);
    try {
      for (const sec of DEFAULT_HOME_SECTIONS) {
        await saveHomeSection(sec);
      }
      await logActivity('create', 'home_section', 'Initialized all 6 default homepage sections');
      toast('All 6 homepage sections initialized in Firestore!', 'success');
      load();
    } catch (e: any) {
      toast(e.message || 'Failed to initialize defaults', 'error');
    } finally {
      setInitializing(false);
    }
  };

  const addImage = () => {
    if (!newImgUrl.trim()) {
      toast('Upload or paste an image URL first.', 'error');
      return;
    }
    const nextImages: HomeSectionImage[] = [
      ...active.images,
      { url: newImgUrl.trim(), title: newImgTitle.trim() },
    ];
    updateActive({ images: nextImages });
    setNewImgUrl('');
    setNewImgTitle('');
  };

  const removeImage = (index: number) => {
    updateActive({ images: active.images.filter((_, i) => i !== index) });
  };

  const moveImage = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= active.images.length) return;
    const copy = [...active.images];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    updateActive({ images: copy });
  };

  const updateImageTitle = (index: number, title: string) => {
    updateActive({
      images: active.images.map((img, i) => (i === index ? { ...img, title } : img)),
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-navy-950 dark:text-white">Homepage Sections</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Customize text, button links, and photo galleries while preserving the exact top-to-bottom homepage flow.
          </p>
        </div>
        <button onClick={handleInitializeAll} disabled={initializing} className="btn-outline !py-2.5 text-xs shrink-0 disabled:opacity-60">
          {initializing ? <Loader2 size={14} className="animate-spin" /> : <><Sparkles size={14} /> Seed Defaults to Firestore</>}
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Loader2 size={24} className="animate-spin text-gold-500" /></div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Section tabs */}
          <div className="lg:col-span-4 space-y-2">
            {sections.map((sec) => {
              const selected = sec.section_key === active.section_key;
              return (
                <button
                  key={sec.section_key}
                  type="button"
                  onClick={() => setActiveKey(sec.section_key)}
                  className={`w-full text-left flex items-center gap-3 rounded-2xl border p-4 transition-all ${
                    selected
                      ? 'border-gold-400 bg-white dark:bg-navy-800 shadow-md'
                      : 'border-slate-200 dark:border-navy-700/50 bg-white/60 dark:bg-navy-800/40 hover:border-gold-400/50'
                  }`}
                >
                  <span className={`flex h-10 w-10 items-center justify-center rounded-xl shrink-0 ${selected ? 'bg-gold-400 text-navy-950' : 'bg-gold-400/10 text-gold-500'}`}>
                    <DynamicIcon name={sec.icon || 'Building2'} size={18} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-navy-950 dark:text-white truncate">{sec.title}</p>
                    <p className="text-xs text-slate-400">{sec.images.length} photos</p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Editor panel */}
          <div className="lg:col-span-8 space-y-6">
            <div className="rounded-2xl bg-white dark:bg-navy-800 border border-slate-200 dark:border-navy-700/50 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-semibold text-navy-950 dark:text-white">
                  {active.title}
                </h3>
                <button onClick={handleSave} disabled={saving} className="btn-primary !py-2 text-sm disabled:opacity-60">
                  {saving ? <Loader2 size={15} className="animate-spin" /> : <><Save size={15} /> Save Section</>}
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-sm font-medium text-navy-800 dark:text-slate-200">Icon</label>
                  <select value={active.icon} onChange={(e) => updateActive({ icon: e.target.value })} className={fieldCls}>
                    {ICON_OPTIONS.map((ic) => <option key={ic} value={ic}>{ic}</option>)}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-sm font-medium text-navy-800 dark:text-slate-200">Title *</label>
                  <input type="text" value={active.title} onChange={(e) => updateActive({ title: e.target.value })} className={fieldCls} />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-sm font-medium text-navy-800 dark:text-slate-200">Subtitle</label>
                  <textarea rows={3} value={active.subtitle} onChange={(e) => updateActive({ subtitle: e.target.value })} className={fieldCls} />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-navy-800 dark:text-slate-200">Button Link</label>
                  <input type="text" value={active.link} onChange={(e) => updateActive({ link: e.target.value })} placeholder="/projects" className={fieldCls} />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-navy-800 dark:text-slate-200">Button Label</label>
                  <input type="text" value={active.link_label} onChange={(e) => updateActive({ link_label: e.target.value })} placeholder="Explore Projects" className={fieldCls} />
                </div>
              </div>
            </div>

            {/* Section images manager */}
            <div className="rounded-2xl bg-white dark:bg-navy-800 border border-slate-200 dark:border-navy-700/50 p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h4 className="font-display text-base font-semibold text-navy-950 dark:text-white">
                  Section Gallery ({active.images.length} / 20)
                </h4>
              </div>

              <div className="rounded-xl border border-dashed border-slate-300 dark:border-navy-700 p-4 space-y-3">
                <ImageUpload label="Add Photo to This Section" value={newImgUrl} onChange={setNewImgUrl} folder="home-sections" />
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="text"
                    value={newImgTitle}
                    onChange={(e) => setNewImgTitle(e.target.value)}
                    placeholder="Hover caption (e.g. Asphalt paving on site)"
                    className={fieldCls}
                  />
                  <button
                    type="button"
                    onClick={addImage}
                    disabled={active.images.length >= 20}
                    className="btn-primary !py-2.5 text-sm shrink-0 disabled:opacity-50"
                  >
                    <Plus size={15} /> Add Photo
                  </button>
                </div>
              </div>

              <div className="space-y-2.5">
                {active.images.map((img, idx) => (
                  <div key={`${img.url}-${idx}`} className="flex items-center gap-3 rounded-xl border border-slate-200 dark:border-navy-700 p-2.5">
                    <img src={img.url} alt={img.title} className="aspect-[16/10] w-20 rounded-lg object-cover shrink-0" />
                    <input
                      type="text"
                      value={img.title}
                      onChange={(e) => updateImageTitle(idx, e.target.value)}
                      placeholder="Photo caption"
                      className="flex-1 min-w-0 rounded-lg border border-slate-200 dark:border-navy-700 bg-slate-50 dark:bg-navy-900 px-3 py-1.5 text-sm text-navy-950 dark:text-white focus:border-gold-400 focus:outline-none"
                    />
                    <div className="flex items-center gap-1 shrink-0">
                      <button type="button" onClick={() => moveImage(idx, -1)} disabled={idx === 0} className="p-1.5 rounded-lg text-slate-400 hover:text-navy-900 dark:hover:text-white disabled:opacity-30" aria-label="Move up">
                        <ArrowUp size={14} />
                      </button>
                      <button type="button" onClick={() => moveImage(idx, 1)} disabled={idx === active.images.length - 1} className="p-1.5 rounded-lg text-slate-400 hover:text-navy-900 dark:hover:text-white disabled:opacity-30" aria-label="Move down">
                        <ArrowDown size={14} />
                      </button>
                      <button type="button" onClick={() => removeImage(idx)} className="p-1.5 rounded-lg text-slate-400 hover:bg-red-500/10 hover:text-red-500" aria-label="Remove">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-xs text-slate-400">Remember to click "Save Section" after adding, reordering, or removing photos.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
