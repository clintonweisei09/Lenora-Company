import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, TrendingUp, Clock, CheckCircle2, Target } from 'lucide-react';
import { useSEO } from '@/hooks/useSEO';
import { PageHero } from '@/components/layout/PageHero';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ProgressBar, ProgressRing } from '@/components/ui/Progress';
import { LazyImage } from '@/components/ui/LazyImage';
import { BeforeAfterSlider } from '@/components/ui/BeforeAfterSlider';
import { getProjects, getProjectImages, getProjectMilestones } from '@/lib/data';
import type { Project, ProjectImage, ProjectMilestone } from '@/types';
import { formatDate } from '@/lib/utils';

export function ProgressPage() {
  useSEO({ title: 'Project Progress', description: 'Real-time dashboard of Lenora\'s ongoing projects — progress, milestones, timelines, and before/after comparisons.', path: '/progress' });

  const [projects, setProjects] = useState<Project[]>([]);
  const [imagesMap, setImagesMap] = useState<Record<string, ProjectImage[]>>({});
  const [milestonesMap, setMilestonesMap] = useState<Record<string, ProjectMilestone[]>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getProjects().then(async (all) => {
      const ongoing = all.filter((p) => p.status === 'ongoing');
      setProjects(ongoing);
      const results = await Promise.all(
        ongoing.map(async (p) => {
          const [imgData, mileData] = await Promise.all([
            getProjectImages(p.id),
            getProjectMilestones(p.id),
          ]);
          return { id: p.id, imgData, mileData };
        })
      );
      const imgs: Record<string, ProjectImage[]> = {};
      const miles: Record<string, ProjectMilestone[]> = {};
      results.forEach((r) => {
        imgs[r.id] = r.imgData;
        miles[r.id] = r.mileData;
      });
      setImagesMap(imgs);
      setMilestonesMap(miles);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const avgProgress = projects.length
    ? Math.round(projects.reduce((sum, p) => sum + p.progress, 0) / projects.length)
    : 0;
  const totalMilestones = Object.values(milestonesMap).flat().length;
  const completedMilestones = Object.values(milestonesMap).flat().filter((m) => m.completed).length;

  return (
    <>
      <PageHero
        title="Project Progress Dashboard"
        subtitle="Live visibility into our ongoing projects — track progress, milestones, and timelines in real time."
        bgImage="https://images.pexels.com/photos/11467684/pexels-photo-11467684.jpeg?auto=compress&cs=tinysrgb&w=1920"
        breadcrumb={[{ label: 'Home', to: '/' }, { label: 'Progress' }]}
      />

      {/* Summary cards */}
      <section className="-mt-10 relative z-10">
        <div className="container-px mx-auto max-w-7xl">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: TrendingUp, label: 'Active Projects', value: projects.length, color: 'text-gold-500' },
              { icon: Target, label: 'Average Progress', value: `${avgProgress}%`, color: 'text-sky-500' },
              { icon: CheckCircle2, label: 'Milestones Done', value: `${completedMilestones}/${totalMilestones}`, color: 'text-emerald-500' },
              { icon: Clock, label: 'On Schedule', value: '100%', color: 'text-purple-500' },
            ].map((card, i) => (
              <Reveal key={card.label} delay={i * 80}>
                <div className="rounded-2xl bg-white dark:bg-navy-800 border border-slate-200 dark:border-navy-700/50 p-6 shadow-lg">
                  <card.icon size={24} className={card.color} />
                  <div className="mt-3 font-display text-3xl font-bold text-navy-950 dark:text-white">{card.value}</div>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{card.label}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Project cards */}
      <section className="section-py">
        <div className="container-px mx-auto max-w-7xl">
          <Reveal>
            <SectionHeading eyebrow="Live Tracking" title="Ongoing project progress" />
          </Reveal>

          {loading ? (
            <div className="mt-10 space-y-6">
              {Array.from({ length: 2 }).map((_, i) => (
                <div key={i} className="h-80 rounded-2xl bg-slate-100 dark:bg-navy-800 animate-pulse" />
              ))}
            </div>
          ) : projects.length === 0 ? (
            <div className="mt-10 rounded-2xl border border-dashed border-slate-300 dark:border-navy-700 py-20 text-center">
              <p className="text-slate-500 dark:text-slate-400">No ongoing projects at the moment.</p>
            </div>
          ) : (
            <div className="mt-10 space-y-8">
              {projects.map((project, i) => {
                const imgs = imagesMap[project.id] || [];
                const miles = milestonesMap[project.id] || [];
                const before = imgs.find((x) => x.is_before);
                const after = imgs.find((x) => x.is_after);

                return (
                  <Reveal key={project.id} delay={i * 100}>
                    <div className="rounded-3xl bg-white dark:bg-navy-800 border border-slate-200 dark:border-navy-700/50 shadow-sm overflow-hidden">
                      <div className="grid lg:grid-cols-12">
                        {/* Image + progress ring */}
                        <div className="lg:col-span-5 relative flex items-center bg-navy-950/5 dark:bg-navy-900">
                          <div className="relative aspect-[16/10] w-full overflow-hidden">
                            <LazyImage src={project.cover_image || ''} alt={project.title} className="h-full w-full" />
                            <div className="absolute inset-0 bg-gradient-to-t from-navy-950/60 to-transparent" />
                          </div>
                          <div className="absolute bottom-5 left-5 flex items-center gap-4">
                            <div className="relative">
                              <ProgressRing progress={project.progress} size={72} stroke={7} />
                              <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-navy-950 dark:text-white">
                                {project.progress}%
                              </span>
                            </div>
                            <div>
                              <StatusBadge status={project.status} />
                              <p className="mt-1.5 text-sm text-white/80">{project.location}</p>
                            </div>
                          </div>
                        </div>

                        {/* Details */}
                        <div className="lg:col-span-7 p-7 lg:p-8">
                          <h3 className="font-display text-xl font-semibold text-navy-950 dark:text-white">{project.title}</h3>
                          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2">{project.description}</p>

                          <div className="mt-5">
                            <ProgressBar progress={project.progress} showLabel />
                          </div>

                          {/* Milestones mini-timeline */}
                          {miles.length > 0 && (
                            <div className="mt-6">
                              <h4 className="text-sm font-semibold text-navy-950 dark:text-white mb-4">Milestones</h4>
                              <div className="space-y-2.5">
                                {miles.map((m) => (
                                  <div key={m.id} className="flex items-center gap-3 text-sm">
                                    <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${m.completed ? 'bg-emerald-500 text-white' : 'border-2 border-slate-300 dark:border-navy-600'}`}>
                                      {m.completed && <CheckCircle2 size={12} />}
                                    </span>
                                    <span className={m.completed ? 'text-slate-700 dark:text-slate-300' : 'text-slate-500 dark:text-slate-400'}>
                                      {m.title}
                                    </span>
                                    <span className="ml-auto text-xs text-slate-400">
                                      {m.completed ? formatDate(m.completed_date) : formatDate(m.target_date)}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          <Link to={`/projects/${project.slug}`} className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-gold-500 hover:text-gold-400">
                            View Full Details <ArrowRight size={15} />
                          </Link>
                        </div>
                      </div>

                      {/* Before / After */}
                      {before && after && (
                        <div className="border-t border-slate-200 dark:border-navy-700/50 p-7 lg:p-8">
                          <h4 className="text-sm font-semibold text-navy-950 dark:text-white mb-5">Before & After Comparison</h4>
                          <BeforeAfterSlider beforeSrc={before.url} afterSrc={after.url} />
                        </div>
                      )}
                    </div>
                  </Reveal>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
