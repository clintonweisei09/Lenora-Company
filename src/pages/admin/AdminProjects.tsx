import { useEffect, useState, useCallback } from 'react';
import { Images, Milestone, X, Plus, Trash2, CheckCircle2, Circle, Loader2 } from 'lucide-react';
import { AdminCrud } from './AdminCrud';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ProgressBar } from '@/components/ui/Progress';
import {
  adminFetch,
  adminFetchProjectImages,
  adminAddProjectImage,
  adminDeleteProjectImage,
  adminFetchProjectMilestones,
  adminAddProjectMilestone,
  adminToggleProjectMilestone,
  adminDeleteProjectMilestone,
} from '@/lib/admin';
import { logActivity } from '@/lib/uploads';
import { useToast } from '@/components/ui/Toast';
import { ImageUpload } from '@/components/admin/ImageUpload';
import type { Category, Project, ProjectImage, ProjectMilestone } from '@/types';
import {
  AdminInput, AdminTextArea, AdminSelect, AdminDateInput,
  AdminNumberInput, AdminToggle, AdminImageField, fieldCls,
} from '@/components/admin/FormFields';

export function AdminProjects() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [imagesTarget, setImagesTarget] = useState<Project | null>(null);
  const [milestonesTarget, setMilestonesTarget] = useState<Project | null>(null);

  useEffect(() => {
    adminFetch<Category>('categories')
      .then((all) => setCategories(all.filter((c) => c.type === 'project')))
      .catch(() => {});
  }, []);

  return (
    <>
      <AdminCrud
        tableName="projects"
        title="Projects"
        searchKeys={['title', 'client', 'location']}
        columns={[
          {
            key: 'title',
            label: 'Title',
            render: (r) => (
              <div>
                <p className="font-medium text-navy-950 dark:text-white">{r.title}</p>
                <p className="text-xs text-slate-400">{r.location}</p>
              </div>
            ),
          },
          { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
          {
            key: 'progress',
            label: 'Progress',
            render: (r) => <div className="w-28"><ProgressBar progress={r.progress} /></div>,
            className: 'min-w-[120px]',
          },
          { key: 'featured', label: 'Featured', render: (r) => (r.featured ? 'Yes' : 'No') },
          { key: 'published', label: 'Published', render: (r) => (r.published ? 'Yes' : 'No') },
        ]}
        fields={[
          { key: 'title', label: 'Title', type: 'text', required: true },
          { key: 'slug', label: 'Slug (URL)', type: 'text', required: true, placeholder: 'my-project' },
          { key: 'status', label: 'Status', type: 'select', required: true },
        ]}
        extraActions={(row) => (
          <>
            <button
              onClick={() => setImagesTarget(row)}
              className="rounded-lg p-2 text-slate-500 hover:bg-blue-500/10 hover:text-blue-500 transition-colors"
              title="Manage Images & Before/After"
              aria-label="Manage Images"
            >
              <Images size={16} />
            </button>
            <button
              onClick={() => setMilestonesTarget(row)}
              className="rounded-lg p-2 text-slate-500 hover:bg-emerald-500/10 hover:text-emerald-500 transition-colors"
              title="Manage Milestones"
              aria-label="Manage Milestones"
            >
              <Milestone size={16} />
            </button>
          </>
        )}
        renderForm={(row, setRow) => {
          const update = (k: string, v: any) => setRow({ ...row, [k]: v });
          return (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <AdminInput label="Title" value={row.title || ''} onChange={(v) => update('title', v)} required />
                <AdminInput label="Slug" value={row.slug || ''} onChange={(v) => update('slug', v)} required />
                <AdminInput label="Client" value={row.client || ''} onChange={(v) => update('client', v)} />
                <AdminInput label="Location" value={row.location || ''} onChange={(v) => update('location', v)} />
                <AdminInput label="Budget" value={row.budget || ''} onChange={(v) => update('budget', v)} />
                <AdminSelect
                  label="Category"
                  value={row.category_id || ''}
                  onChange={(v) => {
                    const cat = categories.find((c) => c.id === v);
                    setRow({ ...row, category_id: v || '', category_name: cat?.name || '', category_slug: cat?.slug || '' });
                  }}
                  options={categories.map((c) => ({ value: c.id, label: c.name }))}
                />
                <AdminDateInput label="Start Date" value={row.start_date || ''} onChange={(v) => update('start_date', v)} />
                <AdminDateInput label="Completion Date" value={row.completion_date || ''} onChange={(v) => update('completion_date', v)} />
                <AdminSelect
                  label="Status"
                  value={row.status || 'ongoing'}
                  onChange={(v) => update('status', v)}
                  options={[
                    { value: 'ongoing', label: 'Ongoing' },
                    { value: 'completed', label: 'Completed' },
                    { value: 'upcoming', label: 'Upcoming' },
                  ]}
                />
                <AdminNumberInput label="Progress (%)" value={row.progress ?? 0} onChange={(v) => update('progress', v ?? 0)} />
              </div>
              <AdminTextArea label="Description" value={row.description || ''} onChange={(v) => update('description', v)} rows={4} />
              <AdminTextArea
                label="Technologies (one per line)"
                value={(row.technologies || []).join('\n')}
                onChange={(v) => update('technologies', v.split('\n').filter(Boolean))}
                rows={4}
              />
              <AdminImageField label="Cover Image" value={row.cover_image || ''} onChange={(v) => update('cover_image', v)} folder="projects" />
              <div className="flex gap-6">
                <AdminToggle label="Featured" checked={!!row.featured} onChange={(v) => update('featured', v)} />
                <AdminToggle label="Published" checked={!!row.published} onChange={(v) => update('published', v)} />
              </div>
            </>
          );
        }}
      />

      {imagesTarget && (
        <ProjectImagesModal project={imagesTarget} onClose={() => setImagesTarget(null)} />
      )}
      {milestonesTarget && (
        <ProjectMilestonesModal project={milestonesTarget} onClose={() => setMilestonesTarget(null)} />
      )}
    </>
  );
}

function ProjectImagesModal({ project, onClose }: { project: Project; onClose: () => void }) {
  const { toast } = useToast();
  const [images, setImages] = useState<ProjectImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [url, setUrl] = useState('');
  const [caption, setCaption] = useState('');
  const [isBefore, setIsBefore] = useState(false);
  const [isAfter, setIsAfter] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setImages(await adminFetchProjectImages(project.id));
    } catch (e: any) {
      toast(e.message || 'Failed to load images', 'error');
    } finally {
      setLoading(false);
    }
  }, [project.id, toast]);

  useEffect(() => { load(); }, [load]);

  const handleAdd = async () => {
    if (!url.trim()) {
      toast('Upload or paste an image URL first.', 'error');
      return;
    }
    setSaving(true);
    try {
      await adminAddProjectImage(project.id, {
        url: url.trim(),
        caption: caption.trim(),
        is_before: isBefore,
        is_after: isAfter,
        sort_order: images.length,
      });
      await logActivity('create', 'project_image', project.title);
      setUrl('');
      setCaption('');
      setIsBefore(false);
      setIsAfter(false);
      toast('Image added', 'success');
      load();
    } catch (e: any) {
      toast(e.message || 'Failed to add image', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await adminDeleteProjectImage(project.id, id);
      await logActivity('delete', 'project_image', project.title);
      toast('Image removed', 'success');
      load();
    } catch (e: any) {
      toast(e.message || 'Failed to remove image', 'error');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/60 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-3xl max-h-[85vh] overflow-y-auto rounded-2xl bg-white dark:bg-navy-800 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 dark:border-navy-700 bg-white dark:bg-navy-800 px-6 py-4">
          <div>
            <h3 className="font-display text-lg font-semibold text-navy-950 dark:text-white">Project Images</h3>
            <p className="text-xs text-slate-500">{project.title}</p>
          </div>
          <button onClick={onClose} className="rounded-lg p-2 text-slate-400 hover:text-navy-900 dark:hover:text-white"><X size={20} /></button>
        </div>

        <div className="p-6 space-y-6">
          <div className="rounded-xl border border-slate-200 dark:border-navy-700 p-4 space-y-3">
            <h4 className="text-sm font-semibold text-navy-950 dark:text-white">Add Image</h4>
            <ImageUpload label="Photo" value={url} onChange={setUrl} folder="projects" />
            <input
              type="text"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Caption (optional)"
              className={fieldCls}
            />
            <div className="flex flex-wrap items-center gap-6">
              <AdminToggle label="Mark as Before" checked={isBefore} onChange={(v) => { setIsBefore(v); if (v) setIsAfter(false); }} />
              <AdminToggle label="Mark as After" checked={isAfter} onChange={(v) => { setIsAfter(v); if (v) setIsBefore(false); }} />
              <button onClick={handleAdd} disabled={saving} className="btn-primary !py-2 text-sm ml-auto disabled:opacity-60">
                {saving ? <Loader2 size={16} className="animate-spin" /> : <><Plus size={15} /> Add Image</>}
              </button>
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-10"><Loader2 size={24} className="animate-spin text-gold-500" /></div>
          ) : images.length === 0 ? (
            <p className="text-center py-8 text-sm text-slate-500">No gallery images yet.</p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
              {images.map((img) => (
                <div key={img.id} className="group relative overflow-hidden rounded-xl border border-slate-200 dark:border-navy-700">
                  <div className="aspect-[16/10] w-full overflow-hidden bg-slate-100 dark:bg-navy-900">
                    <img src={img.url} alt={img.caption || ''} className="h-full w-full object-cover" />
                  </div>
                  {(img.is_before || img.is_after) && (
                    <span className="absolute top-2 left-2 rounded-full bg-gold-400 px-2 py-0.5 text-[10px] font-bold uppercase text-navy-950">
                      {img.is_before ? 'Before' : 'After'}
                    </span>
                  )}
                  <button
                    onClick={() => handleDelete(img.id)}
                    className="absolute top-2 right-2 rounded-lg bg-red-500/90 p-1.5 text-white opacity-90 hover:bg-red-600"
                    aria-label="Delete image"
                  >
                    <Trash2 size={13} />
                  </button>
                  {img.caption && <p className="p-2 text-xs text-slate-600 dark:text-slate-300 truncate">{img.caption}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ProjectMilestonesModal({ project, onClose }: { project: Project; onClose: () => void }) {
  const { toast } = useToast();
  const [items, setItems] = useState<ProjectMilestone[]>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setItems(await adminFetchProjectMilestones(project.id));
    } catch (e: any) {
      toast(e.message || 'Failed to load milestones', 'error');
    } finally {
      setLoading(false);
    }
  }, [project.id, toast]);

  useEffect(() => { load(); }, [load]);

  const handleAdd = async () => {
    if (!title.trim()) {
      toast('Milestone title is required.', 'error');
      return;
    }
    setSaving(true);
    try {
      await adminAddProjectMilestone(project.id, {
        title: title.trim(),
        description: description.trim(),
        target_date: targetDate,
        completed: false,
        sort_order: items.length,
      });
      await logActivity('create', 'project_milestone', `${project.title}: ${title.trim()}`);
      setTitle('');
      setDescription('');
      setTargetDate('');
      toast('Milestone added', 'success');
      load();
    } catch (e: any) {
      toast(e.message || 'Failed to add milestone', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (m: ProjectMilestone) => {
    try {
      await adminToggleProjectMilestone(project.id, m);
      load();
    } catch (e: any) {
      toast(e.message || 'Failed to update milestone', 'error');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await adminDeleteProjectMilestone(project.id, id);
      toast('Milestone removed', 'success');
      load();
    } catch (e: any) {
      toast(e.message || 'Failed to delete milestone', 'error');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/60 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-2xl bg-white dark:bg-navy-800 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 dark:border-navy-700 bg-white dark:bg-navy-800 px-6 py-4">
          <div>
            <h3 className="font-display text-lg font-semibold text-navy-950 dark:text-white">Project Milestones</h3>
            <p className="text-xs text-slate-500">{project.title}</p>
          </div>
          <button onClick={onClose} className="rounded-lg p-2 text-slate-400 hover:text-navy-900 dark:hover:text-white"><X size={20} /></button>
        </div>

        <div className="p-6 space-y-6">
          <div className="rounded-xl border border-slate-200 dark:border-navy-700 p-4 space-y-3">
            <h4 className="text-sm font-semibold text-navy-950 dark:text-white">Add Milestone</h4>
            <div className="grid gap-3 sm:grid-cols-2">
              <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Milestone title *" className={fieldCls} />
              <input type="date" value={targetDate} onChange={(e) => setTargetDate(e.target.value)} className={fieldCls} />
            </div>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} placeholder="Description (optional)" className={fieldCls} />
            <button onClick={handleAdd} disabled={saving} className="btn-primary !py-2 text-sm disabled:opacity-60">
              {saving ? <Loader2 size={16} className="animate-spin" /> : <><Plus size={15} /> Add Milestone</>}
            </button>
          </div>

          {loading ? (
            <div className="flex justify-center py-10"><Loader2 size={24} className="animate-spin text-gold-500" /></div>
          ) : items.length === 0 ? (
            <p className="text-center py-8 text-sm text-slate-500">No milestones yet.</p>
          ) : (
            <div className="space-y-2">
              {items.map((m) => (
                <div key={m.id} className="flex items-start gap-3 rounded-xl border border-slate-200 dark:border-navy-700 p-4">
                  <button onClick={() => handleToggle(m)} className="mt-0.5 text-gold-500 hover:scale-110 transition-transform" aria-label="Toggle completed">
                    {m.completed ? <CheckCircle2 size={20} /> : <Circle size={20} className="text-slate-400" />}
                  </button>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-semibold ${m.completed ? 'line-through text-slate-400' : 'text-navy-950 dark:text-white'}`}>{m.title}</p>
                    {m.description && <p className="mt-0.5 text-xs text-slate-500">{m.description}</p>}
                    <div className="mt-1 flex gap-3 text-[11px] text-slate-400">
                      {m.target_date && <span>Target: {m.target_date}</span>}
                      {m.completed_date && <span className="text-emerald-500">Done: {m.completed_date}</span>}
                    </div>
                  </div>
                  <button onClick={() => handleDelete(m.id)} className="rounded-lg p-1.5 text-slate-400 hover:bg-red-500/10 hover:text-red-500" aria-label="Delete milestone">
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
