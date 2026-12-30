import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, MapPin, Building, Wallet, CalendarDays,
  CheckCircle2, Cog, Image as ImageIcon,
} from 'lucide-react';
import { useSEO } from '@/hooks/useSEO';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ProgressBar } from '@/components/ui/Progress';
import { LazyImage } from '@/components/ui/LazyImage';
import { Lightbox } from '@/components/ui/Lightbox';
import { BackButton } from '@/components/ui/BackButton';
import { BeforeAfterSlider } from '@/components/ui/BeforeAfterSlider';
import {
  getProjectBySlug, getProjectImages, getProjectMilestones, getProjects,
} from '@/lib/data';
import type { Project, ProjectImage, ProjectMilestone } from '@/types';
import { formatDate } from '@/lib/utils';

export function ProjectDetailPage() {
  const { slug } = useParams<{ slug: string }>();

  const [project, setProject] = useState<Project | null>(null);
  const [images, setImages] = useState<ProjectImage[]>([]);
  const [milestones, setMilestones] = useState<ProjectMilestone[]>([]);
  const [related, setRelated] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  useSEO({
    title: project ? project.title : 'Project',
    description: project
      ? (project.description || `${project.title}${project.location ? ` in ${project.location}` : ''} by Lenora.`).slice(0, 160)
      : undefined,
    path: `/projects/${slug}`,
    image: project?.cover_image || undefined,
    jsonLd: project
      ? {
          '@context': 'https://schema.org',
          '@type': 'CreativeWork',
          name: project.title,
          description: project.description || undefined,
          image: project.cover_image || undefined,
          locationCreated: project.location
            ? { '@type': 'Place', name: project.location }
            : undefined,
          creator: { '@type': 'Organization', name: 'Lenora' },
          dateCreated: project.start_date || undefined,
          datePublished: project.completion_date || undefined,
          genre: project.category_name || undefined,
        }
      : null,
  });

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    getProjectBySlug(slug).then(async (p) => {
      if (!p) { setLoading(false); return; }
      setProject(p);
      const [imgs, miles, all] = await Promise.all([
        getProjectImages(p.id),
        getProjectMilestones(p.id),
        getProjects(),
      ]);
      setImages(imgs);
      setMilestones(miles);
      setRelated(all.filter((x) => x.slug !== slug && x.category_slug === p.category_slug).slice(0, 3));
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

  if (!project) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <h1 className="font-display text-2xl font-semibold text-navy-950 dark:text-white">Project not found</h1>
        <Link to="/projects" className="btn-primary">Back to Projects</Link>
      </div>
    );
  }

  const galleryImages = [
    ...(project.cover_image ? [{ url: project.cover_image, caption: project.title }] : []),
    ...images.map((img) => ({ url: img.url, caption: img.caption })),
  ];

  const beforeImage = images.find((i) => i.is_before);
  const afterImage = images.find((i) => i.is_after);

  const details = [
    { icon: Building, label: 'Client', value: project.client },
    { icon: MapPin, label: 'Location', value: project.location },
    { icon: Wallet, label: 'Budget', value: project.budget },
    { icon: CalendarDays, label: 'Start Date', value: formatDate(project.start_date) },
    { icon: CalendarDays, label: 'Completion Date', value: formatDate(project.completion_date) },
  ].filter((d) => d.value);

  return (
    <>
      {/* Hero */}
      <section className="relative flex min-h-[48svh] sm:min-h-[60vh] items-end overflow-hidden">
        <div className="absolute inset-0">
          <img src={project.cover_image || ''} alt={project.title} className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/80 to-navy-950/35" />
        </div>
        <div className="container-px mx-auto max-w-7xl w-full relative z-10 pb-10 pt-24 sm:pb-14 sm:pt-32">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <BackButton variant="light" fallbackTo="/projects" />
            <nav className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-white/65">
              <Link to="/" className="hover:text-gold-400">Home</Link>
              <span>›</span>
              <Link to="/projects" className="hover:text-gold-400">Projects</Link>
              <span>›</span>
              <span className="text-white/95 line-clamp-1">{project.title}</span>
            </nav>
          </div>
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <StatusBadge status={project.status} />
            {project.category_name && (
              <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">
                {project.category_name}
              </span>
            )}
          </div>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-white max-w-3xl">{project.title}</h1>
          {project.location && (
            <p className="mt-3 flex items-center gap-2 text-white/70"><MapPin size={18} /> {project.location}</p>
          )}
        </div>
      </section>

      {/* Overview + details */}
      <section className="section-py">
        <div className="container-px mx-auto max-w-7xl grid gap-12 lg:grid-cols-3">
          <Reveal className="lg:col-span-2">
            <SectionHeading eyebrow="Project Overview" title="About this project" />
            <p className="mt-6 text-slate-600 dark:text-slate-300 leading-relaxed">{project.description}</p>

            {project.status === 'ongoing' && (
              <div className="mt-8 rounded-2xl bg-slate-50 dark:bg-navy-900/50 p-6 border border-slate-200 dark:border-navy-700/50">
                <ProgressBar progress={project.progress} showLabel />
              </div>
            )}

            {/* Technologies */}
            {project.technologies.length > 0 && (
              <div className="mt-10">
                <h3 className="font-display text-xl font-semibold text-navy-950 dark:text-white flex items-center gap-2">
                  <Cog size={20} className="text-gold-500" /> Technologies Used
                </h3>
                <div className="mt-4 flex flex-wrap gap-2">
                  {project.technologies.map((tech) => (
                    <span key={tech} className="rounded-full bg-slate-100 dark:bg-navy-700/50 px-3.5 py-1.5 text-sm text-slate-700 dark:text-slate-300">
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Before / After */}
            {beforeImage && afterImage && (
              <div className="mt-10">
                <h3 className="font-display text-xl font-semibold text-navy-950 dark:text-white mb-5">Before & After</h3>
                <BeforeAfterSlider
                  beforeSrc={beforeImage.url}
                  afterSrc={afterImage.url}
                  beforeLabel="Before"
                  afterLabel="After"
                />
              </div>
            )}

            {/* Milestones */}
            {milestones.length > 0 && (
              <div className="mt-12">
                <h3 className="font-display text-xl font-semibold text-navy-950 dark:text-white mb-6">Project Timeline</h3>
                <div className="relative pl-8">
                  <div className="absolute left-3 top-2 bottom-2 w-0.5 bg-slate-200 dark:bg-navy-700" />
                  <div className="space-y-6">
                    {milestones.map((m) => (
                      <div key={m.id} className="relative">
                        <div className={`absolute -left-[1.4rem] top-1 h-3 w-3 rounded-full border-2 ${m.completed ? 'bg-gold-400 border-gold-400' : 'bg-white dark:bg-navy-800 border-slate-300 dark:border-navy-600'}`} />
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="font-medium text-navy-950 dark:text-white">{m.title}</h4>
                          {m.completed ? (
                            <span className="inline-flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400">
                              <CheckCircle2 size={13} /> Completed {formatDate(m.completed_date)}
                            </span>
                          ) : (
                            <span className="text-xs text-slate-500 dark:text-slate-400">Target: {formatDate(m.target_date)}</span>
                          )}
                        </div>
                        {m.description && <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{m.description}</p>}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </Reveal>

          {/* Details sidebar */}
          <Reveal delay={150}>
            <div className="sticky top-24 space-y-6">
              <div className="rounded-2xl bg-white dark:bg-navy-800 border border-slate-200 dark:border-navy-700/50 p-6 shadow-sm">
                <h3 className="font-display text-lg font-semibold text-navy-950 dark:text-white mb-5">Project Details</h3>
                <dl className="space-y-4">
                  {details.map(({ icon: Icon, label, value }) => (
                    <div key={label} className="flex items-start gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gold-400/10 text-gold-500">
                        <Icon size={17} />
                      </div>
                      <div>
                        <dt className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider">{label}</dt>
                        <dd className="text-sm font-medium text-navy-950 dark:text-white">{value}</dd>
                      </div>
                    </div>
                  ))}
                </dl>
              </div>
              <Link
                to={`/quote?type=${encodeURIComponent(project.category_name || 'Building Construction')}&subject=${encodeURIComponent(project.title)}&location=${encodeURIComponent(project.location || '')}`}
                className="btn-primary w-full"
              >
                Enquire About Similar Projects <ArrowRight size={16} />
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
              <SectionHeading eyebrow="Gallery" title="Project images" />
            </Reveal>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {galleryImages.map((img, i) => (
                <Reveal key={i} delay={(i % 3) * 80}>
                  <button
                    onClick={() => { setLightboxIndex(i); setLightboxOpen(true); }}
                    className="group relative block w-full aspect-[16/10] overflow-hidden rounded-2xl"
                  >
                    <LazyImage src={img.url} alt={img.caption || project.title} className="h-full w-full" imgClassName="group-hover:scale-110" />
                    <div className="absolute inset-0 flex items-center justify-center bg-navy-950/0 group-hover:bg-navy-950/30 transition-colors">
                      <ImageIcon size={28} className="text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  </button>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Related projects */}
      {related.length > 0 && (
        <section className="section-py">
          <div className="container-px mx-auto max-w-7xl">
            <Reveal>
              <SectionHeading eyebrow="Related" title="More projects in this category" />
            </Reveal>
            <div className="mt-10 grid gap-6 sm:grid-cols-3">
              {related.map((p, i) => (
                <Reveal key={p.id} delay={i * 80}>
                  <Link to={`/projects/${p.slug}`} className="group block overflow-hidden rounded-2xl bg-white dark:bg-navy-800 border border-slate-200 dark:border-navy-700/50 shadow-sm hover:shadow-lg transition-all">
                    <div className="relative aspect-[16/10] overflow-hidden">
                      <LazyImage src={p.cover_image || ''} alt={p.title} className="h-full w-full" imgClassName="group-hover:scale-110" />
                      <div className="absolute top-3 left-3"><StatusBadge status={p.status} /></div>
                    </div>
                    <div className="p-5">
                      <h3 className="font-display text-base font-semibold text-navy-950 dark:text-white group-hover:text-gold-500 line-clamp-1">{p.title}</h3>
                      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{p.location}</p>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
            <div className="mt-10">
              <Link to="/projects" className="inline-flex items-center gap-2 font-semibold text-gold-500 hover:text-gold-400">
                <ArrowLeft size={18} /> All Projects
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
