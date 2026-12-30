import { AdminCrud } from './AdminCrud';
import { formatDate } from '@/lib/utils';

export function AdminBlog() {
  return (
    <AdminCrud
      table="blog_posts"
      tableName="blog_posts"
      title="Blog Posts"
      searchKeys={['title', 'author']}
      columns={[
        { key: 'title', label: 'Title', render: (r) => <span className="font-medium text-navy-950 dark:text-white line-clamp-1 max-w-xs">{r.title}</span> },
        { key: 'author', label: 'Author' },
        { key: 'published_at', label: 'Date', render: (r) => formatDate(r.published_at) },
        { key: 'published', label: 'Published', render: (r) => (r.published ? 'Yes' : 'No') },
      ]}
      fields={[
        { key: 'title', label: 'Title', type: 'text', required: true },
        { key: 'slug', label: 'Slug', type: 'text', required: true, placeholder: 'my-article' },
        { key: 'excerpt', label: 'Excerpt', type: 'textarea' },
        { key: 'content', label: 'Content', type: 'textarea' },
        { key: 'cover_image', label: 'Cover Image', type: 'image', folder: 'blog' },
        { key: 'author', label: 'Author', type: 'text' },
        { key: 'tags', label: 'Tags', type: 'array', placeholder: 'One tag per line' },
        { key: 'published', label: 'Published', type: 'boolean' },
      ]}
    />
  );
}
