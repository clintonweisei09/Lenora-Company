import { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Bed, Bath, Maximize, MapPin, Search, SlidersHorizontal, Home, Car } from 'lucide-react';
import { useSEO } from '@/hooks/useSEO';
import { PageHero } from '@/components/layout/PageHero';
import { Reveal } from '@/components/ui/Reveal';
import { LazyImage } from '@/components/ui/LazyImage';
import { getProperties } from '@/lib/data';
import type { Property, PropertyStatus, PropertyType } from '@/types';
import { formatPrice, cn } from '@/lib/utils';

const STATUS_STYLES: Record<PropertyStatus, string> = {
  'for-sale': 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400',
  'sold': 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400',
  'under-offer': 'bg-gold-100 text-gold-700 dark:bg-gold-500/15 dark:text-gold-400',
};

const STATUS_LABELS: Record<PropertyStatus, string> = {
  'for-sale': 'For Sale',
  'sold': 'Sold',
  'under-offer': 'Under Offer',
};

const TYPE_LABELS: Record<PropertyType, string> = {
  house: 'House',
  apartment: 'Apartment',
  villa: 'Villa',
  townhouse: 'Townhouse',
  plot: 'Plot',
};

const SORT_OPTIONS = [
  { key: 'featured', label: 'Featured first' },
  { key: 'price-low', label: 'Price: Low to High' },
  { key: 'price-high', label: 'Price: High to Low' },
  { key: 'newest', label: 'Newest' },
];

export function PropertiesPage() {
  useSEO({ title: 'Homes & Properties for Sale', description: 'Browse Lenora\'s premium portfolio of villas, townhouses, and apartments for sale. Each home features cabro-paved compounds, landscaped walkways, and quality finishes.', path: '/properties' });

  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [sortBy, setSortBy] = useState('featured');
  const [query, setQuery] = useState('');

  useEffect(() => {
    getProperties().then(setProperties).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    let result = [...properties];
    if (statusFilter !== 'all') result = result.filter((p) => p.status === statusFilter);
    if (typeFilter !== 'all') result = result.filter((p) => p.type === typeFilter);
    if (query.trim()) {
      const q = query.toLowerCase();
      result = result.filter((p) =>
        p.title.toLowerCase().includes(q) ||
        (p.location || '').toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q)
      );
    }
    switch (sortBy) {
      case 'price-low': result.sort((a, b) => (a.price || 0) - (b.price || 0)); break;
      case 'price-high': result.sort((a, b) => (b.price || 0) - (a.price || 0)); break;
      case 'newest': result.reverse(); break;
      default: result.sort((a, b) => Number(b.featured) - Number(a.featured));
    }
    return result;
  }, [properties, statusFilter, typeFilter, sortBy, query]);

  const types = useMemo(() => Array.from(new Set(properties.map((p) => p.type))), [properties]);

  return (
    <>
      <PageHero
        title="Homes for Sale"
        subtitle="Find your dream home from our portfolio of premium villas, townhouses, and apartments — each with cabro-paved compounds, landscaped walkways, and quality finishes."
        bgImage="https://images.pexels.com/photos/8092380/pexels-photo-8092380.jpeg?auto=compress&cs=tinysrgb&w=1920"
        breadcrumb={[{ label: 'Home', to: '/' }, { label: 'Properties' }]}
      />

      <section className="section-py">
        <div className="container-px mx-auto max-w-7xl">
          {/* Filters bar */}
          <Reveal>
            <div className="rounded-2xl bg-white dark:bg-navy-800 border border-slate-200 dark:border-navy-700/50 p-5 lg:p-6 shadow-sm mb-10">
              <div className="flex flex-col gap-5">
                <div className="relative">
                  <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search by title, location, or keyword..."
                    className="w-full rounded-full border border-slate-300 dark:border-navy-700 bg-slate-50 dark:bg-navy-900 pl-12 pr-4 py-3 text-sm text-navy-950 dark:text-white placeholder:text-slate-400 focus:border-gold-400 focus:outline-none focus:ring-2 focus:ring-gold-400/30"
                  />
                </div>
                <div className="grid gap-5 lg:grid-cols-3">
                  <div>
                    <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Status</p>
                    <div className="flex flex-wrap gap-2">
                      {['all', 'for-sale', 'under-offer', 'sold'].map((s) => (
                        <button
                          key={s}
                          onClick={() => setStatusFilter(s)}
                          className={cn(
                            'rounded-full px-4 py-2 text-sm font-medium transition-colors',
                            statusFilter === s ? 'bg-gold-400 text-navy-950' : 'bg-slate-100 dark:bg-navy-700/50 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-navy-700'
                          )}
                        >
                          {s === 'all' ? 'All' : STATUS_LABELS[s as PropertyStatus]}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Type</p>
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => setTypeFilter('all')}
                        className={cn(
                          'rounded-full px-4 py-2 text-sm font-medium transition-colors',
                          typeFilter === 'all' ? 'bg-gold-400 text-navy-950' : 'bg-slate-100 dark:bg-navy-700/50 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-navy-700'
                        )}
                      >All</button>
                      {types.map((t) => (
                        <button
                          key={t}
                          onClick={() => setTypeFilter(t)}
                          className={cn(
                            'rounded-full px-4 py-2 text-sm font-medium transition-colors',
                            typeFilter === t ? 'bg-gold-400 text-navy-950' : 'bg-slate-100 dark:bg-navy-700/50 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-navy-700'
                          )}
                        >{TYPE_LABELS[t]}</button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5"><SlidersHorizontal size={14} /> Sort by</p>
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="w-full rounded-full border border-slate-300 dark:border-navy-700 bg-slate-50 dark:bg-navy-900 px-4 py-2.5 text-sm text-navy-950 dark:text-white focus:border-gold-400 focus:outline-none"
                    >
                      {SORT_OPTIONS.map((o) => <option key={o.key} value={o.key}>{o.label}</option>)}
                    </select>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>

          <p className="mb-6 text-sm text-slate-500 dark:text-slate-400">{filtered.length} propert{filtered.length !== 1 ? 'ies' : 'y'} found</p>

          {loading ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-80 rounded-2xl bg-slate-100 dark:bg-navy-800 animate-pulse" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 dark:border-navy-700 py-20 text-center">
              <p className="text-slate-500 dark:text-slate-400">No properties match your filters. Try adjusting your search.</p>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((prop, i) => (
                <Reveal key={prop.id} delay={(i % 3) * 80}>
                  <Link
                    to={`/properties/${prop.slug}`}
                    className="group block h-full overflow-hidden rounded-2xl bg-white dark:bg-navy-800 border border-slate-200 dark:border-navy-700/50 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                  >
                    <div className="relative aspect-[16/10] overflow-hidden">
                      <LazyImage
                        src={prop.cover_image || ''}
                        alt={prop.title}
                        className="h-full w-full"
                        imgClassName="group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-navy-950/40 to-transparent" />
                      <span className={cn('absolute top-4 left-4 rounded-full px-3 py-1 text-xs font-semibold', STATUS_STYLES[prop.status])}>
                        {STATUS_LABELS[prop.status]}
                      </span>
                      <span className="absolute top-4 right-4 rounded-full bg-white/90 dark:bg-navy-900/90 px-3 py-1 text-xs font-medium text-navy-800 dark:text-slate-200 backdrop-blur-sm flex items-center gap-1">
                        <Home size={12} /> {TYPE_LABELS[prop.type]}
                      </span>
                      <div className="absolute bottom-4 left-4">
                        <span className="font-display text-2xl font-bold text-white drop-shadow-lg">{formatPrice(prop.price)}</span>
                      </div>
                    </div>
                    <div className="p-6">
                      <h3 className="font-display text-lg font-semibold text-navy-950 dark:text-white group-hover:text-gold-500 transition-colors line-clamp-1">{prop.title}</h3>
                      {prop.location && (
                        <p className="mt-1.5 flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
                          <MapPin size={14} /> {prop.location}
                        </p>
                      )}
                      <div className="mt-4 flex items-center gap-4 text-sm text-slate-600 dark:text-slate-300">
                        {prop.bedrooms != null && (
                          <span className="flex items-center gap-1.5"><Bed size={16} className="text-gold-500" /> {prop.bedrooms} Beds</span>
                        )}
                        {prop.bathrooms != null && (
                          <span className="flex items-center gap-1.5"><Bath size={16} className="text-gold-500" /> {prop.bathrooms} Baths</span>
                        )}
                        {prop.area_sqm != null && (
                          <span className="flex items-center gap-1.5"><Maximize size={16} className="text-gold-500" /> {prop.area_sqm}m²</span>
                        )}
                      </div>
                      {prop.agent && (
                        <div className="mt-4 flex items-center gap-2.5 border-t border-slate-100 dark:border-navy-700/50 pt-4">
                          {prop.agent.photo_url && (
                            <img src={prop.agent.photo_url} alt={prop.agent.name} className="h-8 w-8 rounded-full object-cover" />
                          )}
                          <div>
                            <p className="text-xs font-medium text-navy-800 dark:text-slate-200">{prop.agent.name}</p>
                            <p className="text-xs text-slate-400">{prop.agent.title}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
