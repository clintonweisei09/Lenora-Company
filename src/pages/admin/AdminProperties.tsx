import { useEffect, useState, useCallback } from 'react';
import { Images, X, Plus, Trash2, Loader2 } from 'lucide-react';
import { AdminCrud } from './AdminCrud';
import {
  adminFetch,
  adminFetchPropertyImages,
  adminAddPropertyImage,
  adminDeletePropertyImage,
} from '@/lib/admin';
import { logActivity } from '@/lib/uploads';
import { useToast } from '@/components/ui/Toast';
import { ImageUpload } from '@/components/admin/ImageUpload';
import { LocationPickerMap } from '@/components/properties/LocationPickerMap';
import type { Agent, Property, PropertyImage } from '@/types';
import { formatPrice, getEffectiveListingType } from '@/lib/utils';
import {
  AdminInput, AdminTextArea, AdminSelect, AdminNumberInput,
  AdminToggle, AdminImageField, fieldCls,
} from '@/components/admin/FormFields';

const STATUS_STYLES: Record<string, string> = {
  'for-sale': 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400',
  'for-rent': 'bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-400',
  'sold': 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400',
  'rented': 'bg-slate-200 text-slate-700 dark:bg-slate-600/30 dark:text-slate-300',
  'under-offer': 'bg-gold-100 text-gold-700 dark:bg-gold-500/15 dark:text-gold-400',
};

const LISTING_LABELS: Record<string, string> = {
  buy: 'Buy',
  rent: 'Rent',
  land: 'Lands & Plots',
};

export function AdminProperties() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [imagesTarget, setImagesTarget] = useState<Property | null>(null);

  useEffect(() => {
    adminFetch<Agent>('agents').then(setAgents).catch(() => {});
  }, []);

  return (
    <>
      <AdminCrud
        tableName="properties"
        title="Properties"
        searchKeys={['title', 'location']}
        columns={[
          {
            key: 'title',
            label: 'Property',
            render: (r) => (
              <div className="flex items-center gap-3">
                {r.cover_image && <img src={r.cover_image} alt="" className="h-10 w-14 rounded object-cover" />}
                <div>
                  <p className="font-medium text-navy-950 dark:text-white line-clamp-1">{r.title}</p>
                  <p className="text-xs text-slate-400">{r.location}</p>
                </div>
              </div>
            ),
          },
          { key: 'price', label: 'Price', render: (r) => <span className="font-medium text-gold-500">{formatPrice(r.price, r.rent_period)}</span> },
          {
            key: 'listing_type',
            label: 'Category',
            render: (r) => (
              <span className="rounded-full bg-slate-100 dark:bg-navy-700 px-2.5 py-0.5 text-xs font-medium text-navy-800 dark:text-slate-200">
                {LISTING_LABELS[getEffectiveListingType(r)] || 'Buy'}
              </span>
            ),
          },
          { key: 'type', label: 'Type', render: (r) => <span className="capitalize">{r.type}</span> },
          { key: 'status', label: 'Status', render: (r) => <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_STYLES[r.status] || ''}`}>{r.status}</span> },
          { key: 'featured', label: 'Featured', render: (r) => (r.featured ? 'Yes' : 'No') },
          { key: 'published', label: 'Published', render: (r) => (r.published ? 'Yes' : 'No') },
        ]}
        fields={[
          { key: 'title', label: 'Title', type: 'text', required: true },
          { key: 'slug', label: 'Slug', type: 'text', required: true, placeholder: 'greenfield-villa' },
          { key: 'listing_type', label: 'Category', type: 'select', required: true },
          { key: 'type', label: 'Type', type: 'select', required: true },
          { key: 'status', label: 'Status', type: 'select', required: true },
        ]}
        extraActions={(row) => (
          <button
            onClick={() => setImagesTarget(row)}
            className="rounded-lg p-2 text-slate-500 hover:bg-blue-500/10 hover:text-blue-500 transition-colors"
            title="Manage Gallery Images"
            aria-label="Manage Gallery Images"
          >
            <Images size={16} />
          </button>
        )}
        renderForm={(row, setRow) => {
          const update = (k: string, v: any) => setRow({ ...row, [k]: v });
          return (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <AdminInput label="Title" value={row.title || ''} onChange={(v) => update('title', v)} required />
                <AdminInput label="Slug" value={row.slug || ''} onChange={(v) => update('slug', v)} required />
                <AdminSelect
                  label="Listing Category"
                  value={row.listing_type || getEffectiveListingType(row)}
                  onChange={(v) => {
                    const next: Record<string, any> = { ...row, listing_type: v };
                    if (v === 'rent') {
                      if (!['for-rent', 'rented', 'under-offer'].includes(next.status)) next.status = 'for-rent';
                      if (!next.rent_period) next.rent_period = 'month';
                    } else {
                      if (['for-rent', 'rented'].includes(next.status)) next.status = 'for-sale';
                      next.rent_period = '';
                      if (v === 'land') next.type = 'plot';
                    }
                    setRow(next);
                  }}
                  options={[
                    { value: 'buy', label: 'Buy (For Sale)' },
                    { value: 'rent', label: 'Rent (To Let)' },
                    { value: 'land', label: 'Lands & Plots' },
                  ]}
                />
                <AdminSelect
                  label="Property Type"
                  value={row.type || 'house'}
                  onChange={(v) => update('type', v)}
                  options={[
                    { value: 'house', label: 'House' },
                    { value: 'apartment', label: 'Apartment' },
                    { value: 'villa', label: 'Villa' },
                    { value: 'townhouse', label: 'Townhouse' },
                    { value: 'plot', label: 'Plot / Land' },
                  ]}
                />
                <AdminSelect
                  label="Status"
                  value={row.status || 'for-sale'}
                  onChange={(v) => update('status', v)}
                  options={[
                    { value: 'for-sale', label: 'For Sale' },
                    { value: 'for-rent', label: 'For Rent' },
                    { value: 'under-offer', label: 'Under Offer' },
                    { value: 'sold', label: 'Sold' },
                    { value: 'rented', label: 'Rented' },
                  ]}
                />
                <AdminNumberInput
                  label={(row.listing_type || getEffectiveListingType(row)) === 'rent' ? 'Rent Amount (KSh)' : 'Price (KSh)'}
                  value={row.price ?? null}
                  onChange={(v) => update('price', v)}
                />
                {(row.listing_type || getEffectiveListingType(row)) === 'rent' && (
                  <AdminSelect
                    label="Rent Period"
                    value={row.rent_period || 'month'}
                    onChange={(v) => update('rent_period', v)}
                    options={[
                      { value: 'month', label: 'Per Month (/mo)' },
                      { value: 'year', label: 'Per Year (/yr)' },
                    ]}
                  />
                )}
                <AdminSelect
                  label="Agent"
                  value={row.agent_id || ''}
                  onChange={(v) => update('agent_id', v || '')}
                  options={agents.map((a) => ({ value: a.id, label: a.name }))}
                />
                <AdminInput label="Location" value={row.location || ''} onChange={(v) => update('location', v)} />
                <AdminInput label="Plot Size" value={row.plot_size || ''} onChange={(v) => update('plot_size', v)} placeholder="1/2 Acre" />
                <AdminNumberInput label="Latitude (optional map pin)" value={row.latitude ?? null} onChange={(v) => update('latitude', v)} step="any" placeholder="-1.2656" />
                <AdminNumberInput label="Longitude (optional map pin)" value={row.longitude ?? null} onChange={(v) => update('longitude', v)} step="any" placeholder="36.8108" />
                <div className="sm:col-span-2">
                  <LocationPickerMap
                    latitude={row.latitude}
                    longitude={row.longitude}
                    onChange={(lat, lng) => setRow({ ...row, latitude: lat, longitude: lng })}
                  />
                </div>
                <AdminNumberInput label="Bedrooms" value={row.bedrooms ?? null} onChange={(v) => update('bedrooms', v)} />
                <AdminNumberInput label="Bathrooms" value={row.bathrooms ?? null} onChange={(v) => update('bathrooms', v)} />
                <AdminNumberInput label="Area (sqm)" value={row.area_sqm ?? null} onChange={(v) => update('area_sqm', v)} />
                <AdminNumberInput label="Garages" value={row.garages ?? null} onChange={(v) => update('garages', v)} />
              </div>
              <AdminTextArea label="Description" value={row.description || ''} onChange={(v) => update('description', v)} rows={5} />
              <AdminTextArea
                label="Features (one per line)"
                value={(row.features || []).join('\n')}
                onChange={(v) => update('features', v.split('\n').filter(Boolean))}
                rows={5}
              />
              <AdminImageField label="Cover Image" value={row.cover_image || ''} onChange={(v) => update('cover_image', v)} folder="properties" />
              <div className="flex gap-6">
                <AdminToggle label="Featured" checked={!!row.featured} onChange={(v) => update('featured', v)} />
                <AdminToggle label="Published" checked={!!row.published} onChange={(v) => update('published', v)} />
              </div>
            </>
          );
        }}
      />

      {imagesTarget && (
        <PropertyImagesModal property={imagesTarget} onClose={() => setImagesTarget(null)} />
      )}
    </>
  );
}

function PropertyImagesModal({ property, onClose }: { property: Property; onClose: () => void }) {
  const { toast } = useToast();
  const [images, setImages] = useState<PropertyImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [url, setUrl] = useState('');
  const [caption, setCaption] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setImages(await adminFetchPropertyImages(property.id));
    } catch (e: any) {
      toast(e.message || 'Failed to load images', 'error');
    } finally {
      setLoading(false);
    }
  }, [property.id, toast]);

  useEffect(() => { load(); }, [load]);

  const handleAdd = async () => {
    if (!url.trim()) {
      toast('Upload or paste an image URL first.', 'error');
      return;
    }
    setSaving(true);
    try {
      await adminAddPropertyImage(property.id, {
        url: url.trim(),
        caption: caption.trim(),
        sort_order: images.length,
      });
      await logActivity('create', 'property_image', property.title);
      setUrl('');
      setCaption('');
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
      await adminDeletePropertyImage(property.id, id);
      await logActivity('delete', 'property_image', property.title);
      toast('Image removed', 'success');
      load();
    } catch (e: any) {
      toast(e.message || 'Failed to delete image', 'error');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/60 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-3xl max-h-[85vh] overflow-y-auto rounded-2xl bg-white dark:bg-navy-800 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 dark:border-navy-700 bg-white dark:bg-navy-800 px-6 py-4">
          <div>
            <h3 className="font-display text-lg font-semibold text-navy-950 dark:text-white">Property Gallery</h3>
            <p className="text-xs text-slate-500">{property.title}</p>
          </div>
          <button onClick={onClose} className="rounded-lg p-2 text-slate-400 hover:text-navy-900 dark:hover:text-white"><X size={20} /></button>
        </div>

        <div className="p-6 space-y-6">
          <div className="rounded-xl border border-slate-200 dark:border-navy-700 p-4 space-y-3">
            <h4 className="text-sm font-semibold text-navy-950 dark:text-white">Add Image</h4>
            <ImageUpload label="Photo" value={url} onChange={setUrl} folder="properties" />
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="Caption (optional)"
                className={fieldCls}
              />
              <button onClick={handleAdd} disabled={saving} className="btn-primary !py-2.5 text-sm shrink-0 disabled:opacity-60">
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
