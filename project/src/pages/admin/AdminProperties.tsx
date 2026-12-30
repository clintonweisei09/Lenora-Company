import { AdminCrud } from './AdminCrud';
import { supabase } from '@/lib/supabase';
import { useEffect, useState } from 'react';
import type { Agent } from '@/types';
import { formatPrice } from '@/lib/utils';
import {
  AdminInput, AdminTextArea, AdminSelect, AdminNumberInput,
  AdminToggle, AdminImageField, fieldCls,
} from '@/components/admin/FormFields';

const STATUS_STYLES: Record<string, string> = {
  'for-sale': 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400',
  'sold': 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400',
  'under-offer': 'bg-gold-100 text-gold-700 dark:bg-gold-500/15 dark:text-gold-400',
};

export function AdminProperties() {
  const [agents, setAgents] = useState<Agent[]>([]);

  useEffect(() => {
    supabase.from('agents').select('*').order('name').then(({ data }) => setAgents((data || []) as Agent[]));
  }, []);

  return (
    <AdminCrud
      table="properties"
      tableName="properties"
      title="Properties"
      searchKeys={['title', 'location']}
      columns={[
        {
          key: 'title', label: 'Property', render: (r) => (
            <div className="flex items-center gap-3">
              {r.cover_image && <img src={r.cover_image} alt="" className="h-10 w-14 rounded object-cover" />}
              <div>
                <p className="font-medium text-navy-950 dark:text-white line-clamp-1">{r.title}</p>
                <p className="text-xs text-slate-400">{r.location}</p>
              </div>
            </div>
          ),
        },
        { key: 'price', label: 'Price', render: (r) => <span className="font-medium text-gold-500">{formatPrice(r.price)}</span> },
        { key: 'type', label: 'Type', render: (r) => <span className="capitalize">{r.type}</span> },
        { key: 'status', label: 'Status', render: (r) => <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_STYLES[r.status] || ''}`}>{r.status}</span> },
        { key: 'featured', label: 'Featured', render: (r) => (r.featured ? 'Yes' : 'No') },
        { key: 'published', label: 'Published', render: (r) => (r.published ? 'Yes' : 'No') },
      ]}
      fields={[
        { key: 'title', label: 'Title', type: 'text', required: true },
        { key: 'slug', label: 'Slug', type: 'text', required: true, placeholder: 'greenfield-villa' },
        {
          key: 'type', label: 'Type', type: 'select', required: true,
          options: [
            { value: 'house', label: 'House' },
            { value: 'apartment', label: 'Apartment' },
            { value: 'villa', label: 'Villa' },
            { value: 'townhouse', label: 'Townhouse' },
            { value: 'plot', label: 'Plot' },
          ],
        },
        {
          key: 'status', label: 'Status', type: 'select', required: true,
          options: [
            { value: 'for-sale', label: 'For Sale' },
            { value: 'under-offer', label: 'Under Offer' },
            { value: 'sold', label: 'Sold' },
          ],
        },
        { key: 'price', label: 'Price (KSh)', type: 'number' },
        { key: 'location', label: 'Location', type: 'text' },
        { key: 'bedrooms', label: 'Bedrooms', type: 'number' },
        { key: 'bathrooms', label: 'Bathrooms', type: 'number' },
        { key: 'area_sqm', label: 'Area (sqm)', type: 'number' },
        { key: 'garages', label: 'Garages', type: 'number' },
        { key: 'plot_size', label: 'Plot Size', type: 'text', placeholder: '1/2 Acre' },
        { key: 'description', label: 'Description', type: 'textarea' },
        { key: 'features', label: 'Features', type: 'array', placeholder: 'One feature per line' },
        { key: 'cover_image', label: 'Cover Image URL', type: 'text', placeholder: 'https://...' },
        { key: 'featured', label: 'Featured', type: 'boolean' },
        { key: 'published', label: 'Published', type: 'boolean' },
      ]}
      renderForm={(row, setRow) => {
        const update = (k: string, v: any) => setRow({ ...row, [k]: v });
        return (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <AdminInput label="Title" value={row.title || ''} onChange={(v) => update('title', v)} required />
              <AdminInput label="Slug" value={row.slug || ''} onChange={(v) => update('slug', v)} required />
              <AdminSelect label="Type" value={row.type || 'house'} onChange={(v) => update('type', v)}
                options={[{ value: 'house', label: 'House' }, { value: 'apartment', label: 'Apartment' }, { value: 'villa', label: 'Villa' }, { value: 'townhouse', label: 'Townhouse' }, { value: 'plot', label: 'Plot' }]} />
              <AdminSelect label="Status" value={row.status || 'for-sale'} onChange={(v) => update('status', v)}
                options={[{ value: 'for-sale', label: 'For Sale' }, { value: 'under-offer', label: 'Under Offer' }, { value: 'sold', label: 'Sold' }]} />
              <AdminNumberInput label="Price (KSh)" value={row.price} onChange={(v) => update('price', v)} />
              <AdminSelect label="Agent" value={row.agent_id || ''} onChange={(v) => update('agent_id', v || null)}
                options={agents.map((a) => ({ value: a.id, label: a.name }))} />
              <AdminInput label="Location" value={row.location || ''} onChange={(v) => update('location', v)} />
              <AdminInput label="Plot Size" value={row.plot_size || ''} onChange={(v) => update('plot_size', v)} placeholder="1/2 Acre" />
              <AdminNumberInput label="Bedrooms" value={row.bedrooms} onChange={(v) => update('bedrooms', v)} />
              <AdminNumberInput label="Bathrooms" value={row.bathrooms} onChange={(v) => update('bathrooms', v)} />
              <AdminNumberInput label="Area (sqm)" value={row.area_sqm} onChange={(v) => update('area_sqm', v)} />
              <AdminNumberInput label="Garages" value={row.garages} onChange={(v) => update('garages', v)} />
            </div>
            <AdminTextArea label="Description" value={row.description || ''} onChange={(v) => update('description', v)} rows={5} />
            <AdminTextArea label="Features (one per line)" value={(row.features || []).join('\n')} onChange={(v) => update('features', v.split('\n').filter(Boolean))} rows={5} />
            <AdminImageField label="Cover Image" value={row.cover_image || ''} onChange={(v) => update('cover_image', v)} folder="properties" />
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


