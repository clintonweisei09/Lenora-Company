import { AdminCrud } from './AdminCrud';

export function AdminCareers() {
  return (
    <AdminCrud
      table="careers"
      tableName="careers"
      title="Careers"
      searchKeys={['position', 'department', 'location']}
      columns={[
        { key: 'position', label: 'Position', render: (r) => <span className="font-medium text-navy-950 dark:text-white">{r.position}</span> },
        { key: 'department', label: 'Department' },
        { key: 'location', label: 'Location' },
        { key: 'type', label: 'Type' },
        { key: 'published', label: 'Published', render: (r) => (r.published ? 'Yes' : 'No') },
      ]}
      fields={[
        { key: 'position', label: 'Position', type: 'text', required: true },
        { key: 'slug', label: 'Slug', type: 'text', required: true, placeholder: 'senior-engineer' },
        { key: 'department', label: 'Department', type: 'text' },
        { key: 'location', label: 'Location', type: 'text' },
        {
          key: 'type', label: 'Type', type: 'select',
          options: [
            { value: 'Full-time', label: 'Full-time' },
            { value: 'Part-time', label: 'Part-time' },
            { value: 'Contract', label: 'Contract' },
            { value: 'Internship', label: 'Internship' },
          ],
        },
        { key: 'experience', label: 'Experience', type: 'text' },
        { key: 'salary', label: 'Salary', type: 'text' },
        { key: 'description', label: 'Description', type: 'textarea' },
        { key: 'requirements', label: 'Requirements', type: 'array', placeholder: 'One per line' },
        { key: 'published', label: 'Published', type: 'boolean' },
      ]}
    />
  );
}
