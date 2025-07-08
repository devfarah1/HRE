/*
  # Fix auth_users table schema

  1. Changes
    - Drop existing auth_users table
    - Recreate with proper structure and constraints
    - Add RLS policies
  
  2. Security
    - Enable RLS
    - Add appropriate policies
*/

-- Drop existing table
DROP TABLE IF EXISTS auth_users CASCADE;

-- Create auth_users table with proper structure
CREATE TABLE auth_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  role text NOT NULL DEFAULT 'user',
  permissions jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE auth_users ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Allow all operations for authenticated users on auth_users"
ON auth_users FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Allow all operations for anon users on auth_users"
ON auth_users FOR ALL TO anon USING (true) WITH CHECK (true);

-- Create updated_at trigger function if it doesn't exist
CREATE OR REPLACE FUNCTION handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for updated_at
CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON auth_users
  FOR EACH ROW
  EXECUTE FUNCTION handle_updated_at();

-- Insert default admin user if not exists
INSERT INTO auth_users (email, role, permissions)
VALUES (
  'admin@khadamatcom.com',
  'admin',
  '{
    "users": ["create", "read", "update", "delete"],
    "roles": ["create", "read", "update", "delete"],
    "courses": ["create", "read", "update", "delete"],
    "students": ["create", "read", "update", "delete"],
    "instructors": ["create", "read", "update", "delete"],
    "payments": ["create", "read", "update", "delete"],
    "reports": ["create", "read"]
  }'::jsonb
)
ON CONFLICT (email) DO NOTHING;