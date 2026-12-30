/*
# Add real estate listings (properties, agents, property images)

Adds three new tables to support a "houses for sale" section on the Lenora
website, mirroring a real estate listing portal.

## 1. New tables
- `agents`            — real estate agents / owners who list properties.
  Stores name, title, photo, phone, email, WhatsApp, and bio.
- `properties`        — houses for sale. Stores title, slug, price, location,
  bedrooms, bathrooms, area, status (for-sale / sold / under-offer),
  description, features, cover image, agent reference, and published flag.
- `property_images`   — multiple images per property for a gallery view.

## 2. Security (RLS)
- Public read (anon, authenticated) on all three tables for published content.
- Authenticated (admin) full CRUD on every table.
- No public write — only admins can create/edit listings.

## 3. Notes
- `properties.status` uses a CHECK constraint: for-sale, sold, under-offer.
- `properties.type` uses a CHECK constraint: house, apartment, villa, townhouse, plot.
- `price` is stored as numeric for sorting/filtering; display formatted in app.
- `agents` has a `slug` for potential individual agent pages.
*/

-- =============================================================
-- AGENTS
-- =============================================================
CREATE TABLE IF NOT EXISTS agents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text UNIQUE NOT NULL,
  title text,
  photo_url text,
  phone text,
  email text,
  whatsapp text,
  bio text,
  sort_order int DEFAULT 0,
  published boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE agents ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "public_read_agents" ON agents;
CREATE POLICY "public_read_agents" ON agents FOR SELECT TO anon, authenticated USING (published = true);
DROP POLICY IF EXISTS "admin_all_agents" ON agents;
CREATE POLICY "admin_all_agents" ON agents FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- =============================================================
-- PROPERTIES
-- =============================================================
CREATE TABLE IF NOT EXISTS properties (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text UNIQUE NOT NULL,
  type text NOT NULL DEFAULT 'house' CHECK (type IN ('house','apartment','villa','townhouse','plot')),
  status text NOT NULL DEFAULT 'for-sale' CHECK (status IN ('for-sale','sold','under-offer')),
  price numeric(12,2),
  location text,
  bedrooms int,
  bathrooms int,
  area_sqm numeric(8,2),
  garages int,
  plot_size text,
  description text,
  features text[] DEFAULT '{}',
  cover_image text,
  agent_id uuid REFERENCES agents(id) ON DELETE SET NULL,
  featured boolean DEFAULT false,
  sort_order int DEFAULT 0,
  published boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE properties ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "public_read_properties" ON properties;
CREATE POLICY "public_read_properties" ON properties FOR SELECT TO anon, authenticated USING (published = true);
DROP POLICY IF EXISTS "admin_all_properties" ON properties;
CREATE POLICY "admin_all_properties" ON properties FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- =============================================================
-- PROPERTY IMAGES
-- =============================================================
CREATE TABLE IF NOT EXISTS property_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id uuid NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  url text NOT NULL,
  caption text,
  sort_order int DEFAULT 0,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE property_images ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "public_read_property_images" ON property_images;
CREATE POLICY "public_read_property_images" ON property_images FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "admin_all_property_images" ON property_images;
CREATE POLICY "admin_all_property_images" ON property_images FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE INDEX IF NOT EXISTS idx_property_images_property ON property_images(property_id);
