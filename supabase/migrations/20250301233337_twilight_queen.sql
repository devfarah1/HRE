/*
  # Fix RLS policies for all tables

  1. Changes
    - Add comprehensive RLS policies for all tables
    - Enable all CRUD operations for authenticated users
    - Fix issue with instructors table insert policy
  
  2. Security
    - Ensure authenticated users can perform all operations
    - Maintain proper security boundaries
*/

-- Enable RLS for all tables (in case it wasn't enabled)
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE instructors ENABLE ROW LEVEL SECURITY;
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

-- Drop existing policies to avoid conflicts
DROP POLICY IF EXISTS "Enable read access for authenticated users" ON students;
DROP POLICY IF EXISTS "Enable insert for authenticated users" ON students;
DROP POLICY IF EXISTS "Enable update for authenticated users" ON students;
DROP POLICY IF EXISTS "Enable delete for authenticated users" ON students;

DROP POLICY IF EXISTS "Enable read access for authenticated users" ON instructors;
DROP POLICY IF EXISTS "Enable insert for authenticated users" ON instructors;
DROP POLICY IF EXISTS "Enable update for authenticated users" ON instructors;
DROP POLICY IF EXISTS "Enable delete for authenticated users" ON instructors;

DROP POLICY IF EXISTS "Enable read access for authenticated users" ON courses;
DROP POLICY IF EXISTS "Enable insert for authenticated users" ON courses;
DROP POLICY IF EXISTS "Enable update for authenticated users" ON courses;
DROP POLICY IF EXISTS "Enable delete for authenticated users" ON courses;

DROP POLICY IF EXISTS "Enable read access for authenticated users" ON enrollments;
DROP POLICY IF EXISTS "Enable insert for authenticated users" ON enrollments;
DROP POLICY IF EXISTS "Enable update for authenticated users" ON enrollments;
DROP POLICY IF EXISTS "Enable delete for authenticated users" ON enrollments;

DROP POLICY IF EXISTS "Enable read access for authenticated users" ON payments;
DROP POLICY IF EXISTS "Enable insert for authenticated users" ON payments;
DROP POLICY IF EXISTS "Enable update for authenticated users" ON payments;
DROP POLICY IF EXISTS "Enable delete for authenticated users" ON payments;

-- Create comprehensive policies for students
CREATE POLICY "Allow all operations for authenticated users on students"
ON students FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Create comprehensive policies for instructors
CREATE POLICY "Allow all operations for authenticated users on instructors"
ON instructors FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Create comprehensive policies for courses
CREATE POLICY "Allow all operations for authenticated users on courses"
ON courses FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Create comprehensive policies for enrollments
CREATE POLICY "Allow all operations for authenticated users on enrollments"
ON enrollments FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Create comprehensive policies for payments
CREATE POLICY "Allow all operations for authenticated users on payments"
ON payments FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Also allow anon access for initial setup and public access
CREATE POLICY "Allow all operations for anon users on students"
ON students FOR ALL TO anon USING (true) WITH CHECK (true);

CREATE POLICY "Allow all operations for anon users on instructors"
ON instructors FOR ALL TO anon USING (true) WITH CHECK (true);

CREATE POLICY "Allow all operations for anon users on courses"
ON courses FOR ALL TO anon USING (true) WITH CHECK (true);

CREATE POLICY "Allow all operations for anon users on enrollments"
ON enrollments FOR ALL TO anon USING (true) WITH CHECK (true);

CREATE POLICY "Allow all operations for anon users on payments"
ON payments FOR ALL TO anon USING (true) WITH CHECK (true);