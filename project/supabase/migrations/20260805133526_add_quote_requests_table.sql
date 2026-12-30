/*
# Add Quote Requests Table

## What this migration does

### 1. New Table: `quote_requests`
- Stores quote requests submitted from the "Request a Quote" page.
- Captures: name, email, phone, company, project type, budget range,
  project location, project description, preferred contact method,
  estimated timeline, and status (new/contacted/quoted/awarded/declined).
- Public can INSERT (anon + authenticated). Admins can read/update/delete.

### 2. Security (RLS)
- Public INSERT: anon + authenticated can submit quote requests.
- Admin SELECT/UPDATE/DELETE: only authenticated admins (via is_admin_user()).
*/

CREATE TABLE IF NOT EXISTS quote_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  phone text,
  company text,
  project_type text NOT NULL,
  budget_range text,
  project_location text,
  project_description text NOT NULL,
  preferred_contact text DEFAULT 'email' CHECK (preferred_contact IN ('email','phone','whatsapp')),
  timeline text,
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new','contacted','quoted','awarded','declined')),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE quote_requests ENABLE ROW LEVEL SECURITY;

-- Public can submit quote requests
DROP POLICY IF EXISTS "public_insert_quote_requests" ON quote_requests;
CREATE POLICY "public_insert_quote_requests"
ON quote_requests FOR INSERT
TO anon, authenticated
WITH CHECK (true);

-- Admins can read, update, delete quote requests
DROP POLICY IF EXISTS "quote_requests_write_admin" ON quote_requests;
CREATE POLICY "quote_requests_write_admin"
ON quote_requests FOR ALL
TO authenticated
USING (is_admin_user())
WITH CHECK (is_admin_user());
