import { Link } from 'react-router-dom';
import { Bed, Bath, Maximize, MapPin, Home, Car, Landmark, ArrowUpRight } from 'lucide-react';
import { LazyImage } from '@/components/ui/LazyImage';
import type { Property, PropertyListingType, PropertyStatus, PropertyType } from '@/types';
import { formatPrice, getEffectiveListingType, cn } from '@/lib/utils';

export const PROPERTY_STATUS_STYLES: Record<PropertyStatus, string> = {
  'for-sale': 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400',
  'for-rent': 'bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-400',
  'sold': 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400',
  'rented': 'bg-slate-200 text-slate-700 dark:bg-slate-600/30 dark:text-slate-300',
  'under-offer': 'bg-gold-100 text-gold-700 dark:bg-gold-500/15 dark:text-gold-400',
};

export const PROPERTY_STATUS_LABELS: Record<PropertyStatus, string> = {
  'for-sale': 'For Sale',
  'for-rent': 'For Rent',
  'sold': 'Sold',
  'rented': 'Rented',
  'under-offer': 'Under Offer',
};

export const PROPERTY_TYPE_LABELS: Record<PropertyType, string> = {
  house: 'House',
  apartment: 'Apartment',
  villa: 'Villa',
  townhouse: 'Townhouse',
  plot: 'Plot',
};

export const LISTING_TYPE_LABELS: Record<PropertyListingType, string> = {
  buy: 'Buy',
  rent: 'Rent',
  land: 'Lands & Plots',
};

interface PropertyCardProps {
  property: Property;
}

export function PropertyCard({ property }: PropertyCardProps) {
  const listingType = getEffectiveListingType(property);
  const showHomeSpecs =
    listingType !== 'land' &&
    (property.bedrooms != null || property.bathrooms != null || property.garages != null);

  return (
    <Link
      to={`/properties/${property.slug}`}
      className="group flex flex-col h-full overflow-hidden rounded-2xl bg-white dark:bg-navy-800 border border-slate-200 dark:border-navy-700/50 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
    >
      <div className="relative aspect-[16/10] overflow-hidden">
        <LazyImage
          src={property.cover_image || ''}
          alt={property.title}
          className="h-full w-full"
          imgClassName="group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950/60 via-navy-950/10 to-transparent" />
        <div className="absolute top-3.5 left-3.5 flex flex-wrap items-center gap-1.5">
          <span
            className={cn(
              'rounded-full px-3 py-1 text-xs font-semibold shadow-sm',
              PROPERTY_STATUS_STYLES[property.status] || PROPERTY_STATUS_STYLES['for-sale']
            )}
          >
            {PROPERTY_STATUS_LABELS[property.status] || property.status}
          </span>
          <span className="rounded-full bg-navy-950/80 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
            {LISTING_TYPE_LABELS[listingType]}
          </span>
        </div>
        <span className="absolute top-3.5 right-3.5 rounded-full bg-white/95 dark:bg-navy-900/95 px-2.5 py-1 text-xs font-medium text-navy-800 dark:text-slate-200 backdrop-blur-sm flex items-center gap-1 shadow-sm">
          {listingType === 'land' ? <Landmark size={12} /> : <Home size={12} />}
          {PROPERTY_TYPE_LABELS[property.type] || property.type}
        </span>
        <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between gap-2">
          <span className="font-display text-2xl font-bold text-white drop-shadow-lg">
            {formatPrice(property.price, property.rent_period)}
          </span>
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity">
            <ArrowUpRight size={16} />
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-lg font-semibold text-navy-950 dark:text-white group-hover:text-gold-500 transition-colors line-clamp-1">
          {property.title}
        </h3>
        {property.location && (
          <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400 line-clamp-1">
            <MapPin size={14} className="shrink-0 text-gold-500" /> {property.location}
          </p>
        )}

        {/* Full specs grid: Beds, Baths, Area (m²), Garage, Plot Size */}
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 border-t border-slate-100 dark:border-navy-700/50 pt-3.5">
          {showHomeSpecs && property.bedrooms != null && (
            <span className="flex items-center gap-1.5" title="Bedrooms">
              <Bed size={15} className="text-gold-500 shrink-0" />
              <span>{property.bedrooms} {property.bedrooms === 1 ? 'Bed' : 'Beds'}</span>
            </span>
          )}
          {showHomeSpecs && property.bathrooms != null && (
            <span className="flex items-center gap-1.5" title="Bathrooms">
              <Bath size={15} className="text-gold-500 shrink-0" />
              <span>{property.bathrooms} {property.bathrooms === 1 ? 'Bath' : 'Baths'}</span>
            </span>
          )}
          {property.area_sqm != null && property.area_sqm > 0 && (
            <span className="flex items-center gap-1.5" title="Area in square meters">
              <Maximize size={14} className="text-gold-500 shrink-0" />
              <span>{property.area_sqm.toLocaleString()} m²</span>
            </span>
          )}
          {showHomeSpecs && property.garages != null && property.garages > 0 && (
            <span className="flex items-center gap-1.5" title="Garage / Parking spaces">
              <Car size={15} className="text-gold-500 shrink-0" />
              <span>{property.garages} {property.garages === 1 ? 'Garage' : 'Garages'}</span>
            </span>
          )}
          {property.plot_size && (
            <span className="flex items-center gap-1.5" title="Plot size">
              <Landmark size={14} className="text-gold-500 shrink-0" />
              <span>{property.plot_size}</span>
            </span>
          )}
        </div>

        <div className="mt-auto pt-4">
          {property.agent ? (
            <div className="flex items-center justify-between gap-2.5 border-t border-slate-100 dark:border-navy-700/50 pt-3.5">
              <div className="flex items-center gap-2.5 min-w-0">
                {property.agent.photo_url && (
                  <img
                    src={property.agent.photo_url}
                    alt={property.agent.name}
                    className="h-7 w-7 rounded-full object-cover shrink-0"
                  />
                )}
                <div className="min-w-0">
                  <p className="text-xs font-medium text-navy-800 dark:text-slate-200 truncate">{property.agent.name}</p>
                  <p className="text-[11px] text-slate-400 truncate">{property.agent.title}</p>
                </div>
              </div>
              <span className="text-xs font-semibold text-gold-600 dark:text-gold-400 shrink-0">View Details</span>
            </div>
          ) : (
            <div className="flex items-center justify-end border-t border-slate-100 dark:border-navy-700/50 pt-3.5">
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-gold-600 dark:text-gold-400">
                View Full Details <ArrowUpRight size={13} />
              </span>
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
