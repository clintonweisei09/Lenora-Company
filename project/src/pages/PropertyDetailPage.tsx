import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, Bed, Bath, Maximize, MapPin, Car, CheckCircle2,
  Phone, Mail, MessageCircle, Home, Tag, Share2,
} from 'lucide-react';
import { useSEO } from '@/hooks/useSEO';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { LazyImage } from '@/components/ui/LazyImage';
import { Lightbox } from '@/components/ui/Lightbox';
import { getPropertyBySlug, getPropertyImages, getProperties } from '@/lib/data';
import type { Property, PropertyImage, PropertyStatus, PropertyType } from '@/types';
import { formatPrice, cn } from '@/lib/utils';

const STATUS_STYLES: Record<PropertyStatus, string> = {
  'for-sale': 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400',
  'sold': 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400',
  'under-offer': 'bg-gold-100 text-gold-700 dark:bg-gold-500/15 dark:text-gold-400',
};
const STATUS_LABELS: Record<PropertyStatus, string> = {
  'for-sale': 'For Sale', 'sold': 'Sold', 'under-offer': 'Under Offer',
};
const TYPE_LABELS: Record<PropertyType, string> = {
  house: 'House', apartment: 'Apartment', villa: 'Villa', townhouse: 'Townhouse', plot: 'Plot',
};

export function PropertyDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  useSEO({ title: 'Property', path: `/properties/${slug}` });

  const [property, setProperty] = useState<Property | null>(null);
  const [images, setImages] = useState<PropertyImage[]>([]);
  const [related, setRelated] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [activeThumb, setActiveThumb] = useState(0);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    getPropertyBySlug(slug).then(async (p) => {
      if (!p) { setLoading(false); return; }
      setProperty(p);
      const [imgs, all] = await Promise.all([getPropertyImages(p.id), getProperties()]);
      setImages(imgs);
      setRelated(all.filter((x) => x.slug !== slug && x.type === p.type).slice(0, 3));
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

  const stats = [
    { icon: Bed, label: 'Bedrooms', value: property.bedrooms },
    { icon: Bath, label: 'Bathrooms', value: property.bathrooms },
    { icon: Maximize, label: 'Area', value: property.area_sqm ? `${property.area_sqm}m²` : null },
    { icon: Car, label: 'Garages', value: property.garages },
  ].filter((s) => s.value != null);

  return (
    <>
      {/* Hero gallery */}
      <section className="relative pt-20">
        <div className="container-px mx-auto max-w-7xl pt-6">
          <nav className="mb-4 flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
            <Link to="/" className="hover:text-gold-500">Home</Link>
            <span>›</span>
            <Link to="/properties" className="hover:text-gold-500">Properties</Link>
            <span>›</span>
            <span className="text-navy-800 dark:text-slate-200 line-clamp-1">{property.title}</span>
          </nav>

          {/* Main image + thumbnails */}
          <div className="grid gap-3 lg:grid-cols-[1fr_120px]">
            <button
              onClick={() => { setLightboxIndex(0); setLightboxOpen(true); }}
              className="group relative block aspect-[16/10] overflow-hidden rounded-2xl"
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
            <div className="flex lg:flex-col gap-2 overflow-x-auto lg:overflow-y-auto lg:max-h-[400px]">
              {galleryImages.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveThumb(i)}
                  className={cn(
                    'relative shrink-0 w-24 h-20 lg:w-full lg:h-24 overflow-hidden rounded-lg border-2 transition-colors',
                    i === activeThumb ? 'border-gold-400' : 'border-transparent opacity-60 hover:opacity-100'
                  )}
                >
                  <img src={img.url} alt="" className="h-full w-full object-cover" loading="lazy" />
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
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <span className={cn('rounded-full px-3 py-1 text-xs font-semibold', STATUS_STYLES[property.status])}>
                {STATUS_LABELS[property.status]}
              </span>
              <span className="rounded-full bg-slate-100 dark:bg-navy-700/50 px-3 py-1 text-xs font-medium text-slate-600 dark:text-slate-300 flex items-center gap-1">
                <Home size={12} /> {TYPE_LABELS[property.type]}
              </span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-navy-950 dark:text-white">{property.title}</h1>
            {property.location && (
              <p className="mt-3 flex items-center gap-2 text-slate-600 dark:text-slate-400"><MapPin size={18} /> {property.location}</p>
            )}
            <p className="mt-4 font-display text-3xl font-bold text-gold-500">{formatPrice(property.price)}</p>

            {/* Stats */}
            <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-4">
              {stats.map(({ icon: Icon, label, value }) => (
                <div key={label} className="rounded-xl border border-slate-200 dark:border-navy-700/50 p-4 text-center">
                  <Icon size={22} className="mx-auto text-gold-500" />
                  <p className="mt-2 font-display text-xl font-bold text-navy-950 dark:text-white">{value}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
                </div>
              ))}
            </div>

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
                    <Link to="/quote" className="mt-6 btn-primary w-full">
                      Enquire About This Property <ArrowRight size={16} />
                    </Link>
                  </div>
                </div>
              )}

              {/* Quick facts */}
              <div className="rounded-2xl bg-slate-50 dark:bg-navy-900/50 border border-slate-200 dark:border-navy-700/50 p-6">
                <h3 className="text-sm font-semibold text-navy-950 dark:text-white mb-4 flex items-center gap-2"><Tag size={16} className="text-gold-500" /> Property Summary</h3>
                <dl className="space-y-3 text-sm">
                  <div className="flex justify-between"><dt className="text-slate-500 dark:text-slate-400">Type</dt><dd className="font-medium text-navy-950 dark:text-white">{TYPE_LABELS[property.type]}</dd></div>
                  <div className="flex justify-between"><dt className="text-slate-500 dark:text-slate-400">Status</dt><dd className="font-medium text-navy-950 dark:text-white">{STATUS_LABELS[property.status]}</dd></div>
                  <div className="flex justify-between"><dt className="text-slate-500 dark:text-slate-400">Location</dt><dd className="font-medium text-navy-950 dark:text-white">{property.location || '—'}</dd></div>
                  <div className="flex justify-between"><dt className="text-slate-500 dark:text-slate-400">Price</dt><dd className="font-bold text-gold-500">{formatPrice(property.price)}</dd></div>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Live map of property location */}
      {property.location && (
        <section className="pb-16">
          <div className="container-px mx-auto max-w-7xl">
            <Reveal>
              <SectionHeading eyebrow="Location" title="Where you'll find this property" />
              <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200 dark:border-navy-700/50 shadow-sm">
                <iframe
                  title={`Map of ${property.title}`}
                  src={`https://www.openstreetmap.org/export/embed.html?bbox=36.70%2C-1.35%2C36.90%2C-1.15&layer=mapnik&marker=-1.2656%2C36.8108`}
                  width="100%"
                  height="420"
                  style={{ border: 0 }}
                  loading="lazy"
                />
              </div>
              <a
                href={`https://www.openstreetmap.org/search?query=${encodeURIComponent(property.location)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-gold-500 hover:text-gold-400 transition-colors"
              >
                <MapPin size={16} /> Open in OpenStreetMap
              </a>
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
            <div className="mt-10 grid gap-6 sm:grid-cols-3">
              {related.map((p, i) => (
                <Reveal key={p.id} delay={i * 80}>
                  <Link to={`/properties/${p.slug}`} className="group block overflow-hidden rounded-2xl bg-white dark:bg-navy-800 border border-slate-200 dark:border-navy-700/50 shadow-sm hover:shadow-lg transition-all">
                    <div className="relative aspect-[16/10] overflow-hidden">
                      <LazyImage src={p.cover_image || ''} alt={p.title} className="h-full w-full" imgClassName="group-hover:scale-110" />
                      <span className={cn('absolute top-3 left-3 rounded-full px-2.5 py-1 text-xs font-semibold', STATUS_STYLES[p.status])}>{STATUS_LABELS[p.status]}</span>
                    </div>
                    <div className="p-5">
                      <h3 className="font-display text-base font-semibold text-navy-950 dark:text-white group-hover:text-gold-500 line-clamp-1">{p.title}</h3>
                      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{p.location}</p>
                      <p className="mt-2 font-display text-lg font-bold text-gold-500">{formatPrice(p.price)}</p>
                    </div>
                  </Link>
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
