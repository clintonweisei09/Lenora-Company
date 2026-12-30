import { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useSEO } from '@/hooks/useSEO';
import { PageHero } from '@/components/layout/PageHero';
import { Reveal } from '@/components/ui/Reveal';
import { Lightbox } from '@/components/ui/Lightbox';
import { getGalleryItems } from '@/lib/data';
import type { GalleryItem } from '@/types';
import { cn } from '@/lib/utils';

// Reorder categories so real estate visuals come first
const CATEGORY_ORDER = [
  'Completed Developments',
  'Cabro Installations',
  'Buildings',
  'Drone Photography',
  'Construction Process',
  'Workers',
  'Machinery',
  'Highways',
];

const CATEGORY_LABELS: Record<string, string> = {
  'Completed Developments': 'Homes & Compounds',
  'Cabro Installations': 'Cabro & Walkways',
  'Buildings': 'Buildings',
  'Drone Photography': 'Aerial Views',
  'Construction Process': 'Construction',
  'Workers': 'Our Team',
  'Machinery': 'Equipment',
  'Highways': 'Roads',
};

export function GalleryPage() {
  useSEO({ title: 'Gallery', description: 'Explore Lenora\'s gallery of beautiful homes, cabro-paved compounds, walkways, garden pathways, and modern interiors.', path: '/gallery' });

  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All');
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  useEffect(() => {
    getGalleryItems().then(setItems).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const categories = useMemo(() => {
    const present = Array.from(new Set(items.map((i) => i.category)));
    const ordered = CATEGORY_ORDER.filter((c) => present.includes(c));
    const extras = present.filter((c) => !CATEGORY_ORDER.includes(c));
    return ['All', ...ordered, ...extras];
  }, [items]);

  const filtered = useMemo(
    () => activeCategory === 'All'
      ? [...items].sort((a, b) => {
          const ai = CATEGORY_ORDER.indexOf(a.category);
          const bi = CATEGORY_ORDER.indexOf(b.category);
          return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
        })
      : items.filter((i) => i.category === activeCategory),
    [items, activeCategory]
  );

  return (
    <>
      <PageHero
        title="Gallery"
        subtitle="Step inside our homes and compounds — beautiful cabro walkways, landscaped gardens, modern interiors, and aerial views of completed developments."
        bgImage="https://images.pexels.com/photos/8134821/pexels-photo-8134821.jpeg?auto=compress&cs=tinysrgb&w=1920"
        breadcrumb={[{ label: 'Home', to: '/' }, { label: 'Gallery' }]}
      />

      <section className="section-py">
        <div className="container-px mx-auto max-w-7xl">
          {/* Category filter */}
          <Reveal>
            <div className="flex flex-wrap gap-2 mb-10 justify-center">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={cn(
                    'rounded-full px-4 py-2 text-sm font-medium transition-colors',
                    activeCategory === cat
                      ? 'bg-gold-400 text-navy-950'
                      : 'bg-slate-100 dark:bg-navy-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-navy-700'
                  )}
                >
                  {cat === 'All' ? 'All' : CATEGORY_LABELS[cat] || cat}
                </button>
              ))}
            </div>
          </Reveal>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 12 }).map((_, i) => (
                <div key={i} className="aspect-[16/10] w-full rounded-2xl bg-slate-100 dark:bg-navy-800 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map((item, i) => (
                <Reveal key={item.id} delay={(i % 6) * 35}>
                  <button
                    onClick={() => {
                      const idx = filtered.findIndex((x) => x.id === item.id);
                      setLightboxIndex(idx);
                      setLightboxOpen(true);
                    }}
                    className="group relative block aspect-[16/10] w-full overflow-hidden rounded-2xl bg-slate-200 dark:bg-navy-800"
                  >
                    <img
                      src={item.image_url}
                      alt={item.title || item.category}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 flex items-end bg-gradient-to-t from-navy-950/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-4 text-left">
                      <div>
                        {item.title && <p className="text-sm font-medium text-white line-clamp-1">{item.title}</p>}
                        <p className="text-xs text-white/75">{CATEGORY_LABELS[item.category] || item.category}</p>
                      </div>
                    </div>
                  </button>
                </Reveal>
              ))}
            </div>
          )}

          {/* CTA at bottom */}
          <Reveal>
            <div className="mt-14 text-center">
              <p className="text-slate-600 dark:text-slate-300 mb-5">Like what you see? Schedule a viewing of any property.</p>
              <Link to="/properties" className="btn-primary">
                View Available Properties
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {lightboxOpen && (
        <Lightbox
          images={filtered.map((i) => ({ url: i.image_url, caption: i.title || CATEGORY_LABELS[i.category] || i.category }))}
          index={lightboxIndex}
          onClose={() => setLightboxOpen(false)}
          onNavigate={setLightboxIndex}
        />
      )}
    </>
  );
}
