import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarDays, User, Tag } from 'lucide-react';
import { useSEO } from '@/hooks/useSEO';
import { Reveal } from '@/components/ui/Reveal';
import { LazyImage } from '@/components/ui/LazyImage';
import { BackButton } from '@/components/ui/BackButton';
import { getBlogPostBySlug, getBlogPosts } from '@/lib/data';
import type { BlogPost } from '@/types';
import { formatDate } from '@/lib/utils';

export function BlogDetailPage() {
  const { slug } = useParams<{ slug: string }>();

  const [post, setPost] = useState<BlogPost | null>(null);
  const [related, setRelated] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  useSEO({
    title: post ? post.title : 'Article',
    description: post ? (post.excerpt || post.content || post.title).slice(0, 160) : undefined,
    path: `/blog/${slug}`,
    image: post?.cover_image || undefined,
    ogType: 'article',
    jsonLd: post
      ? {
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: post.title,
          description: post.excerpt || undefined,
          image: post.cover_image || undefined,
          author: post.author ? { '@type': 'Person', name: post.author } : { '@type': 'Organization', name: 'Lenora' },
          publisher: { '@type': 'Organization', name: 'Lenora' },
          datePublished: post.published_at || undefined,
          keywords: post.tags?.length ? post.tags.join(', ') : undefined,
        }
      : null,
  });

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    Promise.all([getBlogPostBySlug(slug), getBlogPosts()])
      .then(([p, all]) => {
        setPost(p);
        if (p) {
          setRelated(all.filter((x) => x.slug !== slug).slice(0, 3));
        }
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

  if (!post) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <h1 className="font-display text-2xl font-semibold text-navy-950 dark:text-white">Article not found</h1>
        <Link to="/blog" className="btn-primary">Back to Blog</Link>
      </div>
    );
  }

  const paragraphs = (post.content || '').split('\n').filter(Boolean);

  return (
    <>
      {/* Hero */}
      <section className="relative flex min-h-[44svh] sm:min-h-[55vh] items-end overflow-hidden">
        <div className="absolute inset-0">
          <img src={post.cover_image || ''} alt={post.title} className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/80 to-navy-950/35" />
        </div>
        <div className="container-px mx-auto max-w-4xl w-full relative z-10 pb-10 pt-24 sm:pb-14 sm:pt-32">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <BackButton variant="light" fallbackTo="/blog" />
            <nav className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-white/65">
              <Link to="/" className="hover:text-gold-400">Home</Link>
              <span>›</span>
              <Link to="/blog" className="hover:text-gold-400">Blog</Link>
              <span>›</span>
              <span className="text-white/95 line-clamp-1">{post.title}</span>
            </nav>
          </div>
          <div className="flex flex-wrap gap-1.5 mb-4">
            {post.tags.map((tag) => (
              <span key={tag} className="rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm flex items-center gap-1">
                <Tag size={10} /> {tag}
              </span>
            ))}
          </div>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-white text-balance">{post.title}</h1>
          <div className="mt-5 flex items-center gap-5 text-sm text-white/70">
            <span className="flex items-center gap-1.5"><User size={16} /> {post.author}</span>
            <span className="flex items-center gap-1.5"><CalendarDays size={16} /> {formatDate(post.published_at)}</span>
          </div>
        </div>
      </section>

      {/* Article body */}
      <article className="section-py">
        <div className="container-px mx-auto max-w-3xl">
          {post.excerpt && (
            <p className="text-lg sm:text-xl text-slate-700 dark:text-slate-300 leading-relaxed font-medium border-l-4 border-gold-400 pl-5 mb-8">
              {post.excerpt}
            </p>
          )}
          <div className="space-y-5 text-slate-700 dark:text-slate-300 leading-relaxed">
            {paragraphs.map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>
        </div>
      </article>

      {/* Related */}
      {related.length > 0 && (
        <section className="section-py bg-slate-50 dark:bg-navy-900/30">
          <div className="container-px mx-auto max-w-7xl">
            <Reveal>
              <h2 className="font-display text-2xl font-semibold text-navy-950 dark:text-white mb-8">More Articles</h2>
            </Reveal>
            <div className="grid gap-6 md:grid-cols-3">
              {related.map((p, i) => (
                <Reveal key={p.id} delay={i * 80}>
                  <Link to={`/blog/${p.slug}`} className="group flex flex-col overflow-hidden rounded-2xl bg-white dark:bg-navy-800 border border-slate-200 dark:border-navy-700/50 shadow-sm hover:shadow-lg transition-all">
                    <div className="aspect-[16/10] overflow-hidden">
                      <LazyImage src={p.cover_image || ''} alt={p.title} className="h-full w-full" imgClassName="group-hover:scale-110" />
                    </div>
                    <div className="p-5">
                      <h3 className="font-display text-base font-semibold text-navy-950 dark:text-white group-hover:text-gold-500 line-clamp-2">{p.title}</h3>
                      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{formatDate(p.published_at)}</p>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
            <div className="mt-10">
              <Link to="/blog" className="inline-flex items-center gap-2 font-semibold text-gold-500 hover:text-gold-400">
                <ArrowLeft size={18} /> All Articles
              </Link>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
