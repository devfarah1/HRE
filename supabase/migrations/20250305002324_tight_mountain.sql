/*
  # Add User Roles System

  1. New Tables
    - `user_roles`
      - `id` (uuid, primary key)
      - `name` (text) - اسم الدور
      - `description` (text) - وصف الدور
      - `permissions` (jsonb) - الصلاحيات
      - `created_at` (timestamp)

    - `user_role_assignments`
      - `user_id` (uuid) - معرف المستخدم
      - `role_id` (uuid) - معرف الدور
      - `assigned_at` (timestamp)

  2. Security
    - Enable RLS on both tables
    - Add policies for authenticated users
*/

-- Create user roles table
CREATE TABLE IF NOT EXISTS user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  description text,
  permissions jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

-- Create user role assignments table
CREATE TABLE IF NOT EXISTS user_role_assignments (
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  role_id uuid REFERENCES user_roles(id) ON DELETE CASCADE,
  assigned_at timestamptz DEFAULT now(),
  PRIMARY KEY (user_id, role_id)
);

-- Enable RLS
ALTER TABLE user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_role_assignments ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Allow all operations for authenticated users on user_roles"
ON user_roles FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Allow all operations for authenticated users on user_role_assignments"
ON user_role_assignments FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Insert default roles
INSERT INTO user_roles (name, description, permissions) VALUES
  ('super_admin', 'مدير النظام الرئيسي', '{
    "users": ["create", "read", "update", "delete"],
    "roles": ["create", "read", "update", "delete"],
    "courses": ["create", "read", "update", "delete"],
    "students": ["create", "read", "update", "delete"],
    "instructors": ["create", "read", "update", "delete"],
    "payments": ["create", "read", "update", "delete"],
    "reports": ["create", "read"]
  }'),
  ('admin', 'مدير النظام', '{
    "users": ["read"],
    "roles": ["read"],
    "courses": ["create", "read", "update"],
    "students": ["create", "read", "update"],
    "instructors": ["create", "read", "update"],
    "payments": ["create", "read"],
    "reports": ["read"]
  }'),
  ('manager', 'مدير', '{
    "courses": ["read", "update"],
    "students": ["read", "update"],
    "instructors": ["read"],
    "payments": ["read"],
    "reports": ["read"]
  }')
ON CONFLICT (name) DO NOTHING;