/*
  # Add certificates table and relationships

  1. New Tables
    - `certificates`
      - `id` (uuid, primary key)
      - `student_id` (uuid, references students)
      - `course_id` (uuid, references courses)
      - `certificate_number` (text, unique)
      - `issue_date` (date)
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on `certificates` table
    - Add policies for authenticated and anon users
*/

-- Create certificates table
CREATE TABLE IF NOT EXISTS certificates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid REFERENCES students(id) ON DELETE CASCADE,
  course_id uuid REFERENCES courses(id) ON DELETE CASCADE,
  certificate_number text UNIQUE NOT NULL,
  issue_date date NOT NULL DEFAULT CURRENT_DATE,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE certificates ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Allow all operations for authenticated users on certificates"
ON certificates FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Allow all operations for anon users on certificates"
ON certificates FOR ALL TO anon USING (true) WITH CHECK (true);

-- Add some sample certificates
INSERT INTO certificates (student_id, course_id, certificate_number, issue_date)
SELECT 
  e.student_id,
  e.course_id,
  'CERT-' || substr(e.course_id::text, 1, 4) || '-' || substr(e.student_id::text, 1, 4),
  CURRENT_DATE
FROM enrollments e
WHERE e.status = 'completed'
ON CONFLICT (certificate_number) DO NOTHING;