import { type ReactNode, useState, useEffect, useCallback } from 'react';
import { Plus, Pencil, Trash2, X, Loader2, Search } from 'lucide-react';
import { adminFetch, adminInsert, adminUpdate, adminDelete } from '@/lib/admin';
import { logActivity } from '@/lib/uploads';
import { ImageUpload } from '@/components/admin/ImageUpload';
import { cn } from '@/lib/utils';

interface Column {
  key: string;
  label: string;
  render?: (row: any) => ReactNode;
  className?: string;
}

interface FieldDef {
  key: string;
  label: string;
  type: 'text' | 'textarea' | 'number' | 'boolean' | 'select' | 'array' | 'date' | 'image';
  options?: { value: string; label: string }[];
  required?: boolean;
  placeholder?: string;
  folder?: string;
}

interface AdminCrudProps {
  table: any;
  tableName: Parameters<typeof adminFetch>[0];
  columns: Column[];
  fields: FieldDef[];
  title: string;
  searchKeys?: string[];
  renderForm?: (row: any, setRow: (r: any) => void) => ReactNode;
}

export function AdminCrud({ table, tableName, columns, fields, title, searchKeys = [], renderForm }: AdminCrudProps) {
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [formData, setFormData] = useState<any>({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminFetch(tableName);
      setRows(data);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [tableName]);

  useEffect(() => { load(); }, [load]);

  const filtered = search.trim()
    ? rows.filter((r) => searchKeys.some((k) => String(r[k] || '').toLowerCase().includes(search.toLowerCase())))
    : rows;

  const openCreate = () => {
    setEditing(null);
    const empty: any = {};
    fields.forEach((f) => {
      empty[f.key] = f.type === 'boolean' ? false : f.type === 'array' ? [] : f.type === 'number' ? 0 : '';
    });
    setFormData(empty);
    setModalOpen(true);
  };

  const openEdit = (row: any) => {
    setEditing(row);
    setFormData({ ...row });
    setModalOpen(true);
  };

  const handleSave = async () => {
    setSaving(true);
    setError('');
    try {
      if (editing) {
        const { id, created_at, ...changes } = formData;
        await adminUpdate(tableName, editing.id, changes);
        await logActivity('update', tableName, formData.title || formData.name || formData.position || formData.client_name || editing.id);
      } else {
        const { id, created_at, ...row } = formData;
        await adminInsert(tableName, row);
        await logActivity('create', tableName, formData.title || formData.name || formData.position || formData.client_name || 'new item');
      }
      setModalOpen(false);
      load();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this item?')) return;
    try {
      await adminDelete(tableName, id);
      await logActivity('delete', tableName, id);
      load();
    } catch (e: any) {
      alert(e.message);
    }
  };

  const updateField = (key: string, value: any) => {
    setFormData((prev: any) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h2 className="font-display text-2xl font-semibold text-navy-950 dark:text-white">{title}</h2>
        <div className="flex items-center gap-3">
          {searchKeys.length > 0 && (
            <div className="relative">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search..."
                className="rounded-full border border-slate-300 dark:border-navy-700 bg-white dark:bg-navy-900 pl-10 pr-4 py-2.5 text-sm focus:border-gold-400 focus:outline-none"
              />
            </div>
          )}
          <button onClick={openCreate} className="btn-primary !py-2.5 text-sm">
            <Plus size={16} /> Add New
          </button>
        </div>
      </div>

      {error && <div className="rounded-xl bg-red-50 dark:bg-red-500/10 p-4 text-sm text-red-600 dark:text-red-400">{error}</div>}

      {/* Table */}
      <div className="overflow-hidden rounded-2xl bg-white dark:bg-navy-800 border border-slate-200 dark:border-navy-700/50">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 size={24} className="animate-spin text-gold-500" />
          </div>
        ) : filtered.length === 0 ? (
          <p className="py-20 text-center text-sm text-slate-500 dark:text-slate-400">No items found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 dark:border-navy-700/50 text-left">
                  {columns.map((col) => (
                    <th key={col.key} className={cn('px-5 py-3.5 font-semibold text-slate-500 dark:text-slate-400 uppercase text-xs tracking-wider', col.className)}>
                      {col.label}
                    </th>
                  ))}
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-navy-700/30">
                {filtered.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50 dark:hover:bg-navy-700/20">
                    {columns.map((col) => (
                      <td key={col.key} className={cn('px-5 py-3.5 text-navy-800 dark:text-slate-200', col.className)}>
                        {col.render ? col.render(row) : String(row[col.key] ?? '—')}
                      </td>
                    ))}
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => openEdit(row)} className="rounded-lg p-2 text-slate-500 hover:bg-gold-400/10 hover:text-gold-500 transition-colors" aria-label="Edit">
                          <Pencil size={16} />
                        </button>
                        <button onClick={() => handleDelete(row.id)} className="rounded-lg p-2 text-slate-500 hover:bg-red-500/10 hover:text-red-500 transition-colors" aria-label="Delete">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/60 backdrop-blur-sm" onClick={() => setModalOpen(false)}>
          <div
            className="w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-2xl bg-white dark:bg-navy-800 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 flex items-center justify-between border-b border-slate-200 dark:border-navy-700 bg-white dark:bg-navy-800 px-6 py-4 z-10">
              <h3 className="font-display text-lg font-semibold text-navy-950 dark:text-white">
                {editing ? 'Edit' : 'Add'} {title.replace(/s$/, '').toLowerCase()}
              </h3>
              <button onClick={() => setModalOpen(false)} className="rounded-lg p-2 text-slate-400 hover:text-navy-900 dark:hover:text-white">
                <X size={20} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              {renderForm ? (
                renderForm(formData, setFormData)
              ) : (
                fields.map((field) => (
                  <FormField
                    key={field.key}
                    field={field}
                    value={formData[field.key]}
                    onChange={(v) => updateField(field.key, v)}
                  />
                ))
              )}
              {error && <p className="text-sm text-red-500">{error}</p>}
            </div>
            <div className="sticky bottom-0 flex justify-end gap-3 border-t border-slate-200 dark:border-navy-700 bg-white dark:bg-navy-800 px-6 py-4">
              <button onClick={() => setModalOpen(false)} className="btn-outline !py-2.5 text-sm">Cancel</button>
              <button onClick={handleSave} disabled={saving} className="btn-primary !py-2.5 text-sm disabled:opacity-60">
                {saving ? <Loader2 size={16} className="animate-spin" /> : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function FormField({ field, value, onChange }: { field: FieldDef; value: any; onChange: (v: any) => void }) {
  const label = (
    <label className="mb-1.5 block text-sm font-medium text-navy-800 dark:text-slate-200">
      {field.label}{field.required && <span className="text-gold-500"> *</span>}
    </label>
  );

  const inputClass = 'w-full rounded-xl border border-slate-300 dark:border-navy-700 bg-slate-50 dark:bg-navy-900 px-4 py-2.5 text-sm text-navy-950 dark:text-white placeholder:text-slate-400 focus:border-gold-400 focus:outline-none focus:ring-2 focus:ring-gold-400/30';

  switch (field.type) {
    case 'textarea':
      return (
        <div>
          {label}
          <textarea value={value || ''} onChange={(e) => onChange(e.target.value)} rows={4} placeholder={field.placeholder} className={inputClass} />
        </div>
      );
    case 'boolean':
      return (
        <div className="flex items-center gap-3">
          <label className="text-sm font-medium text-navy-800 dark:text-slate-200">{field.label}</label>
          <button
            type="button"
            onClick={() => onChange(!value)}
            className={cn('relative h-6 w-11 rounded-full transition-colors', value ? 'bg-gold-400' : 'bg-slate-300 dark:bg-navy-700')}
          >
            <span className={cn('absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform', value ? 'translate-x-5' : 'translate-x-0.5')} />
          </button>
        </div>
      );
    case 'select':
      return (
        <div>
          {label}
          <select value={value || ''} onChange={(e) => onChange(e.target.value)} className={inputClass}>
            <option value="">Select...</option>
            {field.options?.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>
      );
    case 'number':
      return (
        <div>
          {label}
          <input type="number" value={value ?? 0} onChange={(e) => onChange(Number(e.target.value))} className={inputClass} />
        </div>
      );
    case 'date':
      return (
        <div>
          {label}
          <input type="date" value={value || ''} onChange={(e) => onChange(e.target.value)} className={inputClass} />
        </div>
      );
    case 'array':
      return (
        <div>
          {label}
          <textarea
            value={Array.isArray(value) ? value.join('\n') : ''}
            onChange={(e) => onChange(e.target.value.split('\n').filter(Boolean))}
            rows={4}
            placeholder={field.placeholder || 'One item per line'}
            className={inputClass}
          />
          <p className="mt-1 text-xs text-slate-400">One item per line</p>
        </div>
      );
    case 'image':
      return (
        <ImageUpload
          label={field.label}
          value={value || ''}
          onChange={onChange}
          folder={field.folder || 'uploads'}
          required={field.required}
        />
      );
    default:
      return (
        <div>
          {label}
          <input type="text" value={value || ''} onChange={(e) => onChange(e.target.value)} placeholder={field.placeholder} className={inputClass} />
        </div>
      );
  }
}
