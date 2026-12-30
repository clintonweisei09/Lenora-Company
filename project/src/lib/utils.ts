import { clsx, type ClassValue } from 'clsx';

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatDate(date: string | null): string {
  if (!date) return '—';
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateTime(date: string | null): string {
  if (!date) return '—';
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatPrice(price: number | null | undefined): string {
  if (price == null) return 'Price on request';
  if (price >= 1000000) {
    return `KSh ${(price / 1000000).toFixed(1).replace(/\.0$/, '')}M`;
  }
  if (price >= 1000) {
    return `KSh ${(price / 1000).toFixed(0)}K`;
  }
  return `KSh ${price.toLocaleString()}`;
}
