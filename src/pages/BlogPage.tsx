import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays, User, Tag } from 'lucide-react';
import { useSEO } from '@/hooks/useSEO';
import { PageHero } from '@/components/layout/PageHero';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { LazyImage } from '@/components/ui/LazyImage';
import { getBlogPosts } from '@/lib/data';
import type { BlogPost } from '@/types';
import { formatDate } from '@/lib/utils';

export function BlogPage() {
  useSEO({ title: 'Blog & News', description: 'Construction updates, new project announcements, real estate insights, engineering tips, and company news from Lenora.', path: '/blog' });

  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTag, setActiveTag] = useState('All');

  useEffect(() => {
    getBlogPosts().then(setPosts).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const tags = ['All', ...Array.from(new Set(posts.flatMap((p) => p.tags)))];
  const filtered = activeTag === 'All' ? posts : posts.filter((p) => p.tags.includes(activeTag));

  return (
    <>
      <PageHero
        title="Blog & News"
        subtitle="Construction updates, new projects, real estate insights, engineering tips, and company news."
        bgImage="https://images.pexels.com/photos/3862135/pexels-photo-3862135.jpeg?auto=compress&cs=tinysrgb&w=1920"
        breadcrumb={[{ label: 'Home', to: '/' }, { label: 'Blog' }]}
      />

      <section className="section-py">
        <div className="container-px mx-auto max-w-7xl">
          {/* Tag filter */}
          <Reveal>
            <div className="flex flex-wrap gap-2 mb-10">
              {tags.map((tag) => (
                <button
                  key={tag}
                  onClick={() => setActiveTag(tag)}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                    activeTag === tag
                      ? 'bg-gold-400 text-navy-950'
                      : 'bg-slate-100 dark:bg-navy-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-navy-700'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </Reveal>

          {loading ? (
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-80 rounded-2xl bg-slate-100 dark:bg-navy-800 animate-pulse" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 dark:border-navy-700 py-20 text-center">
              <p className="text-slate-500 dark:text-slate-400">No articles found.</p>
            </div>
          ) : (
            <>
              {/* Featured post */}
              {filtered[0] && activeTag === 'All' && (
                <Reveal>
                  <Link
                    to={`/blog/${filtered[0].slug}`}
                    className="group grid lg:grid-cols-2 gap-8 mb-12 rounded-3xl overflow-hidden bg-white dark:bg-navy-800 border border-slate-200 dark:border-navy-700/50 shadow-sm hover:shadow-xl transition-all"
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden self-center">
                      <LazyImage src={filtered[0].cover_image || ''} alt={filtered[0].title} className="h-full w-full" imgClassName="group-hover:scale-105" />
                    </div>
                    <div className="flex flex-col justify-center p-8 lg:p-10">
                      <span className="text-xs font-semibold uppercase tracking-wider text-gold-500">Featured Article</span>
                      <h2 className="mt-3 font-display text-2xl lg:text-3xl font-semibold text-navy-950 dark:text-white group-hover:text-gold-500 transition-colors">
                        {filtered[0].title}
                      </h2>
                      <p className="mt-4 text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-3">{filtered[0].excerpt}</p>
                      <div className="mt-6 flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                        <span className="flex items-center gap-1.5"><User size={14} /> {filtered[0].author}</span>
                        <span className="flex items-center gap-1.5"><CalendarDays size={14} /> {formatDate(filtered[0].published_at)}</span>
                      </div>
                      <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-gold-500">
                        Read Article <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
                      </span>
                    </div>
                  </Link>
                </Reveal>
              )}

              {/* Grid */}
              <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                {(activeTag === 'All' ? filtered.slice(1) : filtered).map((post, i) => (
                  <Reveal key={post.id} delay={(i % 3) * 80}>
                    <Link
                      to={`/blog/${post.slug}`}
                      className="group flex h-full flex-col overflow-hidden rounded-2xl bg-white dark:bg-navy-800 border border-slate-200 dark:border-navy-700/50 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                    >
                      <div className="relative aspect-[16/10] overflow-hidden">
                        <LazyImage src={post.cover_image || ''} alt={post.title} className="h-full w-full" imgClassName="group-hover:scale-110" />
                      </div>
                      <div className="flex flex-1 flex-col p-6">
                        <div className="flex flex-wrap gap-1.5 mb-3">
                          {post.tags.slice(0, 2).map((tag) => (
                            <span key={tag} className="rounded-full bg-slate-100 dark:bg-navy-700/50 px-2.5 py-1 text-xs text-slate-600 dark:text-slate-300 flex items-center gap-1">
                              <Tag size={10} /> {tag}
                            </span>
                          ))}
                        </div>
                        <h3 className="font-display text-lg font-semibold text-navy-950 dark:text-white group-hover:text-gold-500 transition-colors line-clamp-2">
                          {post.title}
                        </h3>
                        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2">{post.excerpt}</p>
                        <div className="mt-auto pt-4 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                          <span>{post.author}</span>
                          <span>{formatDate(post.published_at)}</span>
                        </div>
                      </div>
                    </Link>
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
