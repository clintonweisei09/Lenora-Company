import { AdminCrud } from './AdminCrud';
import { Star } from 'lucide-react';

export function AdminTestimonials() {
  return (
    <AdminCrud
      table="testimonials"
      tableName="testimonials"
      title="Testimonials"
      searchKeys={['client_name', 'company']}
      columns={[
        { key: 'client_name', label: 'Client', render: (r) => <span className="font-medium text-navy-950 dark:text-white">{r.client_name}</span> },
        { key: 'company', label: 'Company' },
        {
          key: 'rating', label: 'Rating', render: (r) => (
            <div className="flex gap-0.5">
              {Array.from({ length: r.rating }).map((_, i) => <Star key={i} size={13} className="fill-gold-400 text-gold-400" />)}
            </div>
          ),
        },
        { key: 'testimonial', label: 'Testimonial', render: (r) => <span className="line-clamp-2 max-w-sm text-slate-500 dark:text-slate-400">{r.testimonial}</span> },
        { key: 'published', label: 'Published', render: (r) => (r.published ? 'Yes' : 'No') },
      ]}
      fields={[
        { key: 'client_name', label: 'Client Name', type: 'text', required: true },
        { key: 'company', label: 'Company', type: 'text' },
        { key: 'role', label: 'Role', type: 'text' },
        { key: 'photo_url', label: 'Photo', type: 'image', folder: 'testimonials' },
        { key: 'rating', label: 'Rating (1-5)', type: 'number' },
        { key: 'testimonial', label: 'Testimonial', type: 'textarea', required: true },
        { key: 'sort_order', label: 'Sort Order', type: 'number' },
        { key: 'published', label: 'Published', type: 'boolean' },
      ]}
    />
  );
}
