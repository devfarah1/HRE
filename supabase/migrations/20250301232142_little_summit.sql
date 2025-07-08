/*
  # Fix RLS policies for all tables

  1. Changes
     - Add INSERT, UPDATE, and DELETE policies for all tables
     - Ensure authenticated users can perform all operations
  
  2. Security
     - Maintain row-level security while allowing proper operations
     - All tables will have appropriate policies for CRUD operations
*/

-- Fix RLS policies for instructors table
CREATE POLICY "Enable insert for authenticated users"
ON instructors FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Enable update for authenticated users"
ON instructors FOR UPDATE TO authenticated USING (true);

CREATE POLICY "Enable delete for authenticated users"
ON instructors FOR DELETE TO authenticated USING (true);

-- Fix RLS policies for courses table
CREATE POLICY "Enable insert for authenticated users"
ON courses FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Enable update for authenticated users"
ON courses FOR UPDATE TO authenticated USING (true);

CREATE POLICY "Enable delete for authenticated users"
ON courses FOR DELETE TO authenticated USING (true);

-- Fix RLS policies for enrollments table
CREATE POLICY "Enable insert for authenticated users"
ON enrollments FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Enable update for authenticated users"
ON enrollments FOR UPDATE TO authenticated USING (true);

CREATE POLICY "Enable delete for authenticated users"
ON enrollments FOR DELETE TO authenticated USING (true);

-- Fix RLS policies for payments table
CREATE POLICY "Enable insert for authenticated users"
ON payments FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Enable update for authenticated users"
ON payments FOR UPDATE TO authenticated USING (true);

CREATE POLICY "Enable delete for authenticated users"
ON payments FOR DELETE TO authenticated USING (true);