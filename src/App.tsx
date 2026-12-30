import { lazy, Suspense, useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';
import { ToastProvider } from '@/components/ui/Toast';
import { AuthProvider } from '@/hooks/useAuth';
import { SiteSettingsProvider } from '@/hooks/useSiteSettings';
import { OrganizationJsonLd } from '@/components/seo/OrganizationJsonLd';
import { HomePage } from '@/pages/HomePage';
import { AboutPage } from '@/pages/AboutPage';
import { ServicesPage } from '@/pages/ServicesPage';
import { ProjectsPage } from '@/pages/ProjectsPage';
import { ProgressPage } from '@/pages/ProgressPage';
import { GalleryPage } from '@/pages/GalleryPage';
import { TestimonialsPage } from '@/pages/TestimonialsPage';
import { BlogPage } from '@/pages/BlogPage';
import { CareersPage } from '@/pages/CareersPage';
import { ContactPage } from '@/pages/ContactPage';
import { QuotePage } from '@/pages/QuotePage';

const ServiceDetailPage = lazy(() => import('@/pages/ServiceDetailPage').then((m) => ({ default: m.ServiceDetailPage })));
const ProjectDetailPage = lazy(() => import('@/pages/ProjectDetailPage').then((m) => ({ default: m.ProjectDetailPage })));
const BlogDetailPage = lazy(() => import('@/pages/BlogDetailPage').then((m) => ({ default: m.BlogDetailPage })));
const PropertiesPage = lazy(() => import('@/pages/PropertiesPage').then((m) => ({ default: m.PropertiesPage })));
const PropertyDetailPage = lazy(() => import('@/pages/PropertyDetailPage').then((m) => ({ default: m.PropertyDetailPage })));
const AdminPage = lazy(() => import('@/pages/admin/AdminPage').then((m) => ({ default: m.AdminPage })));

function PageLoader() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="h-10 w-10 rounded-full border-4 border-gold-400 border-t-transparent animate-spin" />
    </div>
  );
}

export default function App() {
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  useEffect(() => {
    const handleQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
  }, []);

  return (
    <ErrorBoundary>
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}
      <AuthProvider>
        <SiteSettingsProvider>
          <OrganizationJsonLd />
          <ToastProvider>
            <BrowserRouter>
              <Routes>
                {/* Dedicated admin shell without public marketing chrome */}
                <Route
                  path="/admin/*"
                  element={
                    <Suspense fallback={<PageLoader />}>
                      <AdminPage />
                    </Suspense>
                  }
                />

                {/* Public website */}
                <Route
                  path="/*"
                  element={
                    <Layout>
                      <Routes>
                        <Route path="/" element={<HomePage />} />
                        <Route path="/about" element={<AboutPage />} />
                        <Route path="/services" element={<ServicesPage />} />
                        <Route path="/services/:slug" element={<Suspense fallback={<PageLoader />}><ServiceDetailPage /></Suspense>} />
                        <Route path="/projects" element={<ProjectsPage />} />
                        <Route path="/projects/:slug" element={<Suspense fallback={<PageLoader />}><ProjectDetailPage /></Suspense>} />
                        <Route path="/properties" element={<Suspense fallback={<PageLoader />}><PropertiesPage defaultCategory="all" /></Suspense>} />
                        <Route path="/properties/buy" element={<Suspense fallback={<PageLoader />}><PropertiesPage defaultCategory="buy" /></Suspense>} />
                        <Route path="/properties/rent" element={<Suspense fallback={<PageLoader />}><PropertiesPage defaultCategory="rent" /></Suspense>} />
                        <Route path="/properties/land" element={<Suspense fallback={<PageLoader />}><PropertiesPage defaultCategory="land" /></Suspense>} />
                        <Route path="/properties/:slug" element={<Suspense fallback={<PageLoader />}><PropertyDetailPage /></Suspense>} />
                        <Route path="/progress" element={<ProgressPage />} />
                        <Route path="/gallery" element={<GalleryPage />} />
                        <Route path="/testimonials" element={<TestimonialsPage />} />
                        <Route path="/blog" element={<BlogPage />} />
                        <Route path="/blog/:slug" element={<Suspense fallback={<PageLoader />}><BlogDetailPage /></Suspense>} />
                        <Route path="/careers" element={<CareersPage />} />
                        <Route path="/contact" element={<ContactPage />} />
                        <Route path="/quote" element={<QuotePage />} />
                      </Routes>
                    </Layout>
                  }
                />
              </Routes>
            </BrowserRouter>
          </ToastProvider>
        </SiteSettingsProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
