import { AdminCrud } from './AdminCrud';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ProgressBar } from '@/components/ui/Progress';
import { supabase } from '@/lib/supabase';
import { useEffect, useState } from 'react';
import type { Category } from '@/types';
import {
  AdminInput, AdminTextArea, AdminSelect, AdminDateInput,
  AdminNumberInput, AdminToggle, AdminImageField, fieldCls,
} from '@/components/admin/FormFields';

export function AdminProjects() {
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    supabase.from('categories').select('*').eq('type', 'project').then(({ data }) => setCategories((data || []) as Category[]));
  }, []);

  return (
    <AdminCrud
      table="projects"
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
        { key: 'client', label: 'Client', type: 'text' },
        { key: 'location', label: 'Location', type: 'text' },
        { key: 'budget', label: 'Budget', type: 'text' },
        { key: 'start_date', label: 'Start Date', type: 'date' },
        { key: 'completion_date', label: 'Completion Date', type: 'date' },
        {
          key: 'status', label: 'Status', type: 'select', required: true,
          options: [
            { value: 'ongoing', label: 'Ongoing' },
            { value: 'completed', label: 'Completed' },
            { value: 'upcoming', label: 'Upcoming' },
          ],
        },
        { key: 'progress', label: 'Progress (%)', type: 'number' },
        { key: 'description', label: 'Description', type: 'textarea' },
        { key: 'technologies', label: 'Technologies', type: 'array', placeholder: 'Asphalt\nBox culverts' },
        { key: 'cover_image', label: 'Cover Image URL', type: 'text', placeholder: 'https://...' },
        { key: 'featured', label: 'Featured', type: 'boolean' },
        { key: 'published', label: 'Published', type: 'boolean' },
      ]}
      renderForm={(row, setRow) => {
        const update = (k: string, v: any) => setRow({ ...row, [k]: v });
        return (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <AdminInput label="Title" value={row.title} onChange={(v) => update('title', v)} required />
              <AdminInput label="Slug" value={row.slug} onChange={(v) => update('slug', v)} required />
              <AdminInput label="Client" value={row.client || ''} onChange={(v) => update('client', v)} />
              <AdminInput label="Location" value={row.location || ''} onChange={(v) => update('location', v)} />
              <AdminInput label="Budget" value={row.budget || ''} onChange={(v) => update('budget', v)} />
              <AdminSelect label="Category" value={row.category_id || ''} onChange={(v) => update('category_id', v || null)}
                options={categories.map((c) => ({ value: c.id, label: c.name }))} />
              <AdminDateInput label="Start Date" value={row.start_date || ''} onChange={(v) => update('start_date', v)} />
              <AdminDateInput label="Completion Date" value={row.completion_date || ''} onChange={(v) => update('completion_date', v)} />
              <AdminSelect label="Status" value={row.status} onChange={(v) => update('status', v)}
                options={[{ value: 'ongoing', label: 'Ongoing' }, { value: 'completed', label: 'Completed' }, { value: 'upcoming', label: 'Upcoming' }]} />
              <AdminNumberInput label="Progress (%)" value={row.progress ?? 0} onChange={(v) => update('progress', v ?? 0)} />
            </div>
            <AdminTextArea label="Description" value={row.description || ''} onChange={(v) => update('description', v)} rows={4} />
            <AdminTextArea label="Technologies (one per line)" value={(row.technologies || []).join('\n')} onChange={(v) => update('technologies', v.split('\n').filter(Boolean))} rows={4} />
            <AdminImageField label="Cover Image" value={row.cover_image || ''} onChange={(v) => update('cover_image', v)} folder="projects" />
            <div className="flex gap-6">
              <AdminToggle label="Featured" checked={!!row.featured} onChange={(v) => update('featured', v)} />
              <AdminToggle label="Published" checked={!!row.published} onChange={(v) => update('published', v)} />
            </div>
          </>
        );
      }}
    />
  );
}

