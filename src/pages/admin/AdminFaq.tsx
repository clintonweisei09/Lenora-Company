import { AdminCrud } from './AdminCrud';

export function AdminFaq() {
  return (
    <AdminCrud
      tableName="faq_entries"
      title="FAQ Entries"
      searchKeys={['question', 'answer', 'category']}
      columns={[
        { key: 'question', label: 'Question', render: (r) => <span className="font-medium text-navy-950 dark:text-white line-clamp-2 max-w-md">{r.question}</span> },
        { key: 'category', label: 'Category' },
        { key: 'sort_order', label: 'Order' },
        { key: 'published', label: 'Published', render: (r) => (r.published ? 'Yes' : 'No') },
      ]}
      fields={[
        { key: 'question', label: 'Question', type: 'text', required: true },
        { key: 'answer', label: 'Answer', type: 'textarea', required: true },
        { key: 'category', label: 'Category', type: 'text', placeholder: 'General' },
        { key: 'sort_order', label: 'Sort Order', type: 'number' },
        { key: 'published', label: 'Published', type: 'boolean' },
      ]}
    />
  );
}
