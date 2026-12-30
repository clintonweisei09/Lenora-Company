export type ProjectStatus = 'completed' | 'ongoing' | 'upcoming';
export type AdminRole = 'admin' | 'editor' | 'viewer';
export type PropertyStatus = 'for-sale' | 'for-rent' | 'sold' | 'rented' | 'under-offer';
export type PropertyType = 'house' | 'apartment' | 'villa' | 'townhouse' | 'plot';
export type PropertyListingType = 'buy' | 'rent' | 'land';
export type PropertyRentPeriod = '' | 'month' | 'year';
export type QuoteStatus = 'new' | 'contacted' | 'quoted' | 'awarded' | 'declined';
export type ApplicationStatus = 'new' | 'reviewing' | 'shortlisted' | 'rejected';

export interface StatItem {
  value: number;
  suffix: string;
  label: string;
}

export interface ProcessStep {
  step: string;
  title: string;
  description: string;
}

export interface SiteSettings {
  company_name: string;
  tagline: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  address_short: string;
  hours: string;
  office_lat: number | null;
  office_lng: number | null;
  linkedin_url: string;
  twitter_url: string;
  facebook_url: string;
  instagram_url: string;
  stats: StatItem[];
  about_eyebrow: string;
  about_title: string;
  about_paragraphs: string[];
  about_mission: string;
  about_vision: string;
  services_process: ProcessStep[];
  home_cta_title: string;
  home_cta_subtitle: string;
  home_cta_image: string;
  home_cta_primary_label: string;
  home_cta_primary_link: string;
  home_cta_secondary_label: string;
  home_cta_secondary_link: string;
  updatedAt?: string;
}

export interface HomeSectionImage {
  url: string;
  title: string;
}

export interface HomeSection {
  id: string;
  section_key: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  icon: string;
  link: string;
  link_label: string;
  images: HomeSectionImage[];
  sort_order: number;
}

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
  published?: boolean;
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
  sort_order?: number;
  published?: boolean;
}

export interface ProjectImage {
  id: string;
  project_id: string;
  url: string;
  caption: string | null;
  is_before: boolean;
  is_after: boolean;
  sort_order?: number;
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
  published?: boolean;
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
  published?: boolean;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string | null;
  cover_image: string | null;
  author: string | null;
  category_id?: string | null;
  category_name?: string;
  tags: string[];
  published_at: string;
  published?: boolean;
}

export interface GalleryItem {
  id: string;
  title: string | null;
  image_url: string;
  category: string;
  category_id?: string | null;
  sort_order: number;
  published?: boolean;
}

export interface Career {
  id: string;
  position: string;
  slug: string;
  department: string | null;
  location: string | null;
  type: 'Full-time' | 'Part-time' | 'Contract' | 'Internship';
  experience: string | null;
  salary: string | null;
  description: string | null;
  requirements: string[];
  published?: boolean;
}

export interface FaqEntry {
  id: string;
  question: string;
  answer: string;
  category: string;
  sort_order: number;
  published?: boolean;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  type: 'project' | 'gallery' | 'blog' | 'service';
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
  status: ApplicationStatus;
  created_at: string;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  created_at: string;
}

export interface AdminUser {
  id: string;
  full_name: string;
  email: string;
  role: AdminRole;
  active: boolean;
  invitedByUid: string;
  created_at?: string;
}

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
  published?: boolean;
}

export interface Property {
  id: string;
  title: string;
  slug: string;
  type: PropertyType;
  listing_type?: PropertyListingType;
  status: PropertyStatus;
  price: number | null;
  rent_period?: PropertyRentPeriod;
  location: string | null;
  latitude: number | null;
  longitude: number | null;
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
  published?: boolean;
}

export interface PropertyImage {
  id: string;
  property_id: string;
  url: string;
  caption: string | null;
  sort_order: number;
}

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

export interface ActivityLogEntry {
  id: string;
  user_email: string;
  user_uid: string;
  action: string;
  entity_type: string;
  entity_title: string | null;
  created_at: string;
}
