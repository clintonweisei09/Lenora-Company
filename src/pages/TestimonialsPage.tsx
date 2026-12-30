import { useEffect, useState } from 'react';
import { Quote, Star } from 'lucide-react';
import { useSEO } from '@/hooks/useSEO';
import { PageHero } from '@/components/layout/PageHero';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { getTestimonials } from '@/lib/data';
import type { Testimonial } from '@/types';

export function TestimonialsPage() {
  useSEO({ title: 'Testimonials', description: 'Read what our clients say about working with Lenora on their construction and infrastructure projects.', path: '/testimonials' });

  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getTestimonials().then(setTestimonials).catch(() => {}).finally(() => setLoading(false));
  }, []);

  return (
    <>
      <PageHero
        title="Testimonials"
        subtitle="The trust of our clients is our most valued credential. Here's what they say about working with us."
        bgImage="https://images.pexels.com/photos/6285153/pexels-photo-6285153.jpeg?auto=compress&cs=tinysrgb&w=1920"
        breadcrumb={[{ label: 'Home', to: '/' }, { label: 'Testimonials' }]}
      />

      <section className="section-py">
        <div className="container-px mx-auto max-w-7xl">
          {loading ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-64 rounded-2xl bg-slate-100 dark:bg-navy-800 animate-pulse" />
              ))}
            </div>
          ) : (
            <>
              {/* Featured (first) testimonial — large */}
              {testimonials[0] && (
                <Reveal>
                  <div className="rounded-3xl bg-navy-950 p-10 lg:p-16 text-center relative overflow-hidden mb-10">
                    <div className="absolute inset-0 bg-grid opacity-20" />
                    <Quote size={48} className="mx-auto text-gold-400 relative" />
                    <p className="mt-6 max-w-3xl mx-auto text-xl lg:text-2xl text-white leading-relaxed font-display relative">
                      "{testimonials[0].testimonial}"
                    </p>
                    <div className="mt-8 flex items-center justify-center gap-4 relative">
                      {testimonials[0].photo_url && (
                        <img src={testimonials[0].photo_url} alt={testimonials[0].client_name} className="h-14 w-14 rounded-full object-cover ring-2 ring-gold-400" />
                      )}
                      <div className="text-left">
                        <p className="font-semibold text-white">{testimonials[0].client_name}</p>
                        <p className="text-sm text-white/60">{testimonials[0].company}</p>
                      </div>
                      <div className="flex gap-0.5">
                        {Array.from({ length: testimonials[0].rating }).map((_, j) => (
                          <Star key={j} size={16} className="fill-gold-400 text-gold-400" />
                        ))}
                      </div>
                    </div>
                  </div>
                </Reveal>
              )}

              {/* Grid */}
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {testimonials.slice(1).map((t, i) => (
                  <Reveal key={t.id} delay={(i % 3) * 80}>
                    <div className="relative h-full rounded-2xl bg-white dark:bg-navy-800 p-7 border border-slate-200 dark:border-navy-700/50 shadow-sm">
                      <Quote size={32} className="text-gold-400/40" />
                      <p className="mt-4 text-sm leading-relaxed text-slate-700 dark:text-slate-300">"{t.testimonial}"</p>
                      <div className="mt-5 flex items-center gap-3">
                        {t.photo_url && (
                          <img src={t.photo_url} alt={t.client_name} className="h-11 w-11 rounded-full object-cover" />
                        )}
                        <div>
                          <p className="font-semibold text-navy-950 dark:text-white text-sm">{t.client_name}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">{t.role}{t.role && t.company ? ', ' : ''}{t.company}</p>
                        </div>
                        <div className="ml-auto flex gap-0.5">
                          {Array.from({ length: t.rating }).map((_, j) => (
                            <Star key={j} size={13} className="fill-gold-400 text-gold-400" />
                          ))}
                        </div>
                      </div>
                    </div>
                  </Reveal>
                ))}
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
}
