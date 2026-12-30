import { useEffect, useState, useMemo, lazy, Suspense } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Bed, Search, SlidersHorizontal, RotateCcw, Home, KeyRound, Landmark, LayoutGrid, Columns2, Map as MapIcon,
} from 'lucide-react';
import { useSEO } from '@/hooks/useSEO';
import { PageHero } from '@/components/layout/PageHero';
import { Reveal } from '@/components/ui/Reveal';
import {
  PropertyCard,
  PROPERTY_STATUS_LABELS,
  PROPERTY_TYPE_LABELS,
} from '@/components/properties/PropertyCard';
import { getProperties } from '@/lib/data';
import type { Property, PropertyListingType, PropertyStatus } from '@/types';
import { getEffectiveListingType, cn } from '@/lib/utils';

const PropertiesMapView = lazy(() =>
  import('@/components/properties/PropertiesMapView').then((m) => ({ default: m.PropertiesMapView }))
);

type ViewMode = 'grid' | 'split' | 'map';

type ListingFilter = 'all' | PropertyListingType;

const LISTING_META: Record<
  ListingFilter,
  {
    title: string;
    heroTitle: string;
    subtitle: string;
    path: string;
    bgImage: string;
  }
> = {
  all: {
    title: 'Real Estate — Buy, Rent & Lands',
    heroTitle: 'Real Estate & Properties',
    subtitle: 'Browse homes for sale, rental residences, and serviced lands & plots — with full pricing, square meters, bedrooms, bathrooms, garages, and verified details.',
    path: '/properties',
    bgImage: 'https://images.pexels.com/photos/8092380/pexels-photo-8092380.jpeg?auto=compress&cs=tinysrgb&w=1920',
  },
  buy: {
    title: 'Properties for Sale — Buy',
    heroTitle: 'Buy a Home',
    subtitle: 'Explore completed villas, townhouses, houses, and apartments for sale with cabro-paved compounds, landscaped gardens, and quality finishes.',
    path: '/properties/buy',
    bgImage: 'https://images.pexels.com/photos/8134821/pexels-photo-8134821.jpeg?auto=compress&cs=tinysrgb&w=1920',
  },
  rent: {
    title: 'Properties for Rent — To Let',
    heroTitle: 'Homes for Rent',
    subtitle: 'Move-in-ready houses, apartments, and townhouses available for monthly or yearly lease in prime residential neighborhoods.',
    path: '/properties/rent',
    bgImage: 'https://images.pexels.com/photos/7031600/pexels-photo-7031600.jpeg?auto=compress&cs=tinysrgb&w=1920',
  },
  land: {
    title: 'Lands & Plots for Sale',
    heroTitle: 'Lands & Plots',
    subtitle: 'Serviced residential and commercial plots with ready titles, access roads, utilities, and clear square-meter and acreage measurements.',
    path: '/properties/land',
    bgImage: 'https://images.pexels.com/photos/37692742/pexels-photo-37692742.jpeg?auto=compress&cs=tinysrgb&w=1920',
  },
};

const CATEGORY_TABS: Array<{ key: ListingFilter; label: string; to: string; icon: typeof Home }> = [
  { key: 'all', label: 'All Listings', to: '/properties', icon: LayoutGrid },
  { key: 'buy', label: 'Buy', to: '/properties/buy', icon: Home },
  { key: 'rent', label: 'Rent', to: '/properties/rent', icon: KeyRound },
  { key: 'land', label: 'Lands & Plots', to: '/properties/land', icon: Landmark },
];

const SORT_OPTIONS = [
  { key: 'featured', label: 'Featured first' },
  { key: 'price-low', label: 'Price: Low to High' },
  { key: 'price-high', label: 'Price: High to Low' },
  { key: 'area-high', label: 'Largest area first' },
  { key: 'newest', label: 'Newest' },
];

const BEDROOM_OPTIONS = [
  { value: 0, label: 'Any' },
  { value: 1, label: '1+' },
  { value: 2, label: '2+' },
  { value: 3, label: '3+' },
  { value: 4, label: '4+' },
  { value: 5, label: '5+' },
];

interface PropertiesPageProps {
  defaultCategory?: ListingFilter;
}

export function PropertiesPage({ defaultCategory = 'all' }: PropertiesPageProps) {
  const meta = LISTING_META[defaultCategory];
  useSEO({
    title: meta.title,
    description: meta.subtitle,
    path: meta.path,
  });

  const [searchParams, setSearchParams] = useSearchParams();
  const rawView = searchParams.get('view');
  const viewMode: ViewMode = rawView === 'map' || rawView === 'split' ? rawView : 'grid';
  const setViewMode = (next: ViewMode) => {
    const updated = new URLSearchParams(searchParams);
    if (next === 'grid') {
      updated.delete('view');
    } else {
      updated.set('view', next);
    }
    setSearchParams(updated, { replace: true });
  };

  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState(() => searchParams.get('type') || 'all');
  const [minBeds, setMinBeds] = useState<number>(0);
  const [minPrice, setMinPrice] = useState<string>(() => searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState<string>(() => searchParams.get('maxPrice') || '');
  const [sortBy, setSortBy] = useState('featured');
  const [query, setQuery] = useState(() => searchParams.get('q') || '');

  useEffect(() => {
    getProperties().then(setProperties).catch(() => {}).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    setStatusFilter('all');
    setTypeFilter(searchParams.get('type') || 'all');
    setMinBeds(0);
    setMinPrice(searchParams.get('minPrice') || '');
    setMaxPrice(searchParams.get('maxPrice') || '');
    setQuery(searchParams.get('q') || '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultCategory]);

  const categoryScoped = useMemo(() => {
    if (defaultCategory === 'all') return properties;
    return properties.filter((p) => getEffectiveListingType(p) === defaultCategory);
  }, [properties, defaultCategory]);

  const statusChoices = useMemo<PropertyStatus[]>(() => {
    if (defaultCategory === 'rent') return ['for-rent', 'under-offer', 'rented'];
    if (defaultCategory === 'buy' || defaultCategory === 'land') return ['for-sale', 'under-offer', 'sold'];
    return ['for-sale', 'for-rent', 'under-offer', 'sold', 'rented'];
  }, [defaultCategory]);

  const types = useMemo(
    () => Array.from(new Set(categoryScoped.map((p) => p.type))),
    [categoryScoped]
  );

  const hasActiveFilters =
    statusFilter !== 'all' ||
    typeFilter !== 'all' ||
    minBeds > 0 ||
    minPrice.trim() !== '' ||
    maxPrice.trim() !== '' ||
    query.trim() !== '';

  const resetFilters = () => {
    setStatusFilter('all');
    setTypeFilter('all');
    setMinBeds(0);
    setMinPrice('');
    setMaxPrice('');
    setQuery('');
    setSortBy('featured');
  };

  const filtered = useMemo(() => {
    let result = [...categoryScoped];
    if (statusFilter !== 'all') result = result.filter((p) => p.status === statusFilter);
    if (typeFilter !== 'all') result = result.filter((p) => p.type === typeFilter);
    if (minBeds > 0) result = result.filter((p) => (p.bedrooms ?? 0) >= minBeds);

    const parsedMin = minPrice.trim() !== '' ? Number(minPrice) : null;
    const parsedMax = maxPrice.trim() !== '' ? Number(maxPrice) : null;
    if (parsedMin != null && Number.isFinite(parsedMin) && parsedMin > 0) {
      result = result.filter((p) => p.price != null && p.price >= parsedMin);
    }
    if (parsedMax != null && Number.isFinite(parsedMax) && parsedMax > 0) {
      result = result.filter((p) => p.price != null && p.price <= parsedMax);
    }

    if (query.trim()) {
      const q = query.toLowerCase();
      result = result.filter((p) =>
        p.title.toLowerCase().includes(q) ||
        (p.location || '').toLowerCase().includes(q) ||
        (p.plot_size || '').toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q)
      );
    }
    switch (sortBy) {
      case 'price-low': result.sort((a, b) => (a.price || 0) - (b.price || 0)); break;
      case 'price-high': result.sort((a, b) => (b.price || 0) - (a.price || 0)); break;
      case 'area-high': result.sort((a, b) => (b.area_sqm || 0) - (a.area_sqm || 0)); break;
      case 'newest': result.reverse(); break;
      default: result.sort((a, b) => Number(b.featured) - Number(a.featured));
    }
    return result;
  }, [categoryScoped, statusFilter, typeFilter, minBeds, minPrice, maxPrice, sortBy, query]);

  const counts = useMemo(() => ({
    all: properties.length,
    buy: properties.filter((p) => getEffectiveListingType(p) === 'buy').length,
    rent: properties.filter((p) => getEffectiveListingType(p) === 'rent').length,
    land: properties.filter((p) => getEffectiveListingType(p) === 'land').length,
  }), [properties]);

  return (
    <>
      <PageHero
        title={meta.heroTitle}
        subtitle={meta.subtitle}
        bgImage={meta.bgImage}
        breadcrumb={
          defaultCategory === 'all'
            ? [{ label: 'Home', to: '/' }, { label: 'Real Estate' }]
            : [
                { label: 'Home', to: '/' },
                { label: 'Real Estate', to: '/properties' },
                { label: CATEGORY_TABS.find((t) => t.key === defaultCategory)?.label || '' },
              ]
        }
      />

      <section className="py-12 lg:py-16">
        <div className="container-px mx-auto max-w-7xl">
          {/* Category sub-page navigation: All / Buy / Rent / Lands & Plots */}
          <div className="mb-8 flex flex-wrap gap-2.5">
            {CATEGORY_TABS.map(({ key, label, to, icon: Icon }) => {
              const active = defaultCategory === key;
              return (
                <Link
                  key={key}
                  to={viewMode === 'grid' ? to : `${to}?view=${viewMode}`}
                  className={cn(
                    'inline-flex items-center gap-1.5 sm:gap-2 rounded-full px-3.5 sm:px-5 py-2 sm:py-2.5 text-xs sm:text-sm font-semibold transition-all border',
                    active
                      ? 'bg-navy-950 dark:bg-gold-400 text-white dark:text-navy-950 border-navy-950 dark:border-gold-400 shadow-md'
                      : 'bg-white dark:bg-navy-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-navy-700 hover:border-gold-400 hover:text-gold-600 dark:hover:text-gold-400'
                  )}
                >
                  <Icon size={16} />
                  <span>{label}</span>
                  <span
                    className={cn(
                      'rounded-full px-2 py-0.5 text-[11px] font-bold',
                      active
                        ? 'bg-white/20 dark:bg-navy-950/15 text-white dark:text-navy-950'
                        : 'bg-slate-100 dark:bg-navy-700 text-slate-500 dark:text-slate-300'
                    )}
                  >
                    {counts[key]}
                  </span>
                </Link>
              );
            })}
          </div>

          {/* Filters bar */}
          <Reveal>
            <div className="rounded-2xl bg-white dark:bg-navy-800 border border-slate-200 dark:border-navy-700/50 p-5 lg:p-6 shadow-sm mb-8">
              <div className="flex flex-col gap-5">
                <div className="relative">
                  <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search by title, location, plot size, or keyword..."
                    className="w-full rounded-full border border-slate-300 dark:border-navy-700 bg-slate-50 dark:bg-navy-900 pl-12 pr-4 py-3 text-sm text-navy-950 dark:text-white placeholder:text-slate-400 focus:border-gold-400 focus:outline-none focus:ring-2 focus:ring-gold-400/30"
                  />
                </div>
                <div className="grid gap-5 lg:grid-cols-3">
                  <div>
                    <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Status</p>
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => setStatusFilter('all')}
                        className={cn(
                          'rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-colors',
                          statusFilter === 'all' ? 'bg-gold-400 text-navy-950' : 'bg-slate-100 dark:bg-navy-700/50 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-navy-700'
                        )}
                      >
                        All
                      </button>
                      {statusChoices.map((s) => (
                        <button
                          key={s}
                          onClick={() => setStatusFilter(s)}
                          className={cn(
                            'rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-colors',
                            statusFilter === s ? 'bg-gold-400 text-navy-950' : 'bg-slate-100 dark:bg-navy-700/50 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-navy-700'
                          )}
                        >
                          {PROPERTY_STATUS_LABELS[s]}
                        </button>
                      ))}
                    </div>
                  </div>
                  {defaultCategory !== 'land' && (
                    <div>
                      <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Property Type</p>
                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() => setTypeFilter('all')}
                          className={cn(
                            'rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-colors',
                            typeFilter === 'all' ? 'bg-gold-400 text-navy-950' : 'bg-slate-100 dark:bg-navy-700/50 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-navy-700'
                          )}
                        >
                          All
                        </button>
                        {types.map((t) => (
                          <button
                            key={t}
                            onClick={() => setTypeFilter(t)}
                            className={cn(
                              'rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-colors',
                              typeFilter === t ? 'bg-gold-400 text-navy-950' : 'bg-slate-100 dark:bg-navy-700/50 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-navy-700'
                            )}
                          >
                            {PROPERTY_TYPE_LABELS[t]}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  <div>
                    <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                      <SlidersHorizontal size={14} /> Sort by
                    </p>
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="w-full rounded-full border border-slate-300 dark:border-navy-700 bg-slate-50 dark:bg-navy-900 px-4 py-2 text-sm text-navy-950 dark:text-white focus:border-gold-400 focus:outline-none"
                    >
                      {SORT_OPTIONS.map((o) => <option key={o.key} value={o.key}>{o.label}</option>)}
                    </select>
                  </div>
                </div>

                {/* Price Range & Bedrooms */}
                <div className={cn(
                  'grid gap-5 border-t border-slate-100 dark:border-navy-700/50 pt-5 sm:grid-cols-2',
                  defaultCategory !== 'land' ? 'lg:grid-cols-3' : 'lg:grid-cols-2'
                )}>
                  {defaultCategory !== 'land' && (
                    <div>
                      <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                        <Bed size={14} /> Min Bedrooms
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {BEDROOM_OPTIONS.map((opt) => (
                          <button
                            key={opt.value}
                            onClick={() => setMinBeds(opt.value)}
                            className={cn(
                              'rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors',
                              minBeds === opt.value
                                ? 'bg-gold-400 text-navy-950'
                                : 'bg-slate-100 dark:bg-navy-700/50 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-navy-700'
                            )}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  <div>
                    <label className="mb-2.5 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Min {defaultCategory === 'rent' ? 'Rent' : 'Price'} (KSh)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={defaultCategory === 'rent' ? 10000 : 500000}
                      value={minPrice}
                      onChange={(e) => setMinPrice(e.target.value)}
                      placeholder={defaultCategory === 'rent' ? 'e.g. 50,000' : 'e.g. 5,000,000'}
                      className="w-full rounded-full border border-slate-300 dark:border-navy-700 bg-slate-50 dark:bg-navy-900 px-4 py-2 text-sm text-navy-950 dark:text-white placeholder:text-slate-400 focus:border-gold-400 focus:outline-none focus:ring-2 focus:ring-gold-400/30"
                    />
                  </div>
                  <div>
                    <label className="mb-2.5 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Max {defaultCategory === 'rent' ? 'Rent' : 'Price'} (KSh)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={defaultCategory === 'rent' ? 10000 : 500000}
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(e.target.value)}
                      placeholder={defaultCategory === 'rent' ? 'e.g. 300,000' : 'e.g. 50,000,000'}
                      className="w-full rounded-full border border-slate-300 dark:border-navy-700 bg-slate-50 dark:bg-navy-900 px-4 py-2 text-sm text-navy-950 dark:text-white placeholder:text-slate-400 focus:border-gold-400 focus:outline-none focus:ring-2 focus:ring-gold-400/30"
                    />
                  </div>
                </div>
              </div>
            </div>
          </Reveal>

          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {filtered.length} listing{filtered.length !== 1 ? 's' : ''} found
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-gold-600 dark:text-gold-400 hover:underline"
                >
                  <RotateCcw size={13} /> Reset Filters
                </button>
              )}
            </div>

            {/* Grid / Split / Map view switcher */}
            <div
              role="group"
              aria-label="Listings view mode"
              className="inline-flex items-center rounded-full border border-slate-200 dark:border-navy-700 bg-white dark:bg-navy-800 p-1 shadow-sm"
            >
              {(
                [
                  { key: 'grid', label: 'Grid', icon: LayoutGrid },
                  { key: 'split', label: 'Split', icon: Columns2 },
                  { key: 'map', label: 'Map', icon: MapIcon },
                ] as const
              ).map(({ key, label, icon: Icon }) => {
                const active = viewMode === key;
                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setViewMode(key)}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors',
                      active
                        ? 'bg-navy-950 dark:bg-gold-400 text-white dark:text-navy-950 shadow-sm'
                        : 'text-slate-600 dark:text-slate-300 hover:text-navy-950 dark:hover:text-white'
                    )}
                  >
                    <Icon size={14} />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {loading ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-96 rounded-2xl bg-slate-100 dark:bg-navy-800 animate-pulse" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 dark:border-navy-700 py-16 px-6 text-center">
              <p className="text-slate-600 dark:text-slate-300 font-medium">
                {categoryScoped.length === 0
                  ? `No ${defaultCategory === 'all' ? 'real estate' : CATEGORY_TABS.find((t) => t.key === defaultCategory)?.label.toLowerCase()} listings have been published yet.`
                  : 'No properties match your filters. Try adjusting your search.'}
              </p>
              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-4 btn-outline !py-2 !px-5 text-xs"
                >
                  <RotateCcw size={13} /> Reset Filters
                </button>
              ) : (
                <div className="mt-5 flex flex-wrap justify-center gap-3">
                  {defaultCategory !== 'all' && (
                    <Link to="/properties" className="btn-outline !py-2 !px-5 text-xs">
                      View All Listings
                    </Link>
                  )}
                  <Link to="/quote?type=Property+Purchase+Inquiry" className="btn-primary !py-2 !px-5 text-xs">
                    Ask About Availability
                  </Link>
                </div>
              )}
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((prop, i) => (
                <Reveal key={prop.id} delay={(i % 3) * 80}>
                  <PropertyCard property={prop} />
                </Reveal>
              ))}
            </div>
          ) : (
            <Suspense
              fallback={
                <div className="h-[580px] w-full rounded-2xl bg-slate-100 dark:bg-navy-800 animate-pulse" />
              }
            >
              <PropertiesMapView properties={filtered} mode={viewMode} />
            </Suspense>
          )}
        </div>
      </section>
    </>
  );
}
