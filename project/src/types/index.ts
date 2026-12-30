export type ProjectStatus = 'completed' | 'ongoing' | 'upcoming';

export interface Service {
  id: string;
  title: string;
  slug: string;
  icon: string;
  short_description: string;
  description: string;
  features: string[];
  benefits: string[];
  image_url: string;
  gallery_urls: string[];
  sort_order: number;
}

export interface Project {
  id: string;
  title: string;
  slug: string;
  category_id: string | null;
  category_name?: string;
  category_slug?: string;
  client: string | null;
  location: string | null;
  budget: string | null;
  start_date: string | null;
  completion_date: string | null;
  status: ProjectStatus;
  progress: number;
  description: string | null;
  technologies: string[];
  cover_image: string | null;
  featured: boolean;
}

export interface ProjectImage {
  id: string;
  project_id: string;
  url: string;
  caption: string | null;
  is_before: boolean;
  is_after: boolean;
}

export interface ProjectMilestone {
  id: string;
  project_id: string;
  title: string;
  description: string | null;
  target_date: string | null;
  completed: boolean;
  completed_date: string | null;
  sort_order: number;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  bio: string | null;
  photo_url: string | null;
  linkedin_url: string | null;
  email: string | null;
  phone: string | null;
  sort_order: number;
}

export interface Testimonial {
  id: string;
  client_name: string;
  company: string | null;
  role: string | null;
  photo_url: string | null;
  rating: number;
  testimonial: string;
  sort_order: number;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string | null;
  cover_image: string | null;
  author: string | null;
  tags: string[];
  published_at: string;
  category_name?: string;
}

export interface GalleryItem {
  id: string;
  title: string | null;
  image_url: string;
  category: string;
  sort_order: number;
}

export interface Career {
  id: string;
  position: string;
  slug: string;
  department: string | null;
  location: string | null;
  type: string;
  experience: string | null;
  salary: string | null;
  description: string | null;
  requirements: string[];
}

export interface FaqEntry {
  id: string;
  question: string;
  answer: string;
  category: string;
  sort_order: number;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  type: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string | null;
  message: string;
  handled: boolean;
  created_at: string;
}

export interface JobApplication {
  id: string;
  career_id: string | null;
  position: string;
  name: string;
  email: string;
  phone: string | null;
  cover_letter: string | null;
  resume_url: string | null;
  created_at: string;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  created_at: string;
}

export interface AdminUser {
  id: string;
  user_id: string | null;
  full_name: string;
  email: string;
  role: 'admin' | 'editor' | 'viewer';
  created_at?: string;
}

export type PropertyStatus = 'for-sale' | 'sold' | 'under-offer';
export type PropertyType = 'house' | 'apartment' | 'villa' | 'townhouse' | 'plot';

export interface Agent {
  id: string;
  name: string;
  slug: string;
  title: string | null;
  photo_url: string | null;
  phone: string | null;
  email: string | null;
  whatsapp: string | null;
  bio: string | null;
  sort_order: number;
}

export interface Property {
  id: string;
  title: string;
  slug: string;
  type: PropertyType;
  status: PropertyStatus;
  price: number | null;
  location: string | null;
  bedrooms: number | null;
  bathrooms: number | null;
  area_sqm: number | null;
  garages: number | null;
  plot_size: string | null;
  description: string | null;
  features: string[];
  cover_image: string | null;
  agent_id: string | null;
  agent?: Agent | null;
  featured: boolean;
  sort_order: number;
}

export interface PropertyImage {
  id: string;
  property_id: string;
  url: string;
  caption: string | null;
  sort_order: number;
}

export type QuoteStatus = 'new' | 'contacted' | 'quoted' | 'awarded' | 'declined';

export interface QuoteRequest {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  project_type: string;
  budget_range: string | null;
  project_location: string | null;
  project_description: string;
  preferred_contact: 'email' | 'phone' | 'whatsapp';
  timeline: string | null;
  status: QuoteStatus;
  created_at: string;
}
