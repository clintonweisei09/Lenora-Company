// Shared input validation & sanitization helpers matching firebase-blueprint.json limits

export const EMAIL_REGEX = /^[a-zA-Z0-9._+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/;
export const SLUG_REGEX = /^[a-z0-9\-]+$/;
export const ID_REGEX = /^[a-zA-Z0-9_\-]+$/;
export const DIGITS_ONLY_REGEX = /^[0-9]*$/;

export function isValidEmail(val: string): boolean {
  const trimmed = val.trim();
  return trimmed.length >= 5 && trimmed.length <= 150 && EMAIL_REGEX.test(trimmed);
}

export function isValidSlug(val: string): boolean {
  const trimmed = val.trim();
  return trimmed.length >= 1 && trimmed.length <= 200 && SLUG_REGEX.test(trimmed);
}

export function slugify(val: string): string {
  return val
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export function isSafeHttpUrl(val: string): boolean {
  const trimmed = val.trim();
  if (!trimmed) return true;
  if (trimmed.length > 500) return false;
  return /^https?:\/\/.+/i.test(trimmed);
}

export function cleanString(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

export function cleanUrl(val: unknown, maxLen = 500): string {
  const s = cleanString(val, maxLen);
  if (!s) return '';
  return /^https?:\/\/.+/i.test(s) ? s : '';
}

export function cleanDigits(val: unknown, maxLen = 20): string {
  if (typeof val !== 'string') return '';
  return val.replace(/[^0-9]/g, '').slice(0, maxLen);
}

export function cleanInt(val: unknown, min: number, max: number, fallback = 0): number {
  const num = Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, Math.round(num)));
}

export function cleanOptionalNumber(val: unknown): number | null {
  if (val === '' || val === null || val === undefined) return null;
  const num = Number(val);
  return Number.isFinite(num) ? num : null;
}

export function cleanStringArray(val: unknown, maxItems: number, maxItemLen = 500): string[] {
  if (!Array.isArray(val)) return [];
  return val
    .map((item) => cleanString(String(item ?? ''), maxItemLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

export function isValidWhatsApp(val: string): boolean {
  return val.length <= 20 && DIGITS_ONLY_REGEX.test(val);
}
