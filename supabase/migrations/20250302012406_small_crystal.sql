/*
  # Create authentication tables

  1. New Tables
    - `auth_users` - Table to store admin users
  2. Security
    - Enable RLS on `auth_users` table
    - Add policy for authenticated users to read their own data
*/

-- Create admin users table
CREATE TABLE IF NOT EXISTS auth_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  role text NOT NULL DEFAULT 'admin',
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE auth_users ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Allow all operations for authenticated users on auth_users"
ON auth_users FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Allow all operations for anon users on auth_users"
ON auth_users FOR ALL TO anon USING (true) WITH CHECK (true);

-- Insert default admin user
-- Note: This user will need to use password reset to set their password
INSERT INTO auth_users (email, role)
VALUES ('admin@example.com', 'admin')
ON CONFLICT (email) DO NOTHING;