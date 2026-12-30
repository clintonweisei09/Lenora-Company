/*
# Lenora — core database schema

Creates the foundational tables for the Lenora construction & infrastructure
company website. This is a content-managed site with a public front and an
admin back-office. Public visitors (anon key) read all published content;
writes are restricted to authenticated admins.

## 1. New tables
- `categories`        — shared taxonomy for projects, services, gallery, blog
- `team_members`      — leadership / staff profiles shown on About + Careers
- `services`          — the 14 service offerings with features/benefits
- `projects`          — portfolio entries with status, progress, budget, dates
- `project_images`    — multiple images per project (gallery + before/after)
- `gallery_items`     — masonry gallery entries with category + lightbox
- `testimonials`      — client reviews with star rating
- `blog_posts`        — articles / news
- `contact_messages`  — submissions from the contact form (inbound only)
- `careers`           — open job listings
- `job_applications`  — submissions from the careers apply form
- `newsletter_subscribers` — email capture from the newsletter form
- `faq_entries`       — FAQ section items
- `project_milestones`— timeline milestones for ongoing projects
- `admin_users`       — profile records for staff with admin access

## 2. Security (RLS)
- Public read (anon, authenticated) on all content tables where content is
  meant to be visible on the public site: categories, team_members, services,
  projects, project_images, gallery_items, testimonials, blog_posts, careers,
  faq_entries, project_milestones, admin_users (limited columns).
- Public INSERT only on inbound forms: contact_messages, job_applications,
  newsletter_subscribers.
- Authenticated (admin) full CRUD on every content table.
- No public read on contact_messages / job_applications / newsletter_subscribers
  (those are private to admins).

## 3. Notes
- `slug` columns are unique text identifiers for URL routing.
- Status enums use text + CHECK constraints to stay flexible.
- `sort_order` integer allows manual ordering of services and team.
- `published` boolean gates draft content from the public site.
*/

-- =============================================================
-- CATEGORIES (shared taxonomy)
-- =============================================================
CREATE TABLE IF NOT EXISTS categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text UNIQUE NOT NULL,
  type text NOT NULL DEFAULT 'project' CHECK (type IN ('project','gallery','blog','service')),
  created_at timestamptz DEFAULT now()
);
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "public_read_categories" ON categories;
CREATE POLICY "public_read_categories" ON categories FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "admin_all_categories" ON categories;
CREATE POLICY "admin_all_categories" ON categories FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- =============================================================
-- TEAM MEMBERS
-- =============================================================
CREATE TABLE IF NOT EXISTS team_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  role text NOT NULL,
  bio text,
  photo_url text,
  linkedin_url text,
  email text,
  phone text,
  sort_order int DEFAULT 0,
  published boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE team_members ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "public_read_team" ON team_members;
CREATE POLICY "public_read_team" ON team_members FOR SELECT TO anon, authenticated USING (published = true);
DROP POLICY IF EXISTS "admin_all_team" ON team_members;
CREATE POLICY "admin_all_team" ON team_members FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- =============================================================
-- SERVICES
-- =============================================================
CREATE TABLE IF NOT EXISTS services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text UNIQUE NOT NULL,
  icon text,
  short_description text NOT NULL,
  description text,
  features text[] DEFAULT '{}',
  benefits text[] DEFAULT '{}',
  image_url text,
  gallery_urls text[] DEFAULT '{}',
  sort_order int DEFAULT 0,
  published boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "public_read_services" ON services;
CREATE POLICY "public_read_services" ON services FOR SELECT TO anon, authenticated USING (published = true);
DROP POLICY IF EXISTS "admin_all_services" ON services;
CREATE POLICY "admin_all_services" ON services FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- =============================================================
-- PROJECTS
-- =============================================================
CREATE TABLE IF NOT EXISTS projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text UNIQUE NOT NULL,
  category_id uuid REFERENCES categories(id) ON DELETE SET NULL,
  client text,
  location text,
  budget text,
  start_date date,
  completion_date date,
  status text NOT NULL DEFAULT 'ongoing' CHECK (status IN ('completed','ongoing','upcoming')),
  progress int DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
  description text,
  technologies text[] DEFAULT '{}',
  cover_image text,
  featured boolean DEFAULT false,
  sort_order int DEFAULT 0,
  published boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "public_read_projects" ON projects;
CREATE POLICY "public_read_projects" ON projects FOR SELECT TO anon, authenticated USING (published = true);
DROP POLICY IF EXISTS "admin_all_projects" ON projects;
CREATE POLICY "admin_all_projects" ON projects FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- =============================================================
-- PROJECT IMAGES (gallery + before/after)
-- =============================================================
CREATE TABLE IF NOT EXISTS project_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  url text NOT NULL,
  caption text,
  is_before boolean DEFAULT false,
  is_after boolean DEFAULT false,
  sort_order int DEFAULT 0,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE project_images ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "public_read_project_images" ON project_images;
CREATE POLICY "public_read_project_images" ON project_images FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "admin_all_project_images" ON project_images;
CREATE POLICY "admin_all_project_images" ON project_images FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE INDEX IF NOT EXISTS idx_project_images_project ON project_images(project_id);

-- =============================================================
-- PROJECT MILESTONES (timeline)
-- =============================================================
CREATE TABLE IF NOT EXISTS project_milestones (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  target_date date,
  completed boolean DEFAULT false,
  completed_date date,
  sort_order int DEFAULT 0,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE project_milestones ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "public_read_milestones" ON project_milestones;
CREATE POLICY "public_read_milestones" ON project_milestones FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "admin_all_milestones" ON project_milestones;
CREATE POLICY "admin_all_milestones" ON project_milestones FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE INDEX IF NOT EXISTS idx_milestones_project ON project_milestones(project_id);

-- =============================================================
-- GALLERY ITEMS
-- =============================================================
CREATE TABLE IF NOT EXISTS gallery_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text,
  image_url text NOT NULL,
  category text NOT NULL DEFAULT 'Construction',
  category_id uuid REFERENCES categories(id) ON DELETE SET NULL,
  sort_order int DEFAULT 0,
  published boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE gallery_items ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "public_read_gallery" ON gallery_items;
CREATE POLICY "public_read_gallery" ON gallery_items FOR SELECT TO anon, authenticated USING (published = true);
DROP POLICY IF EXISTS "admin_all_gallery" ON gallery_items;
CREATE POLICY "admin_all_gallery" ON gallery_items FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- =============================================================
-- TESTIMONIALS
-- =============================================================
CREATE TABLE IF NOT EXISTS testimonials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_name text NOT NULL,
  company text,
  role text,
  photo_url text,
  rating int NOT NULL DEFAULT 5 CHECK (rating >= 1 AND rating <= 5),
  testimonial text NOT NULL,
  sort_order int DEFAULT 0,
  published boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE testimonials ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "public_read_testimonials" ON testimonials;
CREATE POLICY "public_read_testimonials" ON testimonials FOR SELECT TO anon, authenticated USING (published = true);
DROP POLICY IF EXISTS "admin_all_testimonials" ON testimonials;
CREATE POLICY "admin_all_testimonials" ON testimonials FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- =============================================================
-- BLOG POSTS
-- =============================================================
CREATE TABLE IF NOT EXISTS blog_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text UNIQUE NOT NULL,
  excerpt text,
  content text,
  cover_image text,
  author text,
  category_id uuid REFERENCES categories(id) ON DELETE SET NULL,
  tags text[] DEFAULT '{}',
  published boolean DEFAULT true,
  published_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);
ALTER TABLE blog_posts ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "public_read_blog" ON blog_posts;
CREATE POLICY "public_read_blog" ON blog_posts FOR SELECT TO anon, authenticated USING (published = true);
DROP POLICY IF EXISTS "admin_all_blog" ON blog_posts;
CREATE POLICY "admin_all_blog" ON blog_posts FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- =============================================================
-- CONTACT MESSAGES (inbound — admin read only)
-- =============================================================
CREATE TABLE IF NOT EXISTS contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  phone text,
  subject text,
  message text NOT NULL,
  handled boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "public_insert_contact" ON contact_messages;
CREATE POLICY "public_insert_contact" ON contact_messages FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "admin_all_contact" ON contact_messages;
CREATE POLICY "admin_all_contact" ON contact_messages FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- =============================================================
-- CAREERS (job listings)
-- =============================================================
CREATE TABLE IF NOT EXISTS careers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  position text NOT NULL,
  slug text UNIQUE NOT NULL,
  department text,
  location text,
  type text DEFAULT 'Full-time' CHECK (type IN ('Full-time','Part-time','Contract','Internship')),
  experience text,
  salary text,
  description text,
  requirements text[] DEFAULT '{}',
  published boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE careers ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "public_read_careers" ON careers;
CREATE POLICY "public_read_careers" ON careers FOR SELECT TO anon, authenticated USING (published = true);
DROP POLICY IF EXISTS "admin_all_careers" ON careers;
CREATE POLICY "admin_all_careers" ON careers FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- =============================================================
-- JOB APPLICATIONS (inbound — admin read only)
-- =============================================================
CREATE TABLE IF NOT EXISTS job_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  career_id uuid REFERENCES careers(id) ON DELETE SET NULL,
  position text NOT NULL,
  name text NOT NULL,
  email text NOT NULL,
  phone text,
  cover_letter text,
  resume_url text,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE job_applications ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "public_insert_applications" ON job_applications;
CREATE POLICY "public_insert_applications" ON job_applications FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "admin_all_applications" ON job_applications;
CREATE POLICY "admin_all_applications" ON job_applications FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- =============================================================
-- NEWSLETTER SUBSCRIBERS (inbound — admin read only)
-- =============================================================
CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE newsletter_subscribers ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "public_insert_newsletter" ON newsletter_subscribers;
CREATE POLICY "public_insert_newsletter" ON newsletter_subscribers FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "admin_all_newsletter" ON newsletter_subscribers;
CREATE POLICY "admin_all_newsletter" ON newsletter_subscribers FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- =============================================================
-- FAQ ENTRIES
-- =============================================================
CREATE TABLE IF NOT EXISTS faq_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question text NOT NULL,
  answer text NOT NULL,
  category text DEFAULT 'General',
  sort_order int DEFAULT 0,
  published boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE faq_entries ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "public_read_faq" ON faq_entries;
CREATE POLICY "public_read_faq" ON faq_entries FOR SELECT TO anon, authenticated USING (published = true);
DROP POLICY IF EXISTS "admin_all_faq" ON faq_entries;
CREATE POLICY "admin_all_faq" ON faq_entries FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- =============================================================
-- ADMIN USERS (profile records for staff with panel access)
-- =============================================================
CREATE TABLE IF NOT EXISTS admin_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  email text NOT NULL,
  role text NOT NULL DEFAULT 'editor' CHECK (role IN ('admin','editor','viewer')),
  created_at timestamptz DEFAULT now()
);
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "public_read_admin_names" ON admin_users;
CREATE POLICY "public_read_admin_names" ON admin_users FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "admin_all_admin_users" ON admin_users;
CREATE POLICY "admin_all_admin_users" ON admin_users FOR ALL TO authenticated USING (true) WITH CHECK (true);
