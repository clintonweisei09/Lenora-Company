import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, Bed, Bath, Maximize, MapPin, Car, CheckCircle2,
  Phone, Mail, MessageCircle, Home, Tag, Landmark,
} from 'lucide-react';
import { useSEO } from '@/hooks/useSEO';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { LazyImage } from '@/components/ui/LazyImage';
import { Lightbox } from '@/components/ui/Lightbox';
import { BackButton } from '@/components/ui/BackButton';
import { MortgageCalculator } from '@/components/properties/MortgageCalculator';
import { ViewingRequestCard } from '@/components/properties/ViewingRequestCard';
import { PropertyLocationMap } from '@/components/properties/PropertyLocationMap';
import {
  PropertyCard,
  PROPERTY_STATUS_STYLES,
  PROPERTY_STATUS_LABELS,
  PROPERTY_TYPE_LABELS,
  LISTING_TYPE_LABELS,
} from '@/components/properties/PropertyCard';
import { getPropertyBySlug, getPropertyImages, getProperties } from '@/lib/data';
import type { Property, PropertyImage } from '@/types';
import { formatPrice, getEffectiveListingType, cn } from '@/lib/utils';

export function PropertyDetailPage() {
  const { slug } = useParams<{ slug: string }>();

  const [property, setProperty] = useState<Property | null>(null);
  const [images, setImages] = useState<PropertyImage[]>([]);
  const [related, setRelated] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [activeThumb, setActiveThumb] = useState(0);

  useSEO({
    title: property ? property.title : 'Property',
    description: property
      ? (property.description || `${property.title}${property.location ? ` in ${property.location}` : ''} — ${formatPrice(property.price)}`).slice(0, 160)
      : undefined,
    path: `/properties/${slug}`,
    image: property?.cover_image || undefined,
    jsonLd: property
      ? {
          '@context': 'https://schema.org',
          '@type': 'RealEstateListing',
          name: property.title,
          description: property.description || undefined,
          image: property.cover_image || undefined,
          url: typeof window !== 'undefined' ? window.location.href : undefined,
          offers: property.price
            ? {
                '@type': 'Offer',
                price: property.price,
                priceCurrency: 'KES',
                availability:
                  property.status === 'sold' || property.status === 'rented'
                    ? 'https://schema.org/SoldOut'
                    : property.status === 'under-offer'
                      ? 'https://schema.org/LimitedAvailability'
                      : 'https://schema.org/InStock',
              }
            : undefined,
          address: property.location
            ? { '@type': 'PostalAddress', streetAddress: property.location, addressCountry: 'KE' }
            : undefined,
          numberOfRooms: property.bedrooms ?? undefined,
          numberOfBathroomsTotal: property.bathrooms ?? undefined,
          floorSize: property.area_sqm
            ? { '@type': 'QuantitativeValue', value: property.area_sqm, unitCode: 'MTK' }
            : undefined,
        }
      : null,
  });

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    setActiveThumb(0);
    getPropertyBySlug(slug).then(async (p) => {
      if (!p) { setLoading(false); return; }
      setProperty(p);
      const [imgs, all] = await Promise.all([getPropertyImages(p.id), getProperties()]);
      setImages(imgs);
      const others = all.filter((x) => x.slug !== slug);
      const sameType = others.filter((x) => x.type === p.type);
      const sameCategory = others.filter((x) => x.type !== p.type && x.listing_type === p.listing_type);
      const rest = others.filter((x) => x.type !== p.type && x.listing_type !== p.listing_type);
      setRelated([...sameType, ...sameCategory, ...rest].slice(0, 3));
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="h-10 w-10 rounded-full border-4 border-gold-400 border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <h1 className="font-display text-2xl font-semibold text-navy-950 dark:text-white">Property not found</h1>
        <Link to="/properties" className="btn-primary">Back to Properties</Link>
      </div>
    );
  }

  const galleryImages = [
    ...(property.cover_image ? [{ url: property.cover_image, caption: property.title }] : []),
    ...images.map((img) => ({ url: img.url, caption: img.caption })),
  ];

  const listingType = getEffectiveListingType(property);
  const listingPath = `/properties/${listingType}`;
  const inquiryType =
    listingType === 'rent'
      ? 'Property Rental Inquiry'
      : listingType === 'land'
        ? 'Land & Plot Inquiry'
        : 'Property Purchase Inquiry';

  const stats = [
    listingType !== 'land' ? { icon: Bed, label: 'Bedrooms', value: property.bedrooms } : null,
    listingType !== 'land' ? { icon: Bath, label: 'Bathrooms', value: property.bathrooms } : null,
    { icon: Maximize, label: 'Area', value: property.area_sqm ? `${property.area_sqm.toLocaleString()} m²` : null },
    listingType !== 'land' ? { icon: Car, label: 'Garages', value: property.garages } : null,
    property.plot_size ? { icon: Landmark, label: 'Plot Size', value: property.plot_size } : null,
  ].filter(Boolean) as Array<{ icon: typeof Bed; label: string; value: string | number | null }>;
  const visibleStats = stats.filter((s) => s.value != null && s.value !== '');

  return (
    <>
      {/* Hero gallery */}
      <section className="relative pt-20">
        <div className="container-px mx-auto max-w-7xl pt-4 sm:pt-6">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <BackButton fallbackTo={listingPath} label={`Back`} />
            <nav className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              <Link to="/" className="hover:text-gold-500">Home</Link>
              <span>›</span>
              <Link to="/properties" className="hover:text-gold-500">Real Estate</Link>
              <span>›</span>
              <Link to={listingPath} className="hover:text-gold-500">{LISTING_TYPE_LABELS[listingType]}</Link>
              <span>›</span>
              <span className="text-navy-800 dark:text-slate-200 line-clamp-1">{property.title}</span>
            </nav>
          </div>

          {/* Main image + thumbnails */}
          <div className="grid gap-3 lg:grid-cols-[1fr_140px]">
            <button
              onClick={() => { setLightboxIndex(activeThumb); setLightboxOpen(true); }}
              className="group relative block aspect-[16/10] w-full overflow-hidden rounded-2xl bg-slate-200 dark:bg-navy-800"
            >
              <LazyImage
                src={galleryImages[activeThumb]?.url || property.cover_image || ''}
                alt={property.title}
                className="h-full w-full"
                imgClassName="group-hover:scale-105"
                loading="eager"
              />
              <div className="absolute inset-0 bg-navy-950/0 group-hover:bg-navy-950/20 transition-colors flex items-end p-5">
                <span className="rounded-full bg-white/90 dark:bg-navy-900/90 px-3 py-1.5 text-xs font-medium text-navy-800 dark:text-slate-200 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity">
                  Click to view full gallery
                </span>
              </div>
            </button>
            <div className="flex lg:flex-col gap-2 overflow-x-auto lg:overflow-y-auto lg:max-h-[460px] pb-1 lg:pb-0">
              {galleryImages.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveThumb(i)}
                  className={cn(
                    'relative shrink-0 w-28 sm:w-32 lg:w-full aspect-[16/10] overflow-hidden rounded-lg border-2 transition-colors bg-slate-200 dark:bg-navy-800',
                    i === activeThumb ? 'border-gold-400' : 'border-transparent opacity-65 hover:opacity-100'
                  )}
                >
                  <img src={img.url} alt="" className="h-full w-full object-cover" loading="lazy" decoding="async" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Details + agent sidebar */}
      <section className="section-py">
        <div className="container-px mx-auto max-w-7xl grid gap-10 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <div className="flex flex-wrap items-center gap-2.5 mb-4">
              <span className={cn('rounded-full px-3 py-1 text-xs font-semibold', PROPERTY_STATUS_STYLES[property.status])}>
                {PROPERTY_STATUS_LABELS[property.status]}
              </span>
              <Link
                to={listingPath}
                className="rounded-full bg-navy-950 dark:bg-gold-400/20 px-3 py-1 text-xs font-semibold text-white dark:text-gold-300"
              >
                {LISTING_TYPE_LABELS[listingType]}
              </Link>
              <span className="rounded-full bg-slate-100 dark:bg-navy-700/50 px-3 py-1 text-xs font-medium text-slate-600 dark:text-slate-300 flex items-center gap-1">
                {listingType === 'land' ? <Landmark size={12} /> : <Home size={12} />} {PROPERTY_TYPE_LABELS[property.type]}
              </span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-navy-950 dark:text-white">{property.title}</h1>
            {property.location && (
              <p className="mt-3 flex items-center gap-2 text-slate-600 dark:text-slate-400"><MapPin size={18} /> {property.location}</p>
            )}
            <p className="mt-4 font-display text-3xl font-bold text-gold-500">
              {formatPrice(property.price, property.rent_period)}
            </p>

            {/* Stats */}
            {visibleStats.length > 0 && (
              <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
                {visibleStats.map(({ icon: Icon, label, value }) => (
                  <div key={label} className="rounded-xl border border-slate-200 dark:border-navy-700/50 p-4 text-center">
                    <Icon size={22} className="mx-auto text-gold-500" />
                    <p className="mt-2 font-display text-lg font-bold text-navy-950 dark:text-white">{value}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Description */}
            <div className="mt-8">
              <h2 className="font-display text-xl font-semibold text-navy-950 dark:text-white mb-3">Description</h2>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{property.description}</p>
            </div>

            {/* Features */}
            {property.features.length > 0 && (
              <div className="mt-8">
                <h2 className="font-display text-xl font-semibold text-navy-950 dark:text-white mb-4">Features & Amenities</h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  {property.features.map((feature) => (
                    <div key={feature} className="flex items-start gap-3 rounded-xl border border-slate-200 dark:border-navy-700/50 p-4">
                      <CheckCircle2 size={20} className="shrink-0 text-gold-500 mt-0.5" />
                      <span className="text-sm text-slate-700 dark:text-slate-300">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Plot info */}
            {property.plot_size && (
              <div className="mt-8 rounded-xl bg-slate-50 dark:bg-navy-900/50 p-5 border border-slate-200 dark:border-navy-700/50">
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  <span className="font-semibold text-navy-950 dark:text-white">Plot Size:</span> {property.plot_size}
                </p>
              </div>
            )}

            {/* Mortgage Calculator (for Buy & Land listings) */}
            {listingType !== 'rent' && <MortgageCalculator key={property.id} price={property.price} />}
          </div>

          {/* Agent sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              {property.agent && (
                <div className="rounded-2xl bg-white dark:bg-navy-800 border border-slate-200 dark:border-navy-700/50 overflow-hidden shadow-sm">
                  <div className="bg-gradient-to-br from-navy-900 to-navy-950 p-6 text-center">
                    {property.agent.photo_url && (
                      <img
                        src={property.agent.photo_url}
                        alt={property.agent.name}
                        className="mx-auto h-20 w-20 rounded-full object-cover ring-3 ring-gold-400"
                      />
                    )}
                    <h3 className="mt-4 font-display text-lg font-semibold text-white">{property.agent.name}</h3>
                    <p className="text-sm text-gold-400">{property.agent.title}</p>
                  </div>
                  <div className="p-6">
                    {property.agent.bio && (
                      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">{property.agent.bio}</p>
                    )}
                    <div className="mt-5 space-y-3">
                      {property.agent.phone && (
                        <a href={`tel:${property.agent.phone.replace(/\s/g, '')}`} className="flex items-center gap-3 text-sm text-slate-700 dark:text-slate-300 hover:text-gold-500 transition-colors">
                          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gold-400/10 text-gold-500"><Phone size={16} /></div>
                          {property.agent.phone}
                        </a>
                      )}
                      {property.agent.email && (
                        <a href={`mailto:${property.agent.email}`} className="flex items-center gap-3 text-sm text-slate-700 dark:text-slate-300 hover:text-gold-500 transition-colors">
                          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gold-400/10 text-gold-500"><Mail size={16} /></div>
                          {property.agent.email}
                        </a>
                      )}
                      {property.agent.whatsapp && (
                        <a
                          href={`https://wa.me/${property.agent.whatsapp}?text=I'm%20interested%20in%20${encodeURIComponent(property.title)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-3 text-sm text-slate-700 dark:text-slate-300 hover:text-[#25D366] transition-colors"
                        >
                          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#25D366]/10 text-[#25D366]"><MessageCircle size={16} /></div>
                          WhatsApp Agent
                        </a>
                      )}
                    </div>
                    <Link
                      to={`/quote?type=${encodeURIComponent(inquiryType)}&subject=${encodeURIComponent(property.title)}&location=${encodeURIComponent(property.location || '')}`}
                      className="mt-6 btn-primary w-full"
                    >
                      Enquire About This Property <ArrowRight size={16} />
                    </Link>
                  </div>
                </div>
              )}

              {/* Viewing Request Form */}
              <ViewingRequestCard property={property} />

              {/* Quick facts */}
              <div className="rounded-2xl bg-slate-50 dark:bg-navy-900/50 border border-slate-200 dark:border-navy-700/50 p-6">
                <h3 className="text-sm font-semibold text-navy-950 dark:text-white mb-4 flex items-center gap-2"><Tag size={16} className="text-gold-500" /> Property Summary</h3>
                <dl className="space-y-3 text-sm">
                  <div className="flex justify-between"><dt className="text-slate-500 dark:text-slate-400">Category</dt><dd className="font-medium text-navy-950 dark:text-white">{LISTING_TYPE_LABELS[listingType]}</dd></div>
                  <div className="flex justify-between"><dt className="text-slate-500 dark:text-slate-400">Type</dt><dd className="font-medium text-navy-950 dark:text-white">{PROPERTY_TYPE_LABELS[property.type]}</dd></div>
                  <div className="flex justify-between"><dt className="text-slate-500 dark:text-slate-400">Status</dt><dd className="font-medium text-navy-950 dark:text-white">{PROPERTY_STATUS_LABELS[property.status]}</dd></div>
                  {property.area_sqm != null && property.area_sqm > 0 && (
                    <div className="flex justify-between"><dt className="text-slate-500 dark:text-slate-400">Area</dt><dd className="font-medium text-navy-950 dark:text-white">{property.area_sqm.toLocaleString()} m²</dd></div>
                  )}
                  {property.plot_size && (
                    <div className="flex justify-between"><dt className="text-slate-500 dark:text-slate-400">Plot Size</dt><dd className="font-medium text-navy-950 dark:text-white">{property.plot_size}</dd></div>
                  )}
                  <div className="flex justify-between"><dt className="text-slate-500 dark:text-slate-400">Location</dt><dd className="font-medium text-navy-950 dark:text-white text-right">{property.location || '—'}</dd></div>
                  <div className="flex justify-between"><dt className="text-slate-500 dark:text-slate-400">{listingType === 'rent' ? 'Rent' : 'Price'}</dt><dd className="font-bold text-gold-500">{formatPrice(property.price, property.rent_period)}</dd></div>
                </dl>
                {!property.agent && (
                  <Link
                    to={`/quote?type=${encodeURIComponent(inquiryType)}&subject=${encodeURIComponent(property.title)}&location=${encodeURIComponent(property.location || '')}`}
                    className="mt-5 btn-primary w-full text-sm"
                  >
                    Enquire About This Property <ArrowRight size={15} />
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Map of property location */}
      {property.location && (
        <section className="pb-16">
          <div className="container-px mx-auto max-w-7xl">
            <Reveal>
              <SectionHeading eyebrow="Location" title="Where you'll find this property" />
              {property.latitude != null && property.longitude != null ? (
                <PropertyLocationMap
                  latitude={property.latitude}
                  longitude={property.longitude}
                  title={property.title}
                  location={property.location}
                />
              ) : (
                <div className="mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-slate-200 dark:border-navy-700/50 bg-slate-50 dark:bg-navy-900/50 p-6">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gold-400/10 text-gold-500 shrink-0">
                      <MapPin size={22} />
                    </div>
                    <div>
                      <p className="font-semibold text-navy-950 dark:text-white">{property.location}</p>
                      <p className="text-sm text-slate-500 dark:text-slate-400">Exact map pin will appear once coordinates are added.</p>
                    </div>
                  </div>
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(property.location)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-outline text-sm shrink-0"
                  >
                    Search on Google Maps <ArrowRight size={15} />
                  </a>
                </div>
              )}
            </Reveal>
          </div>
        </section>
      )}

      {/* Related properties */}
      {related.length > 0 && (
        <section className="section-py bg-slate-50 dark:bg-navy-900/30">
          <div className="container-px mx-auto max-w-7xl">
            <Reveal>
              <SectionHeading eyebrow="Similar Listings" title="More properties you may like" />
            </Reveal>
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p, i) => (
                <Reveal key={p.id} delay={i * 80}>
                  <PropertyCard property={p} />
                </Reveal>
              ))}
            </div>
            <div className="mt-10">
              <Link to="/properties" className="inline-flex items-center gap-2 font-semibold text-gold-500 hover:text-gold-400">
                <ArrowLeft size={18} /> All Properties
              </Link>
            </div>
          </div>
        </section>
      )}

      {lightboxOpen && (
        <Lightbox
          images={galleryImages}
          index={lightboxIndex}
          onClose={() => setLightboxOpen(false)}
          onNavigate={setLightboxIndex}
        />
      )}
    </>
  );
}
