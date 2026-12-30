import { supabase } from '@/lib/supabase';

type TableName =
  | 'projects' | 'services' | 'blog_posts' | 'testimonials'
  | 'team_members' | 'careers' | 'gallery_items' | 'faq_entries'
  | 'project_images' | 'project_milestones' | 'categories'
  | 'properties' | 'property_images' | 'agents';

export async function adminFetch<T>(table: TableName): Promise<T[]> {
  const { data, error } = await supabase.from(table).select('*').order('created_at', { ascending: false });
  if (error) throw error;
  return data as T[];
}

export async function adminInsert<T extends Record<string, any>>(table: TableName, row: T): Promise<void> {
  const { error } = await supabase.from(table).insert(row);
  if (error) throw error;
}

export async function adminUpdate<T extends Record<string, any>>(
  table: TableName, id: string, changes: Partial<T>
): Promise<void> {
  const { error } = await supabase.from(table).update(changes).eq('id', id);
  if (error) throw error;
}

export async function adminDelete(table: TableName, id: string): Promise<void> {
  const { error } = await supabase.from(table).delete().eq('id', id);
  if (error) throw error;
}
