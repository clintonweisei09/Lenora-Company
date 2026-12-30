import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { useSEO } from '@/hooks/useSEO';
import { PageHero } from '@/components/layout/PageHero';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { DynamicIcon } from '@/components/icons/DynamicIcon';
import { LazyImage } from '@/components/ui/LazyImage';
import { getServices } from '@/lib/data';
import type { Service } from '@/types';

export function ServicesPage() {
  useSEO({ title: 'Our Services', description: 'Explore Lenora\'s 14 specialized construction and engineering services — from real estate development and road construction to cabro installation and civil engineering.', path: '/services' });

  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getServices().then(setServices).catch(() => {}).finally(() => setLoading(false));
  }, []);

  return (
    <>
      <PageHero
        title="Our Services"
        subtitle="Fourteen specialized services covering the full infrastructure lifecycle — from land development to handover."
        bgImage="https://images.pexels.com/photos/4170185/pexels-photo-4170185.jpeg?auto=compress&cs=tinysrgb&w=1920"
        breadcrumb={[{ label: 'Home', to: '/' }, { label: 'Services' }]}
      />

      {/* Services grid */}
      <section className="section-py">
        <div className="container-px mx-auto max-w-7xl">
          {loading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 9 }).map((_, i) => (
                <div key={i} className="h-80 rounded-2xl bg-slate-100 dark:bg-navy-800 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {services.map((service, i) => (
                <Reveal key={service.id} delay={(i % 3) * 80}>
                  <Link
                    to={`/services/${service.slug}`}
                    className="group relative flex h-full flex-col overflow-hidden rounded-2xl bg-white dark:bg-navy-800 border border-slate-200 dark:border-navy-700/50 shadow-sm hover:shadow-xl hover:shadow-navy-900/10 transition-all duration-300 hover:-translate-y-1"
                  >
                    <div className="relative aspect-[16/10] overflow-hidden">
                      <LazyImage
                        src={service.image_url}
                        alt={service.title}
                        className="h-full w-full"
                        imgClassName="group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-navy-950/60 to-transparent" />
                      <div className="absolute top-4 left-4 flex h-11 w-11 items-center justify-center rounded-xl bg-white/90 dark:bg-navy-900/90 text-gold-500 backdrop-blur-sm">
                        <DynamicIcon name={service.icon} size={22} />
                      </div>
                    </div>
                    <div className="flex flex-1 flex-col p-6">
                      <h3 className="font-display text-lg font-semibold text-navy-950 dark:text-white group-hover:text-gold-500 transition-colors">
                        {service.title}
                      </h3>
                      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-3">
                        {service.short_description}
                      </p>
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {service.features.slice(0, 3).map((f) => (
                          <span key={f} className="rounded-full bg-slate-100 dark:bg-navy-700/50 px-2.5 py-1 text-xs text-slate-600 dark:text-slate-300">
                            {f}
                          </span>
                        ))}
                      </div>
                      <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-gold-500">
                        Learn more <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
                      </span>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Process */}
      <section className="section-py bg-slate-50 dark:bg-navy-900/30">
        <div className="container-px mx-auto max-w-7xl">
          <Reveal>
            <SectionHeading
              center
              eyebrow="How We Work"
              title="A disciplined process from start to handover"
              subtitle="Every project follows a proven delivery framework that ensures quality, safety, and on-time completion."
            />
          </Reveal>
          <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {[
              { step: '01', title: 'Consult & Plan', description: 'We start with a deep understanding of your goals, site conditions, and constraints to build a realistic plan.' },
              { step: '02', title: 'Design & Engineer', description: 'Our engineers produce buildable, code-compliant designs with clear specifications and cost estimates.' },
              { step: '03', title: 'Build & Manage', description: 'Our site teams execute with disciplined project management, QA/QC, and safety oversight at every stage.' },
              { step: '04', title: 'Deliver & Support', description: 'We hand over a quality-checked project and stand behind our work with warranty support.' },
            ].map((phase, i) => (
              <Reveal key={phase.step} delay={i * 100}>
                <div className="relative h-full rounded-2xl bg-white dark:bg-navy-800 p-7 border border-slate-200 dark:border-navy-700/50">
                  <span className="font-display text-5xl font-bold text-gold-400/30">{phase.step}</span>
                  <h3 className="mt-3 font-display text-lg font-semibold text-navy-950 dark:text-white">{phase.title}</h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{phase.description}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section-py">
        <div className="container-px mx-auto max-w-5xl">
          <Reveal>
            <div className="rounded-3xl bg-gradient-to-br from-navy-900 to-navy-950 p-10 lg:p-16 text-center">
              <h2 className="font-display text-3xl font-semibold text-white">
                Not sure which service you need?
              </h2>
              <p className="mt-4 text-white/70 max-w-xl mx-auto">
                Tell us about your project and we'll recommend the right approach — or assemble a multi-service package.
              </p>
              <Link to="/quote" className="mt-8 btn-primary">
                Request a Quote <ArrowRight size={18} />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
