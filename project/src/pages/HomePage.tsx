import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, Quote, Star, CheckCircle2, Bed, Bath, Maximize, MapPin,
  Grid3x3, Home as HomeIcon, Car, Shield, HardHat, Route, Hammer, Wrench,
  Building2, Droplets,
} from 'lucide-react';
import { useSEO } from '@/hooks/useSEO';
import { Reveal } from '@/components/ui/Reveal';
import { Counter } from '@/components/ui/Counter';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { LazyImage } from '@/components/ui/LazyImage';
import { HeroSlider } from '@/components/ui/HeroSlider';
import { STATS } from '@/lib/constants';
import { getProperties, getTestimonials, getFaqEntries } from '@/lib/data';
import type { Property, Testimonial, FaqEntry } from '@/types';
import { FAQ } from '@/components/sections/FAQ';
import { formatPrice, cn } from '@/lib/utils';

const STATUS_STYLES: Record<string, string> = {
  'for-sale': 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400',
  'sold': 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400',
  'under-offer': 'bg-gold-100 text-gold-700 dark:bg-gold-500/15 dark:text-gold-400',
};
const STATUS_LABELS: Record<string, string> = {
  'for-sale': 'For Sale',
  'sold': 'Sold',
  'under-offer': 'Under Offer',
};

interface GalleryImage { url: string; title: string; }

interface SectionData {
  id: string;
  icon: typeof Building2;
  eyebrow: string;
  title: string;
  subtitle: string;
  images: GalleryImage[];
  link: string;
  linkLabel: string;
}

const SECTIONS: SectionData[] = [
  {
    id: 'building-construction',
    icon: Building2,
    eyebrow: 'Section 01',
    title: 'Building Construction',
    subtitle: 'Residential and commercial buildings — from foundations to finishing, built to international engineering standards with rigorous quality control at every stage.',
    link: '/projects',
    linkLabel: 'See Building Projects',
    images: [
      { url: 'https://images.pexels.com/photos/17410739/pexels-photo-17410739.jpeg?auto=compress&cs=tinysrgb&w=800', title: 'Laying house foundations' },
      { url: 'https://images.pexels.com/photos/38210393/pexels-photo-38210393.jpeg?auto=compress&cs=tinysrgb&w=800', title: 'Houses under construction' },
      { url: 'https://images.pexels.com/photos/5335018/pexels-photo-5335018.jpeg?auto=compress&cs=tinysrgb&w=800', title: 'Brick walls going up' },
      { url: 'https://images.pexels.com/photos/37499254/pexels-photo-37499254.jpeg?auto=compress&cs=tinysrgb&w=800', title: 'Roof frame construction' },
      { url: 'https://images.pexels.com/photos/15109999/pexels-photo-15109999.jpeg?auto=compress&cs=tinysrgb&w=800', title: 'Steel foundation reinforcement' },
      { url: 'https://images.pexels.com/photos/13795569/pexels-photo-13795569.jpeg?auto=compress&cs=tinysrgb&w=800', title: 'Workers on scaffolding' },
      { url: 'https://images.pexels.com/photos/6082416/pexels-photo-6082416.jpeg?auto=compress&cs=tinysrgb&w=800', title: 'Concrete mixing on site' },
      { url: 'https://images.pexels.com/photos/15406034/pexels-photo-15406034.jpeg?auto=compress&cs=tinysrgb&w=800', title: 'Concrete structure build' },
      { url: 'https://images.pexels.com/photos/37733178/pexels-photo-37733178.jpeg?auto=compress&cs=tinysrgb&w=800', title: 'Steel reinforcement prep' },
    ],
  },
  {
    id: 'road-construction',
    icon: Route,
    eyebrow: 'Section 02',
    title: 'Road Construction',
    subtitle: 'Asphalt paving, compaction, and surfacing for highways, access roads, and estate roads — built to withstand heavy traffic and the elements for decades.',
    link: '/services',
    linkLabel: 'Explore Road Services',
    images: [
      { url: 'https://images.pexels.com/photos/4390530/pexels-photo-4390530.jpeg?auto=compress&cs=tinysrgb&w=800', title: 'Asphalt road compaction' },
      { url: 'https://images.pexels.com/photos/17540913/pexels-photo-17540913.jpeg?auto=compress&cs=tinysrgb&w=800', title: 'Paving machine on forest road' },
      { url: 'https://images.pexels.com/photos/15530821/pexels-photo-15530821.jpeg?auto=compress&cs=tinysrgb&w=800', title: 'Asphalt truck unloading' },
      { url: 'https://images.pexels.com/photos/11685816/pexels-photo-11685816.jpeg?auto=compress&cs=tinysrgb&w=800', title: 'Roller asphalt paving' },
      { url: 'https://images.pexels.com/photos/1145465/pexels-photo-1145465.jpeg?auto=compress&cs=tinysrgb&w=800', title: 'Road rollers on site' },
      { url: 'https://images.pexels.com/photos/12274274/pexels-photo-12274274.jpeg?auto=compress&cs=tinysrgb&w=800', title: 'Construction machinery on site' },
      { url: 'https://images.pexels.com/photos/17605960/pexels-photo-17605960.jpeg?auto=compress&cs=tinysrgb&w=800', title: 'Rural road construction' },
      { url: 'https://images.pexels.com/photos/12230518/pexels-photo-12230518.jpeg?auto=compress&cs=tinysrgb&w=800', title: 'CAT road roller' },
      { url: 'https://images.pexels.com/photos/29181420/pexels-photo-29181420.jpeg?auto=compress&cs=tinysrgb&w=800', title: 'Paving on scenic highway' },
    ],
  },
  {
    id: 'cabro-paving',
    icon: Grid3x3,
    eyebrow: 'Section 03',
    title: 'Cabro Paving',
    subtitle: 'Precision-laid cabro driveways, walkways, and compounds. Our paving crews set each block with care — creating durable, attractive surfaces that elevate every property.',
    link: '/gallery',
    linkLabel: 'View Cabro Gallery',
    images: [
      { url: 'https://images.pexels.com/photos/4509089/pexels-photo-4509089.jpeg?auto=compress&cs=tinysrgb&w=800', title: 'Worker laying paving stones' },
      { url: 'https://images.pexels.com/photos/16239805/pexels-photo-16239805.jpeg?auto=compress&cs=tinysrgb&w=800', title: 'Laying cabro in the rain' },
      { url: 'https://images.pexels.com/photos/9690090/pexels-photo-9690090.jpeg?auto=compress&cs=tinysrgb&w=800', title: 'Workers tiling outdoor patio' },
      { url: 'https://images.pexels.com/photos/4509092/pexels-photo-4509092.jpeg?auto=compress&cs=tinysrgb&w=800', title: 'Placing bricks on sandy ground' },
      { url: 'https://images.pexels.com/photos/207204/pexels-photo-207204.jpeg?auto=compress&cs=tinysrgb&w=800', title: 'Finished cobblestone pavement' },
      { url: 'https://images.pexels.com/photos/9891098/pexels-photo-9891098.jpeg?auto=compress&cs=tinysrgb&w=800', title: 'Stone pavement detail' },
      { url: 'https://images.pexels.com/photos/16644281/pexels-photo-16644281.jpeg?auto=compress&cs=tinysrgb&w=800', title: 'Stone cubes for paving' },
      { url: 'https://images.pexels.com/photos/7251083/pexels-photo-7251083.jpeg?auto=compress&cs=tinysrgb&w=800', title: 'Cobblestone texture' },
      { url: 'https://images.pexels.com/photos/36713682/pexels-photo-36713682.jpeg?auto=compress&cs=tinysrgb&w=800', title: 'Finished hedged walkway' },
      { url: 'https://images.pexels.com/photos/36713694/pexels-photo-36713694.jpeg?auto=compress&cs=tinysrgb&w=800', title: 'Stone pathway with hedges' },
    ],
  },
  {
    id: 'civil-engineering',
    icon: HardHat,
    eyebrow: 'Section 04',
    title: 'Civil Engineering',
    subtitle: 'Earthworks, excavation, retaining walls, and structural engineering for residential and commercial projects — the ground-up work that makes everything else possible.',
    link: '/services',
    linkLabel: 'Explore Engineering Services',
    images: [
      { url: 'https://images.pexels.com/photos/21033111/pexels-photo-21033111.jpeg?auto=compress&cs=tinysrgb&w=800', title: 'Excavator digging foundation pit' },
      { url: 'https://images.pexels.com/photos/27986721/pexels-photo-27986721.jpeg?auto=compress&cs=tinysrgb&w=800', title: 'Excavator on gravel mound' },
      { url: 'https://images.pexels.com/photos/14546539/pexels-photo-14546539.jpeg?auto=compress&cs=tinysrgb&w=800', title: 'Large excavator on site' },
      { url: 'https://images.pexels.com/photos/27582060/pexels-photo-27582060.jpeg?auto=compress&cs=tinysrgb&w=800', title: 'Excavator in greenery' },
      { url: 'https://images.pexels.com/photos/36657010/pexels-photo-36657010.jpeg?auto=compress&cs=tinysrgb&w=800', title: 'Volvo excavator at work' },
      { url: 'https://images.pexels.com/photos/29565466/pexels-photo-29565466.jpeg?auto=compress&cs=tinysrgb&w=800', title: 'Excavator on demolition site' },
      { url: 'https://images.pexels.com/photos/20296265/pexels-photo-20296265.jpeg?auto=compress&cs=tinysrgb&w=800', title: 'Excavator with workers' },
      { url: 'https://images.pexels.com/photos/30354001/pexels-photo-30354001.jpeg?auto=compress&cs=tinysrgb&w=800', title: 'Excavator industrial scene' },
    ],
  },
  {
    id: 'drainage-infrastructure',
    icon: Droplets,
    eyebrow: 'Section 05',
    title: 'Drainage & Infrastructure',
    subtitle: 'Storm water management, sewer lines, kerbs, and utility installation for estates and communities — the essential infrastructure that keeps everything flowing.',
    link: '/services',
    linkLabel: 'Explore Infrastructure Services',
    images: [
      { url: 'https://images.pexels.com/photos/37627673/pexels-photo-37627673.jpeg?auto=compress&cs=tinysrgb&w=800', title: 'Drainage pipe in trench' },
      { url: 'https://images.pexels.com/photos/37627672/pexels-photo-37627672.jpeg?auto=compress&cs=tinysrgb&w=800', title: 'Construction site with trenches' },
      { url: 'https://images.pexels.com/photos/17375718/pexels-photo-17375718.jpeg?auto=compress&cs=tinysrgb&w=800', title: 'Stacked concrete pipes' },
      { url: 'https://images.pexels.com/photos/35678263/pexels-photo-35678263.jpeg?auto=compress&cs=tinysrgb&w=800', title: 'Concrete pipe facility' },
      { url: 'https://images.pexels.com/photos/37299043/pexels-photo-37299043.jpeg?auto=compress&cs=tinysrgb&w=800', title: 'Pipes and bricks on site' },
      { url: 'https://images.pexels.com/photos/36532638/pexels-photo-36532638.jpeg?auto=compress&cs=tinysrgb&w=800', title: 'Industrial pipes outdoors' },
      { url: 'https://images.pexels.com/photos/18110814/pexels-photo-18110814.jpeg?auto=compress&cs=tinysrgb&w=800', title: 'Industrial water pipes' },
      { url: 'https://images.pexels.com/photos/14655917/pexels-photo-14655917.jpeg?auto=compress&cs=tinysrgb&w=800', title: 'Sewer infrastructure' },
    ],
  },
  {
    id: 'real-estate',
    icon: HomeIcon,
    eyebrow: 'Section 06',
    title: 'Real Estate & Property Sales',
    subtitle: 'We also build and sell premium homes — villas, townhouses, and apartments — each complete with cabro-paved compounds, landscaped gardens, and quality finishes. Ready to move in.',
    link: '/properties',
    linkLabel: 'Browse Properties',
    images: [
      { url: 'https://images.pexels.com/photos/8134821/pexels-photo-8134821.jpeg?auto=compress&cs=tinysrgb&w=800', title: 'House with paved driveway' },
      { url: 'https://images.pexels.com/photos/7031600/pexels-photo-7031600.jpeg?auto=compress&cs=tinysrgb&w=800', title: 'Contemporary house with paths' },
      { url: 'https://images.pexels.com/photos/7031594/pexels-photo-7031594.jpeg?auto=compress&cs=tinysrgb&w=800', title: 'Luxury villa facade' },
      { url: 'https://images.pexels.com/photos/7031406/pexels-photo-7031406.jpeg?auto=compress&cs=tinysrgb&w=800', title: 'Modern cottage exterior' },
      { url: 'https://images.pexels.com/photos/7031598/pexels-photo-7031598.jpeg?auto=compress&cs=tinysrgb&w=800', title: 'House with cobblestone paths' },
      { url: 'https://images.pexels.com/photos/7031602/pexels-photo-7031602.jpeg?auto=compress&cs=tinysrgb&w=800', title: 'Villas with green lawn' },
      { url: 'https://images.pexels.com/photos/8134745/pexels-photo-8134745.jpeg?auto=compress&cs=tinysrgb&w=800', title: 'Modern house with pool' },
      { url: 'https://images.pexels.com/photos/8082328/pexels-photo-8082328.jpeg?auto=compress&cs=tinysrgb&w=800', title: 'Luxury villa with large windows' },
      { url: 'https://images.pexels.com/photos/37692742/pexels-photo-37692742.jpeg?auto=compress&cs=tinysrgb&w=800', title: 'Mediterranean-style villa' },
    ],
  },
];

export function HomePage() {
  useSEO({ title: 'Lenora | Construction, Civil Engineering, Cabro Paving & Real Estate', path: '/' });

  const [properties, setProperties] = useState<Property[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [faqs, setFaqs] = useState<FaqEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getProperties(), getTestimonials(), getFaqEntries()])
      .then(([props, t, f]) => {
        setProperties(props);
        setTestimonials(t);
        setFaqs(f);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const featuredProperties = properties.filter((p) => p.featured).slice(0, 3);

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
      <section className="section-py">
        <div className="container-px mx-auto max-w-7xl">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-slate-200 dark:bg-navy-800 rounded-2xl overflow-hidden">
            {STATS.map((stat, i) => (
              <Reveal key={stat.label} delay={i * 80} className="bg-white dark:bg-navy-900 px-6 py-10 text-center">
                <div className="font-display text-4xl sm:text-5xl font-bold text-gold-500">
                  <Counter end={stat.value} suffix={stat.suffix} />
                </div>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{stat.label}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Six service sections in requested order, each with 8+ images */}
      {SECTIONS.map((section, idx) => (
        <ServiceSection key={section.id} section={section} index={idx} />
      ))}

      {/* Featured properties */}
      {!loading && featuredProperties.length > 0 && (
        <section className="section-py bg-slate-50 dark:bg-navy-900/30">
          <div className="container-px mx-auto max-w-7xl">
            <Reveal>
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
                <SectionHeading
                  eyebrow="Featured Listings"
                  title="Homes available right now"
                  subtitle="Premium villas, townhouses, and apartments — each with cabro-paved compounds, landscaped gardens, and quality finishes."
                />
                <Link to="/properties" className="btn-outline shrink-0">
                  View All <ArrowRight size={18} />
                </Link>
              </div>
            </Reveal>
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featuredProperties.map((prop, i) => (
                <Reveal key={prop.id} delay={(i % 3) * 80}>
                  <PropertyCard property={prop} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Why choose us */}
      <section className="section-py bg-slate-50 dark:bg-navy-900/30 relative overflow-hidden">
        <div className="container-px mx-auto max-w-7xl relative">
          <Reveal>
            <SectionHeading
              center
              eyebrow="Why Choose Lenora"
              title="Built right, from the ground up"
              subtitle="Whether we're building your road, paving your compound, or handing you the keys to a new home — you get the same quality, the same team, and the same standards."
            />
          </Reveal>
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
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
        <section className="section-py">
          <div className="container-px mx-auto max-w-7xl">
            <Reveal>
              <SectionHeading
                center
                eyebrow="Client Stories"
                title="What our clients say"
                subtitle="From homeowners to project owners — hear from the people we've built for."
              />
            </Reveal>
            <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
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
      {faqs.length > 0 && <FAQ entries={faqs} />}

      {/* CTA */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <img src="https://images.pexels.com/photos/38210393/pexels-photo-38210393.jpeg?auto=compress&cs=tinysrgb&w=1920" alt="" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-navy-950/85" />
        </div>
        <div className="container-px mx-auto max-w-4xl relative z-10 py-24 lg:py-32 text-center">
          <Reveal>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-white text-balance">
              Have a construction project in mind?
            </h2>
            <p className="mt-5 text-lg text-white/80 max-w-2xl mx-auto">
              From roads and cabro paving to full building construction — our team is ready to deliver. And if you're looking for a ready-made home, browse our available properties.
            </p>
            <div className="mt-9 flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/quote" className="btn-primary">
                Get a Quote <ArrowRight size={18} />
              </Link>
              <Link to="/properties" className="btn-secondary">
                Browse Properties
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}

function ServiceSection({ section, index }: { section: SectionData; index: number }) {
  const isEven = index % 2 === 0;

  return (
    <section
      id={section.id}
      className={cn('section-py', isEven ? '' : 'bg-slate-50 dark:bg-navy-900/30')}
    >
      <div className="container-px mx-auto max-w-7xl">
        <Reveal>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-gold-400/10 text-gold-500">
                  <section.icon size={24} />
                </span>
                <span className="text-sm font-semibold tracking-wider uppercase text-gold-500">{section.eyebrow}</span>
              </div>
              <h2 className="mt-4 font-display text-3xl sm:text-4xl font-semibold text-navy-950 dark:text-white text-balance">
                {section.title}
              </h2>
              <p className="mt-4 text-lg text-slate-600 dark:text-slate-400 leading-relaxed">
                {section.subtitle}
              </p>
            </div>
            <Link to={section.link} className="btn-outline shrink-0">
              {section.linkLabel} <ArrowRight size={18} />
            </Link>
          </div>
        </Reveal>

        {/* Image gallery — at least 8 images per section */}
        <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {section.images.map((img, i) => (
            <Reveal key={i} delay={(i % 4) * 60}>
              <div
                className={cn(
                  'group relative overflow-hidden rounded-2xl shadow-sm',
                  // Make first image larger as a feature
                  i === 0 ? 'col-span-2 row-span-2 aspect-square sm:aspect-auto' : 'aspect-square',
                )}
              >
                <img
                  src={img.url}
                  alt={img.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-950/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <p className="absolute bottom-3 left-3 text-xs sm:text-sm font-medium text-white opacity-0 group-hover:opacity-100 transition-opacity">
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

function PropertyCard({ property }: { property: Property }) {
  return (
    <Link
      to={`/properties/${property.slug}`}
      className="group block h-full overflow-hidden rounded-2xl bg-white dark:bg-navy-800 border border-slate-200 dark:border-navy-700/50 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
    >
      <div className="relative aspect-[16/10] overflow-hidden">
        <LazyImage src={property.cover_image || ''} alt={property.title} className="h-full w-full" imgClassName="group-hover:scale-110" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950/30 to-transparent" />
        <span className={cn('absolute top-4 left-4 rounded-full px-3 py-1 text-xs font-semibold', STATUS_STYLES[property.status] || '')}>
          {STATUS_LABELS[property.status] || property.status}
        </span>
        <div className="absolute bottom-3 right-3 rounded-full bg-white/90 dark:bg-navy-900/90 px-3 py-1 text-xs font-medium text-navy-800 dark:text-slate-200 backdrop-blur-sm capitalize">
          {property.type}
        </div>
      </div>
      <div className="p-5">
        <h3 className="font-display text-lg font-semibold text-navy-950 dark:text-white group-hover:text-gold-500 transition-colors line-clamp-1">{property.title}</h3>
        {property.location && (
          <p className="mt-1.5 flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400"><MapPin size={14} /> {property.location}</p>
        )}
        <p className="mt-3 font-display text-2xl font-bold text-gold-500">{formatPrice(property.price)}</p>
        <div className="mt-3 flex items-center gap-4 text-sm text-slate-600 dark:text-slate-300">
          {property.bedrooms != null && <span className="flex items-center gap-1.5"><Bed size={16} className="text-gold-500" /> {property.bedrooms}</span>}
          {property.bathrooms != null && <span className="flex items-center gap-1.5"><Bath size={16} className="text-gold-500" /> {property.bathrooms}</span>}
          {property.area_sqm != null && <span className="flex items-center gap-1.5"><Maximize size={16} className="text-gold-500" /> {property.area_sqm}m²</span>}
        </div>
        {property.agent && (
          <div className="mt-4 flex items-center gap-2.5 border-t border-slate-100 dark:border-navy-700/50 pt-3">
            {property.agent.photo_url && <img src={property.agent.photo_url} alt={property.agent.name} className="h-7 w-7 rounded-full object-cover" />}
            <div>
              <p className="text-xs font-medium text-navy-800 dark:text-slate-200">{property.agent.name}</p>
 <p className="text-xs text-slate-400">{property.agent.title}</p>
            </div>
          </div>
        )}
      </div>
    </Link>
  );
}
