import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, ArrowLeft, CheckCircle2, Sparkles } from 'lucide-react';
import { useSEO } from '@/hooks/useSEO';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { DynamicIcon } from '@/components/icons/DynamicIcon';
import { LazyImage } from '@/components/ui/LazyImage';
import { Lightbox } from '@/components/ui/Lightbox';
import { BackButton } from '@/components/ui/BackButton';
import { getServiceBySlug, getServices } from '@/lib/data';
import type { Service } from '@/types';

export function ServiceDetailPage() {
  const { slug } = useParams<{ slug: string }>();

  const [service, setService] = useState<Service | null>(null);
  const [related, setRelated] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  useSEO({
    title: service ? service.title : 'Service',
    description: service
      ? (service.short_description || service.description || `${service.title} by Lenora.`).slice(0, 160)
      : undefined,
    path: `/services/${slug}`,
    image: service?.image_url || undefined,
    jsonLd: service
      ? {
          '@context': 'https://schema.org',
          '@type': 'Service',
          name: service.title,
          description: service.short_description || service.description || undefined,
          image: service.image_url || undefined,
          provider: { '@type': 'GeneralContractor', name: 'Lenora' },
          areaServed: { '@type': 'Country', name: 'Kenya' },
        }
      : null,
  });

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    Promise.all([getServiceBySlug(slug), getServices()])
      .then(([s, all]) => {
        setService(s);
        setRelated(all.filter((x) => x.slug !== slug).slice(0, 3));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="h-10 w-10 rounded-full border-4 border-gold-400 border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!service) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <h1 className="font-display text-2xl font-semibold text-navy-950 dark:text-white">Service not found</h1>
        <Link to="/services" className="btn-primary">Back to Services</Link>
      </div>
    );
  }

  const galleryImages = [
    ...(service.gallery_urls || []),
    service.image_url,
  ].filter(Boolean).map((url) => ({ url, caption: service.title }));

  return (
    <>
      {/* Hero */}
      <section className="relative flex min-h-[46svh] sm:min-h-[56vh] items-end overflow-hidden">
        <div className="absolute inset-0">
          <img src={service.image_url} alt={service.title} className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/80 to-navy-950/40" />
        </div>
        <div className="container-px mx-auto max-w-7xl w-full relative z-10 pb-10 pt-24 sm:pb-14 sm:pt-32">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <BackButton variant="light" fallbackTo="/services" />
            <nav className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-white/65">
              <Link to="/" className="hover:text-gold-400">Home</Link>
              <span>›</span>
              <Link to="/services" className="hover:text-gold-400">Services</Link>
              <span>›</span>
              <span className="text-white/95 line-clamp-1">{service.title}</span>
            </nav>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/90 dark:bg-navy-900/90 text-gold-500 backdrop-blur-sm">
              <DynamicIcon name={service.icon} size={28} />
            </div>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-white">{service.title}</h1>
          </div>
          <p className="mt-5 max-w-2xl text-lg text-white/80 leading-relaxed">{service.short_description}</p>
        </div>
      </section>

      {/* Description + Features + Benefits */}
      <section className="section-py">
        <div className="container-px mx-auto max-w-7xl grid gap-12 lg:grid-cols-3">
          <Reveal className="lg:col-span-2">
            <SectionHeading eyebrow="Overview" title={`About our ${service.title.toLowerCase()} service`} />
            <div className="mt-6 space-y-4 text-slate-600 dark:text-slate-300 leading-relaxed">
              <p>{service.description}</p>
            </div>

            <div className="mt-10">
              <h3 className="font-display text-xl font-semibold text-navy-950 dark:text-white flex items-center gap-2">
                <Sparkles size={20} className="text-gold-500" /> Key Features
              </h3>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {service.features.map((feature) => (
                  <div key={feature} className="flex items-start gap-3 rounded-xl border border-slate-200 dark:border-navy-700/50 p-4">
                    <CheckCircle2 size={20} className="shrink-0 text-gold-500 mt-0.5" />
                    <span className="text-sm text-slate-700 dark:text-slate-300">{feature}</span>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          <Reveal delay={150}>
            <div className="sticky top-24 rounded-2xl bg-slate-50 dark:bg-navy-900/50 border border-slate-200 dark:border-navy-700/50 p-7">
              <h3 className="font-display text-lg font-semibold text-navy-950 dark:text-white">Benefits</h3>
              <ul className="mt-5 space-y-4">
                {service.benefits.map((benefit) => (
                  <li key={benefit} className="flex items-start gap-3">
                    <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gold-400 text-navy-950">
                      <CheckCircle2 size={14} />
                    </div>
                    <span className="text-sm text-slate-700 dark:text-slate-300">{benefit}</span>
                  </li>
                ))}
              </ul>
              <Link
                to={`/quote?type=${encodeURIComponent(service.title)}&subject=${encodeURIComponent(service.title)}`}
                className="mt-7 btn-primary w-full"
              >
                Request a Quote <ArrowRight size={16} />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Gallery */}
      {galleryImages.length > 0 && (
        <section className="section-py bg-slate-50 dark:bg-navy-900/30">
          <div className="container-px mx-auto max-w-7xl">
            <Reveal>
              <SectionHeading eyebrow="Gallery" title={`${service.title} in action`} />
            </Reveal>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {galleryImages.map((img, i) => (
                <Reveal key={i} delay={i * 80}>
                  <button
                    onClick={() => { setLightboxIndex(i); setLightboxOpen(true); }}
                    className="group relative block w-full aspect-[16/10] overflow-hidden rounded-2xl"
                  >
                    <LazyImage
                      src={img.url}
                      alt={img.caption || service.title}
                      className="h-full w-full"
                      imgClassName="group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-navy-950/0 group-hover:bg-navy-950/20 transition-colors" />
                  </button>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Related services */}
      {related.length > 0 && (
        <section className="section-py">
          <div className="container-px mx-auto max-w-7xl">
            <Reveal>
              <SectionHeading eyebrow="Related" title="Other services you might need" />
            </Reveal>
            <div className="mt-10 grid gap-6 sm:grid-cols-3">
              {related.map((s, i) => (
                <Reveal key={s.id} delay={i * 80}>
                  <Link
                    to={`/services/${s.slug}`}
                    className="group flex flex-col overflow-hidden rounded-2xl bg-white dark:bg-navy-800 border border-slate-200 dark:border-navy-700/50 shadow-sm hover:shadow-lg transition-all"
                  >
                    <div className="relative aspect-[16/10] overflow-hidden">
                      <LazyImage src={s.image_url} alt={s.title} className="h-full w-full" imgClassName="group-hover:scale-110" />
                      <div className="absolute top-3 left-3 flex h-9 w-9 items-center justify-center rounded-lg bg-white/90 dark:bg-navy-900/90 text-gold-500">
                        <DynamicIcon name={s.icon} size={18} />
                      </div>
                    </div>
                    <div className="p-5">
                      <h3 className="font-display text-base font-semibold text-navy-950 dark:text-white group-hover:text-gold-500 transition-colors">{s.title}</h3>
                      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 line-clamp-2">{s.short_description}</p>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
            <div className="mt-10">
              <Link to="/services" className="inline-flex items-center gap-2 font-semibold text-gold-500 hover:text-gold-400">
                <ArrowLeft size={18} /> All Services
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
