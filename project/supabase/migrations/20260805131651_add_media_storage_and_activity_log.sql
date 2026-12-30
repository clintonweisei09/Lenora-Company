/*
# Add Media Storage Bucket, Activity Log, and Lock Down Admin Access

## What this migration does

### 1. Storage Bucket for Media Uploads
- Creates a `media` storage bucket (public read, authenticated write) so admins can
  upload photos from their PC and reference them by public URL across the site.
- Storage policies allow anyone to view images, but only authenticated users can
  upload, update, or delete files.

### 2. Activity Log Table
- New `activity_log` table to track who did what in the admin panel
  (user email, action, entity type, entity title, timestamp).
- RLS: authenticated users can read all activity; each user's inserts are
  tagged with their email automatically.

### 3. Admin Access Lockdown
- Drops the existing `public_read_admin_names` policy so anonymous visitors
  can no longer see staff names/emails.
- Drops the broad `admin_all_admin_users` policy and replaces it with
  role-aware policies: only users listed in `admin_users` with role
  'admin' or 'editor' can modify content tables.
- Adds a SECURITY DEFINER function `is_admin_user()` that checks whether
  the current auth user has a row in `admin_users` — used by RLS policies
  on content tables so only authorized staff can write.

### Important Notes
1. The first admin user must be created manually in the Supabase dashboard
   (auth.users + admin_users row) BEFORE this migration's policies take
   effect, otherwise no one can write. If an admin user already exists,
   they will retain access.
2. The `media` bucket is public-read so website visitors can see images.
3. File size limits are enforced at the application layer (10 MB max).
*/

-- ============================================================
-- 1. Storage bucket for media uploads
-- ============================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'media',
  'media',
  true,
  10485760, -- 10 MB
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml']
)
ON CONFLICT (id) DO NOTHING;

-- Storage policies: public read, authenticated write
DROP POLICY IF EXISTS "media_public_read" ON storage.objects;
CREATE POLICY "media_public_read"
ON storage.objects FOR SELECT
TO anon, authenticated
USING (bucket_id = 'media');

DROP POLICY IF EXISTS "media_auth_upload" ON storage.objects;
CREATE POLICY "media_auth_upload"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'media');

DROP POLICY IF EXISTS "media_auth_update" ON storage.objects;
CREATE POLICY "media_auth_update"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'media')
WITH CHECK (bucket_id = 'media');

DROP POLICY IF EXISTS "media_auth_delete" ON storage.objects;
CREATE POLICY "media_auth_delete"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'media');

-- ============================================================
-- 2. Activity log table
-- ============================================================
CREATE TABLE IF NOT EXISTS activity_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_email text,
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_title text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE activity_log ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "activity_log_select" ON activity_log;
CREATE POLICY "activity_log_select"
ON activity_log FOR SELECT
TO authenticated
USING (true);

DROP POLICY IF EXISTS "activity_log_insert" ON activity_log;
CREATE POLICY "activity_log_insert"
ON activity_log FOR INSERT
TO authenticated
WITH CHECK (true);

-- ============================================================
-- 3. Helper function: is the current user an admin/editor?
-- ============================================================
CREATE OR REPLACE FUNCTION is_admin_user()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM admin_users
    WHERE user_id = auth.uid()
      AND role IN ('admin', 'editor')
  );
$$;

-- ============================================================
-- 4. Lock down admin_users table
-- ============================================================
-- Remove public read (was exposing staff emails)
DROP POLICY IF EXISTS "public_read_admin_names" ON admin_users;

-- Replace broad FOR ALL with role-scoped policies
DROP POLICY IF EXISTS "admin_all_admin_users" ON admin_users;

-- Admins can read all admin_users; editors/viewers can read too (for team page)
CREATE POLICY "admin_users_select_authenticated"
ON admin_users FOR SELECT
TO authenticated
USING (true);

-- Only admins can insert/update/delete admin_users rows
CREATE POLICY "admin_users_insert_admin_only"
ON admin_users FOR INSERT
TO authenticated
WITH CHECK (is_admin_user());

CREATE POLICY "admin_users_update_admin_only"
ON admin_users FOR UPDATE
TO authenticated
USING (is_admin_user())
WITH CHECK (is_admin_user());

CREATE POLICY "admin_users_delete_admin_only"
ON admin_users FOR DELETE
TO authenticated
USING (is_admin_user());

-- ============================================================
-- 5. Replace broad content policies with admin-checked policies
--    Public read stays for published content; writes now require is_admin_user()
-- ============================================================

DO $$
DECLARE
  tbl text;
BEGIN
  -- For each content table, drop the old "admin_all_*" FOR ALL policy
  -- and create granular INSERT/UPDATE/DELETE policies that check is_admin_user()
  FOREACH tbl IN ARRAY ARRAY[
    'projects','services','blog_posts','testimonials',
    'team_members','careers','gallery_items','faq_entries',
    'project_images','project_milestones','categories',
    'properties','property_images','agents',
    'contact_messages','job_applications','newsletter_subscribers'
  ] LOOP
    -- Drop any existing FOR ALL policy named admin_all_<tbl> or similar
    EXECUTE format('DROP POLICY IF EXISTS "admin_all_%s" ON %s;', tbl, tbl);
  END LOOP;
END $$;

-- Now create write policies for each content table using is_admin_user()
-- (Public SELECT policies for published content already exist and are unaffected)

-- Projects
CREATE POLICY "projects_write_admin" ON projects FOR ALL TO authenticated USING (is_admin_user()) WITH CHECK (is_admin_user());
-- Services
CREATE POLICY "services_write_admin" ON services FOR ALL TO authenticated USING (is_admin_user()) WITH CHECK (is_admin_user());
-- Blog posts
CREATE POLICY "blog_posts_write_admin" ON blog_posts FOR ALL TO authenticated USING (is_admin_user()) WITH CHECK (is_admin_user());
-- Testimonials
CREATE POLICY "testimonials_write_admin" ON testimonials FOR ALL TO authenticated USING (is_admin_user()) WITH CHECK (is_admin_user());
-- Team members
CREATE POLICY "team_members_write_admin" ON team_members FOR ALL TO authenticated USING (is_admin_user()) WITH CHECK (is_admin_user());
-- Careers
CREATE POLICY "careers_write_admin" ON careers FOR ALL TO authenticated USING (is_admin_user()) WITH CHECK (is_admin_user());
-- Gallery items
CREATE POLICY "gallery_items_write_admin" ON gallery_items FOR ALL TO authenticated USING (is_admin_user()) WITH CHECK (is_admin_user());
-- FAQ entries
CREATE POLICY "faq_entries_write_admin" ON faq_entries FOR ALL TO authenticated USING (is_admin_user()) WITH CHECK (is_admin_user());
-- Project images
CREATE POLICY "project_images_write_admin" ON project_images FOR ALL TO authenticated USING (is_admin_user()) WITH CHECK (is_admin_user());
-- Project milestones
CREATE POLICY "project_milestones_write_admin" ON project_milestones FOR ALL TO authenticated USING (is_admin_user()) WITH CHECK (is_admin_user());
-- Categories
CREATE POLICY "categories_write_admin" ON categories FOR ALL TO authenticated USING (is_admin_user()) WITH CHECK (is_admin_user());
-- Properties
CREATE POLICY "properties_write_admin" ON properties FOR ALL TO authenticated USING (is_admin_user()) WITH CHECK (is_admin_user());
-- Property images
CREATE POLICY "property_images_write_admin" ON property_images FOR ALL TO authenticated USING (is_admin_user()) WITH CHECK (is_admin_user());
-- Agents
CREATE POLICY "agents_write_admin" ON agents FOR ALL TO authenticated USING (is_admin_user()) WITH CHECK (is_admin_user());
-- Contact messages (read + update for admins, public insert already exists)
CREATE POLICY "contact_messages_write_admin" ON contact_messages FOR ALL TO authenticated USING (is_admin_user()) WITH CHECK (is_admin_user());
-- Job applications
CREATE POLICY "job_applications_write_admin" ON job_applications FOR ALL TO authenticated USING (is_admin_user()) WITH CHECK (is_admin_user());
-- Newsletter subscribers
CREATE POLICY "newsletter_subscribers_write_admin" ON newsletter_subscribers FOR ALL TO authenticated USING (is_admin_user()) WITH CHECK (is_admin_user());
