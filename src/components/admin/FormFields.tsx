import { ImageUpload } from '@/components/admin/ImageUpload';
import { cn } from '@/lib/utils';

export const fieldCls = 'w-full rounded-xl border border-slate-300 dark:border-navy-700 bg-slate-50 dark:bg-navy-900 px-4 py-2.5 text-sm text-navy-950 dark:text-white placeholder:text-slate-400 focus:border-gold-400 focus:outline-none focus:ring-2 focus:ring-gold-400/30';

export function AdminInput({ label, value, onChange, required, placeholder }: {
  label: string; value: string; onChange: (v: string) => void; required?: boolean; placeholder?: string;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-navy-800 dark:text-slate-200">{label}{required && <span className="text-gold-500"> *</span>}</label>
      <input type="text" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className={fieldCls} />
    </div>
  );
}

export function AdminTextArea({ label, value, onChange, rows = 4 }: {
  label: string; value: string; onChange: (v: string) => void; rows?: number;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-navy-800 dark:text-slate-200">{label}</label>
      <textarea value={value} onChange={(e) => onChange(e.target.value)} rows={rows} className={fieldCls} />
    </div>
  );
}

export function AdminSelect({ label, value, onChange, options }: {
  label: string; value: string; onChange: (v: string) => void; options: { value: string; label: string }[];
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-navy-800 dark:text-slate-200">{label}</label>
      <select value={value} onChange={(e) => onChange(e.target.value)} className={fieldCls}>
        <option value="">None</option>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}

export function AdminDateInput({ label, value, onChange }: {
  label: string; value: string; onChange: (v: string) => void;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-navy-800 dark:text-slate-200">{label}</label>
      <input type="date" value={value} onChange={(e) => onChange(e.target.value)} className={fieldCls} />
    </div>
  );
}

export function AdminNumberInput({ label, value, onChange, step, placeholder }: {
  label: string; value: number | null; onChange: (v: number | null) => void; step?: string | number; placeholder?: string;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-navy-800 dark:text-slate-200">{label}</label>
      <input
        type="number"
        step={step}
        placeholder={placeholder}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value === '' ? null : Number(e.target.value))}
        className={fieldCls}
      />
    </div>
  );
}

export function AdminToggle({ label, checked, onChange }: {
  label: string; checked: boolean; onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center gap-3">
      <label className="text-sm font-medium text-navy-800 dark:text-slate-200">{label}</label>
      <button type="button" onClick={() => onChange(!checked)} className={cn('relative h-6 w-11 rounded-full transition-colors', checked ? 'bg-gold-400' : 'bg-slate-300 dark:bg-navy-700')}>
        <span className={cn('absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform', checked ? 'translate-x-5' : 'translate-x-0.5')} />
      </button>
    </div>
  );
}

export function AdminImageField({ label, value, onChange, folder, required }: {
  label: string; value: string; onChange: (v: string) => void; folder?: string; required?: boolean;
}) {
  return (
    <ImageUpload label={label} value={value} onChange={onChange} folder={folder} required={required} />
  );
}
