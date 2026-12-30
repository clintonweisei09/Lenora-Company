import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Target, Eye, Award } from 'lucide-react';
import { useSEO } from '@/hooks/useSEO';
import { PageHero } from '@/components/layout/PageHero';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { DynamicIcon } from '@/components/icons/DynamicIcon';
import { LazyImage } from '@/components/ui/LazyImage';
import { Counter } from '@/components/ui/Counter';
import { STATS, CORE_VALUES, WHY_CHOOSE_US } from '@/lib/constants';
import { getTeamMembers } from '@/lib/data';
import type { TeamMember } from '@/types';
import { Linkedin, Mail } from 'lucide-react';

export function AboutPage() {
  useSEO({ title: 'About Us', description: 'Learn about Lenora — our history, mission, vision, core values, and the experienced team behind East Africa\'s trusted infrastructure partner.', path: '/about' });

  const [team, setTeam] = useState<TeamMember[]>([]);

  useEffect(() => {
    getTeamMembers().then(setTeam).catch(() => {});
  }, []);

  return (
    <>
      <PageHero
        title="About Lenora"
        subtitle="A decade of building the infrastructure that moves communities and economies forward."
        bgImage="https://images.pexels.com/photos/17770160/pexels-photo-17770160.jpeg?auto=compress&cs=tinysrgb&w=1920"
        breadcrumb={[{ label: 'Home', to: '/' }, { label: 'About' }]}
      />

      {/* Company history */}
      <section className="section-py">
        <div className="container-px mx-auto max-w-7xl grid gap-14 lg:grid-cols-2 items-center">
          <Reveal>
            <SectionHeading
              eyebrow="Our Story"
              title="From a single road crew to a full-service infrastructure company"
            />
            <div className="mt-6 space-y-4 text-slate-600 dark:text-slate-300 leading-relaxed">
              <p>
                Lenora was founded in 2015 by James Okello, a civil engineer with a vision to build a construction company that clients could trust completely. What began as a small road construction crew has grown into a full-service infrastructure firm delivering highways, real estate developments, buildings, and civil engineering projects across East Africa.
              </p>
              <p>
                Over the past decade, we have completed more than 100 projects — from 28km highway bypasses to 120-unit residential estates — each delivered with the same commitment to quality, safety, and schedule. Our growth has been driven by repeat clients and referrals, the clearest signal that we are delivering on our promise.
              </p>
              <p>
                Today, Lenora operates with a team of over 50 professional engineers, a modern fleet of plant and equipment, and an integrated service offering that covers the entire project lifecycle. We remain a privately held company headquartered in Nairobi, with active projects in Kenya, Uganda, Tanzania, and Rwanda.
              </p>
            </div>
          </Reveal>
          <Reveal delay={150} className="grid grid-cols-2 gap-4">
            <LazyImage
              src="https://images.pexels.com/photos/4394364/pexels-photo-4394364.jpeg?auto=compress&cs=tinysrgb&w=600"
              alt="Road construction"
              className="aspect-[3/4] rounded-2xl"
            />
            <LazyImage
              src="https://images.pexels.com/photos/6285153/pexels-photo-6285153.jpeg?auto=compress&cs=tinysrgb&w=600"
              alt="Team collaboration"
              className="mt-8 aspect-[3/4] rounded-2xl"
            />
          </Reveal>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="section-py bg-slate-50 dark:bg-navy-900/30">
        <div className="container-px mx-auto max-w-7xl grid gap-6 md:grid-cols-2">
          <Reveal>
            <div className="h-full rounded-2xl bg-white dark:bg-navy-800 p-8 lg:p-10 border border-slate-200 dark:border-navy-700/50 shadow-sm">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-gold-400/10 text-gold-500">
                <Target size={28} />
              </div>
              <h3 className="mt-6 font-display text-2xl font-semibold text-navy-950 dark:text-white">Our Mission</h3>
              <p className="mt-3 text-slate-600 dark:text-slate-300 leading-relaxed">
                To deliver infrastructure projects that exceed client expectations for quality, safety, and value — while contributing to the economic development of the communities we serve. We achieve this through engineering excellence, disciplined project management, and an unwavering commitment to integrity.
              </p>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <div className="h-full rounded-2xl bg-white dark:bg-navy-800 p-8 lg:p-10 border border-slate-200 dark:border-navy-700/50 shadow-sm">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-gold-400/10 text-gold-500">
                <Eye size={28} />
              </div>
              <h3 className="mt-6 font-display text-2xl font-semibold text-navy-950 dark:text-white">Our Vision</h3>
              <p className="mt-3 text-slate-600 dark:text-slate-300 leading-relaxed">
                To be East Africa's most trusted and innovative construction and infrastructure company — the partner of choice for governments, developers, and investors who demand engineering excellence and dependable delivery on every project.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Core values */}
      <section className="section-py">
        <div className="container-px mx-auto max-w-7xl">
          <Reveal>
            <SectionHeading
              center
              eyebrow="Core Values"
              title="The principles that guide every decision"
            />
          </Reveal>
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {CORE_VALUES.map((value, i) => (
              <Reveal key={value.title} delay={i * 70}>
                <div className="group h-full rounded-2xl border border-slate-200 dark:border-navy-700/50 p-7 hover:border-gold-400/50 hover:shadow-lg transition-all">
                  <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-gold-400/10 text-gold-500 transition-colors group-hover:bg-gold-400 group-hover:text-navy-950">
                    <DynamicIcon name={value.icon} size={26} />
                  </div>
                  <h3 className="mt-5 font-display text-lg font-semibold text-navy-950 dark:text-white">{value.title}</h3>
                  <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{value.description}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Why choose us */}
      <section className="section-py bg-navy-950 relative overflow-hidden">
        <div className="absolute inset-0 bg-grid opacity-20" />
        <div className="container-px mx-auto max-w-7xl relative">
          <Reveal>
            <SectionHeading
              center
              light
              eyebrow="Why Choose Us"
              title="What sets Lenora apart"
            />
          </Reveal>
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {WHY_CHOOSE_US.map((item, i) => (
              <Reveal key={item.title} delay={i * 100}>
                <div className="h-full rounded-2xl border border-white/10 bg-white/5 p-7 backdrop-blur-sm hover:bg-white/10 transition-all">
                  <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-gold-400/15 text-gold-400">
                    <DynamicIcon name={item.icon} size={26} />
                  </div>
                  <h3 className="mt-5 font-display text-lg font-semibold text-white">{item.title}</h3>
                  <p className="mt-2.5 text-sm text-slate-400 leading-relaxed">{item.description}</p>
                </div>
              </Reveal>
            ))}
          </div>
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

      {/* Team */}
      <section className="section-py bg-slate-50 dark:bg-navy-900/30">
        <div className="container-px mx-auto max-w-7xl">
          <Reveal>
            <SectionHeading
              center
              eyebrow="Our Team"
              title="Meet the experienced leaders"
              subtitle="The engineers, managers, and specialists who make Lenora's delivery possible."
            />
          </Reveal>
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {team.map((member, i) => (
              <Reveal key={member.id} delay={i * 80}>
                <div className="group overflow-hidden rounded-2xl bg-white dark:bg-navy-800 border border-slate-200 dark:border-navy-700/50 shadow-sm hover:shadow-xl transition-all duration-300">
                  <div className="relative aspect-[4/5] overflow-hidden">
                    <LazyImage
                      src={member.photo_url || ''}
                      alt={member.name}
                      className="h-full w-full"
                      imgClassName="group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-navy-950/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    <div className="absolute bottom-4 left-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      {member.linkedin_url && (
                        <a
                          href={member.linkedin_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${member.name} on LinkedIn`}
                          className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-navy-900 hover:bg-gold-400 transition-colors"
                        >
                          <Linkedin size={17} />
                        </a>
                      )}
                      {member.email && (
                        <a
                          href={`mailto:${member.email}`}
                          aria-label={`Email ${member.name}`}
                          className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-navy-900 hover:bg-gold-400 transition-colors"
                        >
                          <Mail size={17} />
                        </a>
                      )}
                    </div>
                  </div>
                  <div className="p-6">
                    <h3 className="font-display text-lg font-semibold text-navy-950 dark:text-white">{member.name}</h3>
                    <p className="mt-1 text-sm font-medium text-gold-500">{member.role}</p>
                    {member.bio && (
                      <p className="mt-3 text-sm text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-3">{member.bio}</p>
                    )}
                  </div>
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
            <div className="rounded-3xl bg-navy-950 p-10 lg:p-16 text-center relative overflow-hidden">
              <div className="absolute inset-0 bg-grid opacity-20" />
              <Award size={40} className="mx-auto text-gold-400 relative" />
              <h2 className="mt-6 font-display text-3xl font-semibold text-white relative">
                Let's build your next project together
              </h2>
              <p className="mt-4 text-white/70 relative max-w-xl mx-auto">
                Whether it's a highway, a residential estate, or a full infrastructure package, we have the team and the track record to deliver.
              </p>
              <Link to="/contact" className="mt-8 btn-primary relative">
                Get in Touch <ArrowRight size={18} />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
