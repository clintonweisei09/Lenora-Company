import { AdminCrud } from './AdminCrud';

export function AdminServices() {
  return (
    <AdminCrud
      table="services"
      tableName="services"
      title="Services"
      searchKeys={['title']}
      columns={[
        { key: 'title', label: 'Title', render: (r) => <span className="font-medium text-navy-950 dark:text-white">{r.title}</span> },
        { key: 'short_description', label: 'Description', render: (r) => <span className="line-clamp-2 text-slate-500 dark:text-slate-400 max-w-md">{r.short_description}</span> },
        { key: 'sort_order', label: 'Order' },
        { key: 'published', label: 'Published', render: (r) => (r.published ? 'Yes' : 'No') },
      ]}
      fields={[
        { key: 'title', label: 'Title', type: 'text', required: true },
        { key: 'slug', label: 'Slug', type: 'text', required: true, placeholder: 'road-construction' },
        { key: 'icon', label: 'Icon name', type: 'text', placeholder: 'Route, HardHat, etc.' },
        { key: 'short_description', label: 'Short Description', type: 'text', required: true },
        { key: 'description', label: 'Full Description', type: 'textarea' },
        { key: 'features', label: 'Features', type: 'array', placeholder: 'One per line' },
        { key: 'benefits', label: 'Benefits', type: 'array', placeholder: 'One per line' },
        { key: 'image_url', label: 'Image', type: 'image', folder: 'services' },
        { key: 'sort_order', label: 'Sort Order', type: 'number' },
        { key: 'published', label: 'Published', type: 'boolean' },
      ]}
    />
  );
}
