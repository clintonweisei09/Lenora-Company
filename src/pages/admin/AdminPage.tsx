import { Route, Routes, Navigate } from 'react-router-dom';
import { Loader2, ShieldAlert } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { AdminLogin } from './AdminLogin';
import { AdminLayout } from './AdminLayout';
import { AdminDashboard } from './AdminDashboard';
import { AdminProjects } from './AdminProjects';
import { AdminProperties } from './AdminProperties';
import { AdminAgents } from './AdminAgents';
import { AdminServices } from './AdminServices';
import { AdminCategories } from './AdminCategories';
import { AdminGallery } from './AdminGallery';
import { AdminBlog } from './AdminBlog';
import { AdminTestimonials } from './AdminTestimonials';
import { AdminTeam } from './AdminTeam';
import { AdminCareers } from './AdminCareers';
import { AdminFaq } from './AdminFaq';
import { AdminQuotes } from './AdminQuotes';
import { AdminMessages } from './AdminMessages';
import { AdminApplications } from './AdminApplications';
import { AdminNewsletter } from './AdminNewsletter';
import { AdminUsers } from './AdminUsers';
import { AdminActivityLog } from './AdminActivityLog';
import { AdminSettings } from './AdminSettings';
import { AdminHomeSections } from './AdminHomeSections';

function RequireAdmin({ children }: { children: React.ReactNode }) {
  const { isAdmin } = useAuth();
  if (!isAdmin) {
    return (
      <div className="rounded-2xl bg-white dark:bg-navy-800 border border-slate-200 dark:border-navy-700/50 p-10 text-center max-w-lg mx-auto my-12">
        <ShieldAlert size={36} className="mx-auto text-amber-500" />
        <h2 className="mt-4 font-display text-xl font-semibold text-navy-950 dark:text-white">Admin Access Required</h2>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Your current role does not have permission to view this section.
        </p>
      </div>
    );
  }
  return <>{children}</>;
}

function RequireEditor({ children }: { children: React.ReactNode }) {
  const { isEditor } = useAuth();
  if (!isEditor) {
    return (
      <div className="rounded-2xl bg-white dark:bg-navy-800 border border-slate-200 dark:border-navy-700/50 p-10 text-center max-w-lg mx-auto my-12">
        <ShieldAlert size={36} className="mx-auto text-amber-500" />
        <h2 className="mt-4 font-display text-xl font-semibold text-navy-950 dark:text-white">Editor Access Required</h2>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Viewers have read-only access to content collections.
        </p>
      </div>
    );
  }
  return <>{children}</>;
}

export function AdminPage() {
  const { authReady, loading, isAuthorized } = useAuth();

  if (!authReady || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-navy-950">
        <Loader2 size={28} className="animate-spin text-gold-400" />
      </div>
    );
  }

  if (!isAuthorized) {
    return <AdminLogin />;
  }

  return (
    <AdminLayout>
      <Routes>
        <Route index element={<AdminDashboard />} />
        <Route path="settings" element={<RequireAdmin><AdminSettings /></RequireAdmin>} />
        <Route path="home-sections" element={<RequireEditor><AdminHomeSections /></RequireEditor>} />

        <Route path="projects" element={<AdminProjects />} />
        <Route path="properties" element={<AdminProperties />} />
        <Route path="agents" element={<AdminAgents />} />
        <Route path="services" element={<AdminServices />} />
        <Route path="categories" element={<AdminCategories />} />
        <Route path="gallery" element={<AdminGallery />} />
        <Route path="blog" element={<AdminBlog />} />
        <Route path="testimonials" element={<AdminTestimonials />} />
        <Route path="team" element={<AdminTeam />} />
        <Route path="careers" element={<AdminCareers />} />
        <Route path="faq" element={<AdminFaq />} />

        <Route path="quotes" element={<RequireAdmin><AdminQuotes /></RequireAdmin>} />
        <Route path="messages" element={<RequireAdmin><AdminMessages /></RequireAdmin>} />
        <Route path="applications" element={<RequireAdmin><AdminApplications /></RequireAdmin>} />
        <Route path="newsletter" element={<RequireAdmin><AdminNewsletter /></RequireAdmin>} />

        <Route path="users" element={<RequireAdmin><AdminUsers /></RequireAdmin>} />
        <Route path="activity" element={<RequireAdmin><AdminActivityLog /></RequireAdmin>} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    </AdminLayout>
  );
}
