import { useEffect, useState, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Search, SlidersHorizontal, MapPin } from 'lucide-react';
import { useSEO } from '@/hooks/useSEO';
import { PageHero } from '@/components/layout/PageHero';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ProgressBar } from '@/components/ui/Progress';
import { LazyImage } from '@/components/ui/LazyImage';
import { getProjects, getCategories } from '@/lib/data';
import type { Project, Category } from '@/types';
import { cn } from '@/lib/utils';

const STATUS_FILTERS = [
  { key: 'all', label: 'All Projects' },
  { key: 'completed', label: 'Completed' },
  { key: 'ongoing', label: 'Ongoing' },
  { key: 'upcoming', label: 'Upcoming' },
];

const SORT_OPTIONS = [
  { key: 'featured', label: 'Featured first' },
  { key: 'newest', label: 'Newest' },
  { key: 'progress', label: 'Progress' },
  { key: 'title', label: 'A–Z' },
];

export function ProjectsPage() {
  useSEO({ title: 'Projects', description: 'Explore Lenora\'s portfolio of completed, ongoing, and upcoming construction and infrastructure projects across East Africa.', path: '/projects' });

  const [projects, setProjects] = useState<Project[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchParams] = useSearchParams();

  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortBy, setSortBy] = useState('featured');
  const [query, setQuery] = useState(searchParams.get('q') || '');

  useEffect(() => {
    Promise.all([getProjects(), getCategories('project')])
      .then(([p, c]) => { setProjects(p); setCategories(c); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    let result = [...projects];

    if (statusFilter !== 'all') result = result.filter((p) => p.status === statusFilter);
    if (categoryFilter !== 'all') result = result.filter((p) => p.category_slug === categoryFilter);
    if (query.trim()) {
      const q = query.toLowerCase();
      result = result.filter((p) =>
        p.title.toLowerCase().includes(q) ||
        (p.location || '').toLowerCase().includes(q) ||
        (p.client || '').toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q)
      );
    }

    switch (sortBy) {
      case 'newest':
        result.sort((a, b) => new Date(b.start_date || 0).getTime() - new Date(a.start_date || 0).getTime());
        break;
      case 'progress':
        result.sort((a, b) => b.progress - a.progress);
        break;
      case 'title':
        result.sort((a, b) => a.title.localeCompare(b.title));
        break;
      default:
        result.sort((a, b) => Number(b.featured) - Number(a.featured));
    }
    return result;
  }, [projects, statusFilter, categoryFilter, sortBy, query]);

  return (
    <>
      <PageHero
        title="Our Projects"
        subtitle="A portfolio of highways, buildings, real estate developments, and infrastructure projects delivered with engineering excellence."
        bgImage="https://images.pexels.com/photos/13774993/pexels-photo-13774993.jpeg?auto=compress&cs=tinysrgb&w=1920"
        breadcrumb={[{ label: 'Home', to: '/' }, { label: 'Projects' }]}
      />

      <section className="section-py">
        <div className="container-px mx-auto max-w-7xl">
          {/* Filters bar */}
          <Reveal>
            <div className="rounded-2xl bg-white dark:bg-navy-800 border border-slate-200 dark:border-navy-700/50 p-5 lg:p-6 shadow-sm mb-10">
              <div className="flex flex-col gap-5">
                {/* Search */}
                <div className="relative">
                  <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search by name, location, or client..."
                    className="w-full rounded-full border border-slate-300 dark:border-navy-700 bg-slate-50 dark:bg-navy-900 pl-12 pr-4 py-3 text-sm text-navy-950 dark:text-white placeholder:text-slate-400 focus:border-gold-400 focus:outline-none focus:ring-2 focus:ring-gold-400/30"
                  />
                </div>

                <div className="grid gap-5 lg:grid-cols-3">
                  {/* Status filters */}
                  <div>
                    <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Status</p>
                    <div className="flex flex-wrap gap-2">
                      {STATUS_FILTERS.map((f) => (
                        <button
                          key={f.key}
                          onClick={() => setStatusFilter(f.key)}
                          className={cn(
                            'rounded-full px-4 py-2 text-sm font-medium transition-colors',
                            statusFilter === f.key
                              ? 'bg-gold-400 text-navy-950'
                              : 'bg-slate-100 dark:bg-navy-700/50 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-navy-700'
                          )}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Category filters */}
                  <div>
                    <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Category</p>
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => setCategoryFilter('all')}
                        className={cn(
                          'rounded-full px-4 py-2 text-sm font-medium transition-colors',
                          categoryFilter === 'all'
                            ? 'bg-gold-400 text-navy-950'
                            : 'bg-slate-100 dark:bg-navy-700/50 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-navy-700'
                        )}
                      >
                        All
                      </button>
                      {categories.map((c) => (
                        <button
                          key={c.id}
                          onClick={() => setCategoryFilter(c.slug)}
                          className={cn(
                            'rounded-full px-4 py-2 text-sm font-medium transition-colors',
                            categoryFilter === c.slug
                              ? 'bg-gold-400 text-navy-950'
                              : 'bg-slate-100 dark:bg-navy-700/50 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-navy-700'
                          )}
                        >
                          {c.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Sort */}
                  <div>
                    <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                      <SlidersHorizontal size={14} /> Sort by
                    </p>
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="w-full rounded-full border border-slate-300 dark:border-navy-700 bg-slate-50 dark:bg-navy-900 px-4 py-2.5 text-sm text-navy-950 dark:text-white focus:border-gold-400 focus:outline-none"
                    >
                      {SORT_OPTIONS.map((o) => (
                        <option key={o.key} value={o.key}>{o.label}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>

          <p className="mb-6 text-sm text-slate-500 dark:text-slate-400">
            Showing {filtered.length} project{filtered.length !== 1 ? 's' : ''}
          </p>

          {/* Projects grid */}
          {loading ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-96 rounded-2xl bg-slate-100 dark:bg-navy-800 animate-pulse" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 dark:border-navy-700 py-20 text-center">
              <p className="text-slate-500 dark:text-slate-400">No projects match your filters. Try adjusting your search.</p>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((project, i) => (
                <Reveal key={project.id} delay={(i % 3) * 80}>
                  <Link
                    to={`/projects/${project.slug}`}
                    className="group block h-full overflow-hidden rounded-2xl bg-white dark:bg-navy-800 border border-slate-200 dark:border-navy-700/50 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                  >
                    <div className="relative aspect-[16/10] overflow-hidden">
                      <LazyImage
                        src={project.cover_image || ''}
                        alt={project.title}
                        className="h-full w-full"
                        imgClassName="group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-navy-950/50 to-transparent" />
                      <div className="absolute top-4 left-4">
                        <StatusBadge status={project.status} />
                      </div>
                      {project.category_name && (
                        <span className="absolute top-4 right-4 rounded-full bg-white/90 dark:bg-navy-900/90 px-3 py-1 text-xs font-medium text-navy-800 dark:text-slate-200 backdrop-blur-sm">
                          {project.category_name}
                        </span>
                      )}
                    </div>
                    <div className="p-6">
                      <h3 className="font-display text-lg font-semibold text-navy-950 dark:text-white group-hover:text-gold-500 transition-colors line-clamp-1">
                        {project.title}
                      </h3>
                      {project.location && (
                        <p className="mt-1.5 flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
                          <MapPin size={14} /> {project.location}
                        </p>
                      )}
                      <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 line-clamp-2">{project.description}</p>
                      {project.status === 'ongoing' && (
                        <div className="mt-4">
                          <ProgressBar progress={project.progress} showLabel />
                        </div>
                      )}
                      <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-gold-500">
                        View Details <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
                      </span>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
