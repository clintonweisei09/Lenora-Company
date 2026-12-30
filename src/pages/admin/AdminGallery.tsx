import { AdminCrud } from './AdminCrud';

export function AdminGallery() {
  return (
    <AdminCrud
      table="gallery_items"
      tableName="gallery_items"
      title="Gallery"
      searchKeys={['title', 'category']}
      columns={[
        {
          key: 'title', label: 'Image', render: (r) => (
            <div className="flex items-center gap-3">
              {r.image_url && <img src={r.image_url} alt="" className="h-10 w-14 rounded object-cover" />}
              <span className="font-medium text-navy-950 dark:text-white line-clamp-1">{r.title || 'Untitled'}</span>
            </div>
          ),
        },
        { key: 'category', label: 'Category' },
        { key: 'sort_order', label: 'Order' },
        { key: 'published', label: 'Published', render: (r) => (r.published ? 'Yes' : 'No') },
      ]}
      fields={[
        { key: 'title', label: 'Title', type: 'text' },
        { key: 'image_url', label: 'Image', type: 'image', folder: 'gallery' },
        { key: 'category', label: 'Category', type: 'text', required: true, placeholder: 'Highways, Buildings, etc.' },
        { key: 'sort_order', label: 'Sort Order', type: 'number' },
        { key: 'published', label: 'Published', type: 'boolean' },
      ]}
    />
  );
}
