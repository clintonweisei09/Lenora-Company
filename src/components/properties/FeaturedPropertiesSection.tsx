import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Home,
  MapPin,
  Search,
  Bed,
  Bath,
  Car,
  Maximize2,
  ArrowRight,
  ChevronDown,
  Wallet,
  KeyRound,
  Landmark,
} from 'lucide-react';
import type { Property } from '@/types';
import { formatFullPrice, getEffectiveListingType } from '@/lib/utils';

const HERO_BG =
  'https://images.pexels.com/photos/8134745/pexels-photo-8134745.jpeg?auto=compress&cs=tinysrgb&w=1920';

const PRICE_RANGES = [
  { key: 'any', label: 'Any Price', min: '', max: '' },
  { key: 'rent-under-100k', label: 'Under KES 100,000', min: '', max: '100000' },
  { key: 'rent-100k-300k', label: 'KES 100K – 300K', min: '100000', max: '300000' },
  { key: 'under-15m', label: 'Under KES 15M', min: '', max: '15000000' },
  { key: '15m-30m', label: 'KES 15M – 30M', min: '15000000', max: '30000000' },
  { key: '30m-50m', label: 'KES 30M – 50M', min: '30000000', max: '50000000' },
  { key: 'above-50m', label: 'Above KES 50M', min: '50000000', max: '' },
];

const PROPERTY_TYPE_OPTIONS = [
  { value: 'all', label: 'All Property Types', route: '/properties' },
  { value: 'buy', label: 'Buy', route: '/properties/buy' },
  { value: 'rent', label: 'Rent', route: '/properties/rent' },
  { value: 'land', label: 'Lands & Plots', route: '/properties/land' },
  { value: 'villa', label: 'Villa', route: '/properties' },
  { value: 'house', label: 'House', route: '/properties' },
  { value: 'townhouse', label: 'Townhouse', route: '/properties' },
  { value: 'apartment', label: 'Apartment', route: '/properties' },
  { value: 'plot', label: 'Plot', route: '/properties/land' },
];

interface FeaturedPropertiesSectionProps {
  properties: Property[];
  loading: boolean;
}

export function FeaturedPropertiesSection({ properties, loading }: FeaturedPropertiesSectionProps) {
  const navigate = useNavigate();
  const [selectedType, setSelectedType] = useState('all');
  const [selectedLocation, setSelectedLocation] = useState('all');
  const [selectedPrice, setSelectedPrice] = useState('any');

  const locations = useMemo(() => {
    const unique = new Set<string>();
    properties.forEach((p) => {
      if (p.location?.trim()) unique.add(p.location.trim());
    });
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, [properties]);

  const featuredProperties = useMemo(
    () =>
      [...properties]
        .sort((a, b) => Number(b.featured) - Number(a.featured))
        .slice(0, 12),
    [properties]
  );

  const categoryCounts = useMemo(() => {
    const counts = { buy: 0, rent: 0, land: 0 };
    properties.forEach((p) => {
      const cat = getEffectiveListingType(p);
      if (cat === 'buy' || cat === 'rent' || cat === 'land') {
        counts[cat] += 1;
      }
    });
    return counts;
  }, [properties]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const typeOpt = PROPERTY_TYPE_OPTIONS.find((o) => o.value === selectedType) || PROPERTY_TYPE_OPTIONS[0];
    const params = new URLSearchParams();

    if (['villa', 'house', 'townhouse', 'apartment'].includes(selectedType)) {
      params.set('type', selectedType);
    }
    if (selectedLocation !== 'all') {
      params.set('q', selectedLocation);
    }
    const priceRange = PRICE_RANGES.find((r) => r.key === selectedPrice);
    if (priceRange?.min) params.set('minPrice', priceRange.min);
    if (priceRange?.max) params.set('maxPrice', priceRange.max);

    const qs = params.toString();
    navigate(qs ? `${typeOpt.route}?${qs}` : typeOpt.route);
  };

  return (
    <section id="real-estate-listings" className="bg-white dark:bg-navy-950">
      {/* Hero Banner with Search Bar */}
      <div className="relative overflow-hidden">
        <img
          src={HERO_BG}
          alt="Luxury modern home"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#071528]/90 via-[#0b1f3a]/70 to-[#0b1f3a]/25" />

        <div className="container-px relative z-10 mx-auto max-w-7xl py-10 sm:py-12 lg:py-14">
          <h2 className="font-display text-3xl sm:text-4xl lg:text-[46px] font-bold tracking-tight text-white drop-shadow-sm leading-tight">
            Find Your Dream Home
          </h2>
          <p className="mt-1.5 text-base sm:text-lg font-medium text-white/95 drop-shadow-sm">
            Buy, Rent or Invest in the Best Properties
          </p>

          <form
            onSubmit={handleSearch}
            className="mt-6 grid gap-2.5 sm:grid-cols-2 lg:flex lg:flex-nowrap lg:items-center max-w-5xl"
          >
            {/* Property Type Dropdown */}
            <div className="relative flex-1 min-w-[190px]">
              <Home
                size={18}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#0b1f3a]"
                strokeWidth={2.2}
              />
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                aria-label="Property type"
                className="w-full appearance-none rounded-lg bg-white pl-10 pr-9 py-3 text-sm font-medium text-slate-900 shadow-md focus:outline-none focus:ring-2 focus:ring-[#0066FF]"
              >
                {PROPERTY_TYPE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={16}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-600"
              />
            </div>

            {/* Locations Dropdown */}
            <div className="relative flex-1 min-w-[190px]">
              <MapPin
                size={18}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#0b1f3a]"
                strokeWidth={2.2}
              />
              <select
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
                aria-label="Location"
                className="w-full appearance-none rounded-lg bg-white pl-10 pr-9 py-3 text-sm font-medium text-slate-900 shadow-md focus:outline-none focus:ring-2 focus:ring-[#0066FF]"
              >
                <option value="all">All Locations</option>
                {locations.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={16}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-600"
              />
            </div>

            {/* Price Dropdown */}
            <div className="relative flex-1 min-w-[190px]">
              <Wallet
                size={18}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#0b1f3a]"
                strokeWidth={2.2}
              />
              <select
                value={selectedPrice}
                onChange={(e) => setSelectedPrice(e.target.value)}
                aria-label="Price range"
                className="w-full appearance-none rounded-lg bg-white pl-10 pr-9 py-3 text-sm font-medium text-slate-900 shadow-md focus:outline-none focus:ring-2 focus:ring-[#0066FF]"
              >
                {PRICE_RANGES.map((r) => (
                  <option key={r.key} value={r.key}>
                    {r.label}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={16}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-600"
              />
            </div>

            {/* Search Button */}
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0066FF] hover:bg-[#0052CC] px-7 py-3 text-sm font-semibold text-white shadow-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Search size={18} strokeWidth={2.4} />
              <span>Search Properties</span>
            </button>
          </form>

          {/* Category Counts */}
          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <Link
              to="/properties/buy"
              className="inline-flex items-center gap-2 rounded-lg bg-white/15 hover:bg-white/25 border border-white/25 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white backdrop-blur-sm transition-colors"
            >
              <Home size={15} className="text-white/90" />
              <span>Buy</span>
              <span className="rounded bg-white px-1.5 py-0.5 text-[11px] font-bold text-[#0b1f3a] leading-none">
                {loading ? '—' : categoryCounts.buy}
              </span>
            </Link>
            <Link
              to="/properties/rent"
              className="inline-flex items-center gap-2 rounded-lg bg-white/15 hover:bg-white/25 border border-white/25 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white backdrop-blur-sm transition-colors"
            >
              <KeyRound size={15} className="text-white/90" />
              <span>Rent</span>
              <span className="rounded bg-white px-1.5 py-0.5 text-[11px] font-bold text-[#0b1f3a] leading-none">
                {loading ? '—' : categoryCounts.rent}
              </span>
            </Link>
            <Link
              to="/properties/land"
              className="inline-flex items-center gap-2 rounded-lg bg-white/15 hover:bg-white/25 border border-white/25 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white backdrop-blur-sm transition-colors"
            >
              <Landmark size={15} className="text-white/90" />
              <span>Lands &amp; Plots</span>
              <span className="rounded bg-white px-1.5 py-0.5 text-[11px] font-bold text-[#0b1f3a] leading-none">
                {loading ? '—' : categoryCounts.land}
              </span>
            </Link>
          </div>
        </div>
      </div>

      {/* Featured Properties Header + 4-Column Grid */}
      <div className="container-px mx-auto max-w-7xl py-7 lg:py-9">
        <div className="mb-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#1D4ED8] dark:text-[#60A5FA]">
              <Home size={30} className="fill-[#1D4ED8] text-[#1D4ED8] dark:fill-[#60A5FA] dark:text-[#60A5FA]" />
            </span>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0b1f3a] dark:text-white tracking-tight">
              Featured Properties
            </h3>
          </div>
          <Link
            to="/properties"
            className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-[#1D4ED8] hover:text-[#1E40AF] dark:text-[#60A5FA] dark:hover:text-[#93C5FD] transition-colors whitespace-nowrap"
          >
            View All Properties <ArrowRight size={15} strokeWidth={2.5} />
          </Link>
        </div>

        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 12 }).map((_, i) => (
              <div
                key={i}
                className="overflow-hidden rounded-xl border border-slate-200 dark:border-navy-800 bg-white dark:bg-navy-900"
              >
                <div className="aspect-[16/10] w-full bg-slate-200 dark:bg-navy-800 animate-pulse" />
                <div className="p-3.5 space-y-2">
                  <div className="h-5 w-2/3 rounded bg-slate-200 dark:bg-navy-800 animate-pulse" />
                  <div className="h-4 w-4/5 rounded bg-slate-200 dark:bg-navy-800 animate-pulse" />
                  <div className="h-3.5 w-1/2 rounded bg-slate-200 dark:bg-navy-800 animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        ) : featuredProperties.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 dark:border-navy-700 bg-slate-50 dark:bg-navy-900/50 px-6 py-12 text-center">
            <p className="font-display text-lg font-semibold text-navy-950 dark:text-white">
              No properties listed yet
            </p>
            <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              Add properties for sale, rent, or land in the Admin Portal to display them here.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <Link
                to="/properties"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0066FF] hover:bg-[#0052CC] px-5 py-2.5 text-xs font-semibold text-white transition-colors"
              >
                Explore Real Estate <ArrowRight size={14} />
              </Link>
              <Link to="/quote?type=Property+Purchase+Inquiry" className="btn-outline !py-2 !px-5 text-xs">
                Enquire Now
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProperties.map((prop) => {
              const listingType = getEffectiveListingType(prop);
              const showBedsBaths = listingType !== 'land';
              const plotLabel = prop.plot_size?.trim() || '';
              const hasParking = prop.garages != null && prop.garages > 0;
              const areaLabel =
                prop.area_sqm != null && prop.area_sqm > 0
                  ? `${prop.area_sqm.toLocaleString()} m²`
                  : '';

              return (
                <Link
                  key={prop.id}
                  to={`/properties/${prop.slug}`}
                  className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 dark:border-navy-800 bg-white dark:bg-navy-900 shadow-sm hover:shadow-lg transition-all duration-200"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100 dark:bg-navy-800">
                    {prop.cover_image ? (
                      <img
                        src={prop.cover_image}
                        alt={prop.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-slate-400">
                        <Home size={32} />
                      </div>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col p-3.5">
                    <p className="text-[17px] font-extrabold text-[#DC0000] dark:text-[#FF4D4D] leading-snug tracking-tight">
                      {formatFullPrice(prop.price, prop.rent_period)}
                    </p>
                    <h4 className="mt-0.5 text-[14px] font-bold text-[#0b1f3a] dark:text-white group-hover:text-[#0066FF] dark:group-hover:text-[#60A5FA] transition-colors line-clamp-1">
                      {prop.title}
                    </h4>
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-600 dark:text-slate-400 line-clamp-1">
                      <MapPin size={12} className="shrink-0 text-[#0b1f3a] dark:text-slate-400" />
                      <span>{prop.location || 'Kenya'}</span>
                    </p>

                    <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] sm:text-xs font-medium text-slate-700 dark:text-slate-300">
                      {showBedsBaths && prop.bedrooms != null && (
                        <span className="inline-flex items-center gap-1">
                          <Bed size={13} className="shrink-0 text-[#0b1f3a] dark:text-slate-400" />
                          {prop.bedrooms} {prop.bedrooms === 1 ? 'Bed' : 'Beds'}
                        </span>
                      )}
                      {showBedsBaths && prop.bathrooms != null && (
                        <span className="inline-flex items-center gap-1">
                          <Bath size={13} className="shrink-0 text-[#0b1f3a] dark:text-slate-400" />
                          {prop.bathrooms} {prop.bathrooms === 1 ? 'Bath' : 'Baths'}
                        </span>
                      )}
                      {plotLabel ? (
                        <span className="inline-flex items-center gap-1">
                          <Maximize2 size={12} className="shrink-0 text-[#0b1f3a] dark:text-slate-400" />
                          {plotLabel}
                        </span>
                      ) : hasParking ? (
                        <span className="inline-flex items-center gap-1">
                          <Car size={13} className="shrink-0 text-[#0b1f3a] dark:text-slate-400" />
                          Parking
                        </span>
                      ) : areaLabel ? (
                        <span className="inline-flex items-center gap-1">
                          <Maximize2 size={12} className="shrink-0 text-[#0b1f3a] dark:text-slate-400" />
                          {areaLabel}
                        </span>
                      ) : null}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
