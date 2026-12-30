import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { auth, db, storage } from '@/lib/firebase';
import { cleanString } from '@/lib/validation';

const MAX_SIZE = 10 * 1024 * 1024; // 10 MB
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

export async function uploadImage(file: File, folder = 'uploads'): Promise<string> {
  if (!ALLOWED_MIME_TYPES.includes(file.type)) {
    throw new Error('Only JPG, PNG, WebP, and GIF images are allowed (SVG uploads are blocked for security).');
  }
  if (file.size > MAX_SIZE) {
    throw new Error('File too large. Maximum size is 10 MB.');
  }

  const safeFolder = folder.replace(/[^a-zA-Z0-9_\-]/g, '') || 'uploads';
  const ext = file.type.split('/')[1]?.replace('jpeg', 'jpg') || 'jpg';
  const fileName = `media/${safeFolder}/${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${ext}`;

  try {
    const storageRef = ref(storage, fileName);
    await uploadBytes(storageRef, file, {
      contentType: file.type,
      cacheControl: 'public,max-age=3600',
    });
    return await getDownloadURL(storageRef);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    if (message.includes('storage/unauthorized') || message.includes('storage/object-not-found') || message.includes('retry-limit-exceeded')) {
      throw new Error('Firebase Storage is not enabled or rules deny uploads. Paste a direct https:// image URL instead, or enable Storage in your Firebase Console.');
    }
    throw new Error(`Upload failed: ${message}`);
  }
}

export async function logActivity(action: string, entityType: string, entityTitle?: string): Promise<void> {
  try {
    const user = auth.currentUser;
    if (!user || !user.email || !user.emailVerified) return;
    await addDoc(collection(db, 'activity_log'), {
      user_email: user.email.toLowerCase(),
      user_uid: user.uid,
      action: cleanString(action, 60),
      entity_type: cleanString(entityType, 60),
      entity_title: cleanString(entityTitle || '', 200),
      createdAt: serverTimestamp(),
    });
  } catch {
    // Activity logging is best-effort and never blocks the primary operation
  }
}
