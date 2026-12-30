import { supabase } from './supabase';
import type {
  Service,
  Project,
  ProjectImage,
  ProjectMilestone,
  TeamMember,
  Testimonial,
  BlogPost,
  GalleryItem,
  Career,
  FaqEntry,
  Category,
  ContactMessage,
  JobApplication,
  NewsletterSubscriber,
  AdminUser,
  Agent,
  Property,
  PropertyImage,
} from '@/types';

const withOrder = (q: string) => `${q} order by sort_order asc nulls last`;

export async function getServices(): Promise<Service[]> {
  const { data, error } = await supabase
    .from('services')
    .select('*')
    .eq('published', true)
    .order('sort_order', { ascending: true });
  if (error) throw error;
  return data as Service[];
}

export async function getServiceBySlug(slug: string): Promise<Service | null> {
  const { data, error } = await supabase
    .from('services')
    .select('*')
    .eq('slug', slug)
    .eq('published', true)
    .maybeSingle();
  if (error) throw error;
  return data as Service | null;
}

export async function getProjects(): Promise<Project[]> {
  const { data, error } = await supabase
    .from('projects')
    .select('*, categories!projects_category_id_fkey(name, slug)')
    .eq('published', true)
    .order('sort_order', { ascending: true });
  if (error) throw error;
  return (data || []).map((p: any) => ({
    ...p,
    category_name: p.categories?.name,
    category_slug: p.categories?.slug,
  })) as Project[];
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  const { data, error } = await supabase
    .from('projects')
    .select('*, categories!projects_category_id_fkey(name, slug)')
    .eq('slug', slug)
    .eq('published', true)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return {
    ...data,
    category_name: data.categories?.name,
    category_slug: data.categories?.slug,
  } as Project;
}

export async function getProjectImages(projectId: string): Promise<ProjectImage[]> {
  const { data, error } = await supabase
    .from('project_images')
    .select('*')
    .eq('project_id', projectId)
    .order('sort_order', { ascending: true });
  if (error) throw error;
  return data as ProjectImage[];
}

export async function getProjectMilestones(projectId: string): Promise<ProjectMilestone[]> {
  const { data, error } = await supabase
    .from('project_milestones')
    .select('*')
    .eq('project_id', projectId)
    .order('sort_order', { ascending: true });
  if (error) throw error;
  return data as ProjectMilestone[];
}

export async function getTeamMembers(): Promise<TeamMember[]> {
  const { data, error } = await supabase
    .from('team_members')
    .select('*')
    .eq('published', true)
    .order('sort_order', { ascending: true });
  if (error) throw error;
  return data as TeamMember[];
}

export async function getTestimonials(): Promise<Testimonial[]> {
  const { data, error } = await supabase
    .from('testimonials')
    .select('*')
    .eq('published', true)
    .order('sort_order', { ascending: true });
  if (error) throw error;
  return data as Testimonial[];
}

export async function getBlogPosts(): Promise<BlogPost[]> {
  const { data, error } = await supabase
    .from('blog_posts')
    .select('*, categories!blog_posts_category_id_fkey(name)')
    .eq('published', true)
    .order('published_at', { ascending: false });
  if (error) throw error;
  return (data || []).map((p: any) => ({
    ...p,
    category_name: p.categories?.name,
  })) as BlogPost[];
}

export async function getBlogPostBySlug(slug: string): Promise<BlogPost | null> {
  const { data, error } = await supabase
    .from('blog_posts')
    .select('*, categories!blog_posts_category_id_fkey(name)')
    .eq('slug', slug)
    .eq('published', true)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return { ...data, category_name: data.categories?.name } as BlogPost;
}

export async function getGalleryItems(): Promise<GalleryItem[]> {
  const { data, error } = await supabase
    .from('gallery_items')
    .select('*')
    .eq('published', true)
    .order('sort_order', { ascending: true });
  if (error) throw error;
  return data as GalleryItem[];
}

export async function getCareers(): Promise<Career[]> {
  const { data, error } = await supabase
    .from('careers')
    .select('*')
    .eq('published', true)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data as Career[];
}

export async function getCareerBySlug(slug: string): Promise<Career | null> {
  const { data, error } = await supabase
    .from('careers')
    .select('*')
    .eq('slug', slug)
    .eq('published', true)
    .maybeSingle();
  if (error) throw error;
  return data as Career | null;
}

export async function getFaqEntries(): Promise<FaqEntry[]> {
  const { data, error } = await supabase
    .from('faq_entries')
    .select('*')
    .eq('published', true)
    .order('sort_order', { ascending: true });
  if (error) throw error;
  return data as FaqEntry[];
}

export async function getCategories(type?: string): Promise<Category[]> {
  let q = supabase.from('categories').select('*');
  if (type) q = q.eq('type', type);
  const { data, error } = await q.order('name', { ascending: true });
  if (error) throw error;
  return data as Category[];
}

export async function submitContactMessage(input: {
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  message: string;
}): Promise<void> {
  const { error } = await supabase.from('contact_messages').insert(input);
  if (error) throw error;
}

export async function submitQuoteRequest(input: {
  name: string;
  email: string;
  phone?: string;
  company?: string;
  project_type: string;
  budget_range?: string;
  project_location?: string;
  project_description: string;
  preferred_contact?: 'email' | 'phone' | 'whatsapp';
  timeline?: string;
}): Promise<void> {
  const { error } = await supabase.from('quote_requests').insert(input);
  if (error) throw error;
}

export async function submitJobApplication(input: {
  career_id?: string;
  position: string;
  name: string;
  email: string;
  phone?: string;
  cover_letter?: string;
  resume_url?: string;
}): Promise<void> {
  const { error } = await supabase.from('job_applications').insert(input);
  if (error) throw error;
}

export async function subscribeNewsletter(email: string): Promise<void> {
  const { error } = await supabase.from('newsletter_subscribers').insert({ email });
  if (error) throw error;
}

// ---- Admin functions ----
export async function getContactMessages(): Promise<ContactMessage[]> {
  const { data, error } = await supabase
    .from('contact_messages')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data as ContactMessage[];
}

export async function getJobApplications(): Promise<JobApplication[]> {
  const { data, error } = await supabase
    .from('job_applications')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data as JobApplication[];
}

export async function getNewsletterSubscribers(): Promise<NewsletterSubscriber[]> {
  const { data, error } = await supabase
    .from('newsletter_subscribers')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data as NewsletterSubscriber[];
}

export async function getAdminUsers(): Promise<AdminUser[]> {
  const { data, error } = await supabase
    .from('admin_users')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data as AdminUser[];
}

// ---- Properties / Real Estate ----
export async function getProperties(): Promise<Property[]> {
  const { data, error } = await supabase
    .from('properties')
    .select('*, agents!properties_agent_id_fkey(*)')
    .eq('published', true)
    .order('sort_order', { ascending: true });
  if (error) throw error;
  return (data || []).map((p: any) => ({ ...p, agent: p.agents })) as Property[];
}

export async function getPropertyBySlug(slug: string): Promise<Property | null> {
  const { data, error } = await supabase
    .from('properties')
    .select('*, agents!properties_agent_id_fkey(*)')
    .eq('slug', slug)
    .eq('published', true)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return { ...data, agent: data.agents } as Property;
}

export async function getPropertyImages(propertyId: string): Promise<PropertyImage[]> {
  const { data, error } = await supabase
    .from('property_images')
    .select('*')
    .eq('property_id', propertyId)
    .order('sort_order', { ascending: true });
  if (error) throw error;
  return data as PropertyImage[];
}

export async function getAgents(): Promise<Agent[]> {
  const { data, error } = await supabase
    .from('agents')
    .select('*')
    .eq('published', true)
    .order('sort_order', { ascending: true });
  if (error) throw error;
  return data as Agent[];
}
