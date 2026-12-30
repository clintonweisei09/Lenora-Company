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

export function formatPrice(price: number | null | undefined, rentPeriod?: string | null): string {
  if (price == null) return 'Price on request';
  let formatted: string;
  if (price >= 1000000) {
    formatted = `KSh ${(price / 1000000).toFixed(1).replace(/\.0$/, '')}M`;
  } else if (price >= 1000) {
    formatted = `KSh ${(price / 1000).toFixed(0)}K`;
  } else {
    formatted = `KSh ${price.toLocaleString()}`;
  }
  if (rentPeriod === 'month') return `${formatted}/mo`;
  if (rentPeriod === 'year') return `${formatted}/yr`;
  return formatted;
}

export function formatFullPrice(price: number | null | undefined, rentPeriod?: string | null): string {
  if (price == null) return 'Price on request';
  const formatted = `KES ${Math.round(price).toLocaleString('en-US')}`;
  if (rentPeriod === 'month') return `${formatted} / month`;
  if (rentPeriod === 'year') return `${formatted} / year`;
  return formatted;
}

export function getEffectiveListingType(property: { listing_type?: string; type?: string; status?: string }): 'buy' | 'rent' | 'land' {
  if (property.listing_type === 'buy' || property.listing_type === 'rent' || property.listing_type === 'land') {
    return property.listing_type;
  }
  if (property.status === 'for-rent' || property.status === 'rented') return 'rent';
  if (property.type === 'plot') return 'land';
  return 'buy';
}
