import { AdminCrud } from './AdminCrud';

export function AdminAgents() {
  return (
    <AdminCrud
      tableName="agents"
      title="Real Estate Agents"
      searchKeys={['name', 'title', 'email']}
      columns={[
        {
          key: 'name',
          label: 'Agent',
          render: (r) => (
            <div className="flex items-center gap-3">
              {r.photo_url && <img src={r.photo_url} alt="" className="h-9 w-9 rounded-full object-cover" />}
              <div>
                <p className="font-medium text-navy-950 dark:text-white">{r.name}</p>
                <p className="text-xs text-gold-500">{r.title}</p>
              </div>
            </div>
          ),
        },
        { key: 'phone', label: 'Phone' },
        { key: 'email', label: 'Email' },
        { key: 'published', label: 'Published', render: (r) => (r.published ? 'Yes' : 'No') },
      ]}
      fields={[
        { key: 'name', label: 'Full Name', type: 'text', required: true },
        { key: 'slug', label: 'Slug', type: 'text', required: true, placeholder: 'jane-doe' },
        { key: 'title', label: 'Title / Position', type: 'text', placeholder: 'Senior Property Advisor' },
        { key: 'photo_url', label: 'Profile Photo', type: 'image', folder: 'agents' },
        { key: 'phone', label: 'Phone', type: 'text' },
        { key: 'whatsapp', label: 'WhatsApp (digits only)', type: 'text', placeholder: '254700000000' },
        { key: 'email', label: 'Email', type: 'text' },
        { key: 'bio', label: 'Bio', type: 'textarea' },
        { key: 'sort_order', label: 'Sort Order', type: 'number' },
        { key: 'published', label: 'Published', type: 'boolean' },
      ]}
    />
  );
}
