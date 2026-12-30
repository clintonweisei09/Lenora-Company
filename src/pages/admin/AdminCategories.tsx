import { AdminCrud } from './AdminCrud';

export function AdminCategories() {
  return (
    <AdminCrud
      tableName="categories"
      title="Categories"
      searchKeys={['name', 'slug', 'type']}
      columns={[
        { key: 'name', label: 'Name', render: (r) => <span className="font-medium text-navy-950 dark:text-white">{r.name}</span> },
        { key: 'slug', label: 'Slug', render: (r) => <span className="font-mono text-xs text-slate-500">{r.slug}</span> },
        { key: 'type', label: 'Type', render: (r) => <span className="capitalize rounded-full bg-gold-400/15 px-2.5 py-0.5 text-xs font-semibold text-gold-600 dark:text-gold-400">{r.type}</span> },
      ]}
      fields={[
        { key: 'name', label: 'Name', type: 'text', required: true, placeholder: 'Highways' },
        { key: 'slug', label: 'Slug', type: 'text', required: true, placeholder: 'highways' },
        {
          key: 'type',
          label: 'Type',
          type: 'select',
          required: true,
          options: [
            { value: 'project', label: 'Project' },
            { value: 'gallery', label: 'Gallery' },
            { value: 'blog', label: 'Blog' },
            { value: 'service', label: 'Service' },
          ],
        },
      ]}
    />
  );
}
