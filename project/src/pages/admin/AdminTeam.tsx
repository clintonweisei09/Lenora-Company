import { AdminCrud } from './AdminCrud';

export function AdminTeam() {
  return (
    <AdminCrud
      table="team_members"
      tableName="team_members"
      title="Team Members"
      searchKeys={['name', 'role']}
      columns={[
        {
          key: 'name', label: 'Name', render: (r) => (
            <div className="flex items-center gap-3">
              {r.photo_url && <img src={r.photo_url} alt="" className="h-9 w-9 rounded-full object-cover" />}
              <div>
                <p className="font-medium text-navy-950 dark:text-white">{r.name}</p>
                <p className="text-xs text-gold-500">{r.role}</p>
              </div>
            </div>
          ),
        },
        { key: 'email', label: 'Email' },
        { key: 'sort_order', label: 'Order' },
        { key: 'published', label: 'Published', render: (r) => (r.published ? 'Yes' : 'No') },
      ]}
      fields={[
        { key: 'name', label: 'Name', type: 'text', required: true },
        { key: 'role', label: 'Role', type: 'text', required: true },
        { key: 'bio', label: 'Bio', type: 'textarea' },
        { key: 'photo_url', label: 'Photo', type: 'image', folder: 'team' },
        { key: 'linkedin_url', label: 'LinkedIn URL', type: 'text' },
        { key: 'email', label: 'Email', type: 'text' },
        { key: 'phone', label: 'Phone', type: 'text' },
        { key: 'sort_order', label: 'Sort Order', type: 'number' },
        { key: 'published', label: 'Published', type: 'boolean' },
      ]}
    />
  );
}
