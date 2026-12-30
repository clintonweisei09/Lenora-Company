import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, Quote, Star, CheckCircle2,
  Grid3x3, Home as HomeIcon, Car, Shield, HardHat, Building2,
} from 'lucide-react';
import { useSEO } from '@/hooks/useSEO';
import { Reveal } from '@/components/ui/Reveal';
import { Counter } from '@/components/ui/Counter';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { HeroSlider } from '@/components/ui/HeroSlider';
import { DynamicIcon } from '@/components/icons/DynamicIcon';
import { FeaturedPropertiesSection } from '@/components/properties/FeaturedPropertiesSection';
import { getProperties, getTestimonials, getFaqEntries, getHomeSections } from '@/lib/data';
import { DEFAULT_HOME_SECTIONS } from '@/lib/defaultContent';
import { useSiteSettings } from '@/hooks/useSiteSettings';
import type { Property, Testimonial, FaqEntry, HomeSection } from '@/types';
import { FAQ } from '@/components/sections/FAQ';
import { cn } from '@/lib/utils';

export function HomePage() {
  const { settings } = useSiteSettings();

  const [sections, setSections] = useState<HomeSection[]>(DEFAULT_HOME_SECTIONS);
  const [properties, setProperties] = useState<Property[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [faqs, setFaqs] = useState<FaqEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useSEO({
    title: 'Lenora Company | Building & Road Contractor',
    path: '/',
    jsonLd: faqs.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: faqs.map((f) => ({
            '@type': 'Question',
            name: f.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: f.answer,
            },
          })),
        }
      : null,
  });

  useEffect(() => {
    Promise.allSettled([getHomeSections(), getProperties(), getTestimonials(), getFaqEntries()])
      .then(([secRes, propsRes, tRes, fRes]) => {
        if (secRes.status === 'fulfilled' && secRes.value.length > 0) setSections(secRes.value);
        if (propsRes.status === 'fulfilled') setProperties(propsRes.value);
        if (tRes.status === 'fulfilled') setTestimonials(tRes.value);
        if (fRes.status === 'fulfilled') setFaqs(fRes.value);
      })
      .finally(() => setLoading(false));
  }, []);

  const serviceSections = sections.filter(
    (s) => s.section_key !== 'real-estate' && s.id !== 'real-estate'
  );

  return (
    <>
      {/* Hero slider — construction first, real estate secondary */}
      <HeroSlider />

      {/* Quick links bar */}
      <section className="relative -mt-16 z-20">
        <div className="container-px mx-auto max-w-5xl">
          <Reveal>
            <div className="rounded-2xl bg-white dark:bg-navy-800 shadow-xl border border-slate-200 dark:border-navy-700/50 p-5 lg:p-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Link to="/projects" className="flex items-center gap-3 rounded-xl border border-slate-200 dark:border-navy-700/50 p-4 hover:border-gold-400/50 transition-colors">
                  <Building2 size={22} className="text-gold-500" />
                  <div><p className="text-sm font-semibold text-navy-950 dark:text-white">Our Projects</p><p className="text-xs text-slate-400">Construction work</p></div>
                </Link>
                <Link to="/services" className="flex items-center gap-3 rounded-xl border border-slate-200 dark:border-navy-700/50 p-4 hover:border-gold-400/50 transition-colors">
                  <HardHat size={22} className="text-gold-500" />
                  <div><p className="text-sm font-semibold text-navy-950 dark:text-white">Our Services</p><p className="text-xs text-slate-400">What we do</p></div>
                </Link>
                <Link to="/gallery" className="flex items-center gap-3 rounded-xl border border-slate-200 dark:border-navy-700/50 p-4 hover:border-gold-400/50 transition-colors">
                  <Grid3x3 size={22} className="text-gold-500" />
                  <div><p className="text-sm font-semibold text-navy-950 dark:text-white">Cabro & Walkways</p><p className="text-xs text-slate-400">See the detail</p></div>
                </Link>
                <Link to="/properties" className="flex items-center gap-3 rounded-xl border border-slate-200 dark:border-navy-700/50 p-4 hover:border-gold-400/50 transition-colors">
                  <HomeIcon size={22} className="text-gold-500" />
                  <div><p className="text-sm font-semibold text-navy-950 dark:text-white">Homes for Sale</p><p className="text-xs text-slate-400">Browse properties</p></div>
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Stats */}
      <section className="py-10 lg:py-12">
        <div className="container-px mx-auto max-w-7xl">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-slate-200 dark:bg-navy-800 rounded-2xl overflow-hidden">
            {settings.stats.map((stat, i) => (
              <Reveal key={stat.label} delay={i * 80} className="bg-white dark:bg-navy-900 px-6 py-8 text-center">
                <div className="font-display text-4xl sm:text-5xl font-bold text-gold-500">
                  <Counter end={stat.value} suffix={stat.suffix} />
                </div>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{stat.label}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Service sections in requested order, backed by Firestore with static fallback */}
      {serviceSections.map((section, idx) => (
        <ServiceSection key={section.section_key || section.id} section={section} index={idx} />
      ))}

      {/* Real Estate Featured Properties Section */}
      <FeaturedPropertiesSection properties={properties} loading={loading} />

      {/* Why choose us */}
      <section className="py-10 lg:py-14 bg-slate-50 dark:bg-navy-900/30 relative overflow-hidden">
        <div className="container-px mx-auto max-w-7xl relative">
          <Reveal>
            <SectionHeading
              center
              eyebrow="Why Choose Lenora"
              title="Built right, from the ground up"
              subtitle="Whether we're building your road, paving your compound, or handing you the keys to a new home — you get the same quality, the same team, and the same standards."
            />
          </Reveal>
          <div className="mt-9 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: CheckCircle2, title: 'Quality Construction', description: 'Built to international engineering standards with rigorous QA/QC at every stage.' },
              { icon: Grid3x3, title: 'Complete Compound', description: 'Cabro driveways, walkways, landscaped gardens, and perimeter walls included.' },
              { icon: Shield, title: 'Secure Living', description: 'Gated communities with 24/7 security, CCTV, and controlled access.' },
              { icon: Car, title: 'Ample Parking', description: 'Covered garages and paved visitor parking on every property.' },
            ].map((item, i) => (
              <Reveal key={item.title} delay={i * 80}>
                <div className="h-full rounded-2xl bg-white dark:bg-navy-800 border border-slate-200 dark:border-navy-700/50 p-7 hover:shadow-lg transition-all">
                  <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-gold-400/10 text-gold-500">
                    <item.icon size={26} />
                  </div>
                  <h3 className="mt-5 font-display text-lg font-semibold text-navy-950 dark:text-white">{item.title}</h3>
                  <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{item.description}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      {!loading && testimonials.length > 0 && (
        <section className="py-10 lg:py-14">
          <div className="container-px mx-auto max-w-7xl">
            <Reveal>
              <SectionHeading
                center
                eyebrow="Client Stories"
                title="What our clients say"
                subtitle="From homeowners to project owners — hear from the people we've built for."
              />
            </Reveal>
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {testimonials.slice(0, 3).map((t, i) => (
                <Reveal key={t.id} delay={i * 80}>
                  <div className="relative h-full rounded-2xl bg-white dark:bg-navy-800 p-7 border border-slate-200 dark:border-navy-700/50 shadow-sm">
                    <Quote size={36} className="text-gold-400/40" />
                    <p className="mt-4 text-sm leading-relaxed text-slate-700 dark:text-slate-300 line-clamp-5">"{t.testimonial}"</p>
                    <div className="mt-5 flex items-center gap-3">
                      {t.photo_url && <img src={t.photo_url} alt={t.client_name} className="h-11 w-11 rounded-full object-cover" />}
                      <div>
                        <p className="font-semibold text-navy-950 dark:text-white text-sm">{t.client_name}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{t.company}</p>
                      </div>
                      <div className="ml-auto flex gap-0.5">
                        {Array.from({ length: t.rating }).map((_, j) => (
                          <Star key={j} size={14} className="fill-gold-400 text-gold-400" />
                        ))}
                      </div>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FAQ */}
      {faqs.length > 0 && <FAQ entries={faqs} className="!py-10 lg:!py-14" />}

      {/* CTA */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          {settings.home_cta_image && (
            <img src={settings.home_cta_image} alt="" className="h-full w-full object-cover" />
          )}
          <div className="absolute inset-0 bg-navy-950/85" />
        </div>
        <div className="container-px mx-auto max-w-4xl relative z-10 py-14 lg:py-20 text-center">
          <Reveal>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-white text-balance">
              {settings.home_cta_title}
            </h2>
            <p className="mt-5 text-lg text-white/80 max-w-2xl mx-auto">
              {settings.home_cta_subtitle}
            </p>
            <div className="mt-9 flex flex-col sm:flex-row gap-4 justify-center">
              <Link to={settings.home_cta_primary_link || '/quote'} className="btn-primary">
                {settings.home_cta_primary_label || 'Get a Quote'} <ArrowRight size={18} />
              </Link>
              <Link to={settings.home_cta_secondary_link || '/properties'} className="btn-secondary">
                {settings.home_cta_secondary_label || 'Browse Properties'}
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}

function ServiceSection({ section, index }: { section: HomeSection; index: number }) {
  const isEven = index % 2 === 0;

  return (
    <section
      id={section.section_key || section.id}
      className={cn('py-10 lg:py-14', isEven ? '' : 'bg-slate-50 dark:bg-navy-900/30')}
    >
      <div className="container-px mx-auto max-w-7xl">
        <Reveal>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <div className="flex items-center gap-3.5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gold-400/10 text-gold-500">
                  <DynamicIcon name={section.icon || 'Building2'} size={22} />
                </span>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold text-navy-950 dark:text-white text-balance">
                  {section.title}
                </h2>
              </div>
              <p className="mt-4 text-lg text-slate-600 dark:text-slate-400 leading-relaxed">
                {section.subtitle}
              </p>
            </div>
            <Link to={section.link || '/projects'} className="btn-outline shrink-0">
              {section.link_label || 'Explore'} <ArrowRight size={18} />
            </Link>
          </div>
        </Reveal>

        {/* Uniform image gallery */}
        <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {section.images.map((img, i) => (
            <Reveal key={i} delay={(i % 4) * 50}>
              <div className="group relative aspect-[16/10] w-full overflow-hidden rounded-2xl shadow-sm bg-slate-200 dark:bg-navy-800">
                <img
                  src={img.url}
                  alt={img.title}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-950/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <p className="absolute bottom-2.5 left-3 right-3 text-xs sm:text-sm font-medium text-white opacity-0 group-hover:opacity-100 transition-opacity line-clamp-1">
                  {img.title}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
