import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { AdminLogin } from './AdminLogin';
import { AdminReset } from './AdminReset';
import { AdminLayout } from './AdminLayout';
import { AdminDashboard } from './AdminDashboard';
import { AdminProjects } from './AdminProjects';
import { AdminServices } from './AdminServices';
import { AdminBlog } from './AdminBlog';
import { AdminTestimonials } from './AdminTestimonials';
import { AdminTeam } from './AdminTeam';
import { AdminCareers } from './AdminCareers';
import { AdminGallery } from './AdminGallery';
import { AdminMessages } from './AdminMessages';
import { AdminQuotes } from './AdminQuotes';
import { AdminUsers } from './AdminUsers';
import { AdminActivityLog } from './AdminActivityLog';
import { AdminProperties } from './AdminProperties';
import { useSEO } from '@/hooks/useSEO';

export function AdminPage() {
  useSEO({ title: 'Admin Panel', path: '/admin' });
  const { session, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="h-10 w-10 rounded-full border-4 border-gold-400 border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!session) {
    return (
      <Routes>
        <Route path="reset" element={<AdminReset />} />
        <Route path="*" element={<AdminLogin />} />
      </Routes>
    );
  }

  return (
    <Routes>
      <Route path="/" element={<AdminLayout />}>
        <Route index element={<AdminDashboard />} />
        <Route path="projects" element={<AdminProjects />} />
        <Route path="properties" element={<AdminProperties />} />
        <Route path="services" element={<AdminServices />} />
        <Route path="blog" element={<AdminBlog />} />
        <Route path="testimonials" element={<AdminTestimonials />} />
        <Route path="team" element={<AdminTeam />} />
        <Route path="careers" element={<AdminCareers />} />
        <Route path="gallery" element={<AdminGallery />} />
        <Route path="messages" element={<AdminMessages />} />
        <Route path="quotes" element={<AdminQuotes />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="activity" element={<AdminActivityLog />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Route>
    </Routes>
  );
}
