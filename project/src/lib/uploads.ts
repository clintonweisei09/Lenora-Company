import { supabase } from '@/lib/supabase';

const BUCKET = 'media';
const MAX_SIZE = 10 * 1024 * 1024; // 10 MB

export async function uploadImage(file: File, folder = 'uploads'): Promise<string> {
  if (file.size > MAX_SIZE) {
    throw new Error('File too large. Maximum size is 10 MB.');
  }

  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const fileName = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${ext}`;

  const { error } = await supabase.storage.from(BUCKET).upload(fileName, file, {
    cacheControl: '3600',
    upsert: false,
  });

  if (error) throw error;

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(fileName);
  return data.publicUrl;
}

export async function deleteImage(url: string): Promise<void> {
  try {
    const urlObj = new URL(url);
    const path = urlObj.pathname.split(`/storage/v1/object/public/${BUCKET}/`)[1];
    if (!path) return;
    await supabase.storage.from(BUCKET).remove([path]);
  } catch {
    // If URL parsing fails, silently skip — the DB row is what matters
  }
}

export async function logActivity(action: string, entityType: string, entityTitle?: string): Promise<void> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    await supabase.from('activity_log').insert({
      user_email: user?.email || 'unknown',
      action,
      entity_type: entityType,
      entity_title: entityTitle,
    });
  } catch {
    // Activity logging is best-effort — don't block the main operation
  }
}
