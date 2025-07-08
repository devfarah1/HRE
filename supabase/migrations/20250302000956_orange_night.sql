/*
  # Create attendance tracking system

  1. New Tables
    - `course_sessions`
      - `id` (uuid, primary key)
      - `course_id` (uuid, foreign key to courses)
      - `session_date` (date)
      - `title` (text)
      - `description` (text)
      - `created_at` (timestamp)
    
    - `attendance_records`
      - `id` (uuid, primary key)
      - `session_id` (uuid, foreign key to course_sessions)
      - `student_id` (uuid, foreign key to students)
      - `status` (enum: present, absent, late, excused)
      - `notes` (text)
      - `created_at` (timestamp)
  
  2. Security
    - Enable RLS on both tables
    - Add policies for authenticated users
*/

-- Create attendance status enum
CREATE TYPE attendance_status AS ENUM ('present', 'absent', 'late', 'excused');

-- Create course sessions table
CREATE TABLE IF NOT EXISTS course_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id uuid REFERENCES courses(id) ON DELETE CASCADE,
  session_date date NOT NULL,
  title text NOT NULL,
  description text,
  created_at timestamptz DEFAULT now()
);

-- Create attendance records table
CREATE TABLE IF NOT EXISTS attendance_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid REFERENCES course_sessions(id) ON DELETE CASCADE,
  student_id uuid REFERENCES students(id) ON DELETE CASCADE,
  status attendance_status NOT NULL DEFAULT 'absent',
  notes text,
  created_at timestamptz DEFAULT now(),
  UNIQUE(session_id, student_id)
);

-- Enable RLS
ALTER TABLE course_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_records ENABLE ROW LEVEL SECURITY;

-- Create policies for course_sessions
CREATE POLICY "Allow all operations for authenticated users on course_sessions"
ON course_sessions FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Allow all operations for anon users on course_sessions"
ON course_sessions FOR ALL TO anon USING (true) WITH CHECK (true);

-- Create policies for attendance_records
CREATE POLICY "Allow all operations for authenticated users on attendance_records"
ON attendance_records FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Allow all operations for anon users on attendance_records"
ON attendance_records FOR ALL TO anon USING (true) WITH CHECK (true);

-- Add some sample data for course sessions
INSERT INTO course_sessions (id, course_id, session_date, title, description)
VALUES
  ('11111111-bbbb-1111-bbbb-111111111111', '11111111-aaaa-1111-aaaa-111111111111', '2024-02-01', 'مقدمة في تطوير الويب', 'جلسة تعريفية بأساسيات تطوير الويب'),
  ('22222222-bbbb-2222-bbbb-222222222222', '11111111-aaaa-1111-aaaa-111111111111', '2024-02-08', 'HTML و CSS', 'أساسيات لغة HTML وتنسيق CSS'),
  ('33333333-bbbb-3333-bbbb-333333333333', '11111111-aaaa-1111-aaaa-111111111111', '2024-02-15', 'JavaScript الأساسية', 'مقدمة في لغة JavaScript'),
  ('44444444-bbbb-4444-bbbb-444444444444', '11111111-aaaa-1111-aaaa-111111111111', '2024-02-22', 'التعامل مع DOM', 'التفاعل مع عناصر الصفحة باستخدام JavaScript'),
  ('55555555-bbbb-5555-bbbb-555555555555', '22222222-aaaa-2222-aaaa-222222222222', '2024-02-15', 'مبادئ تصميم واجهات المستخدم', 'أساسيات تصميم واجهات المستخدم'),
  ('66666666-bbbb-6666-bbbb-666666666666', '22222222-aaaa-2222-aaaa-222222222222', '2024-02-22', 'نظرية الألوان والتباين', 'استخدام الألوان في تصميم الواجهات'),
  ('77777777-bbbb-7777-bbbb-777777777777', '33333333-aaaa-3333-aaaa-333333333333', '2024-03-01', 'مقدمة في الذكاء الاصطناعي', 'تعريف بمفاهيم الذكاء الاصطناعي')
ON CONFLICT DO NOTHING;

-- Add sample attendance records
INSERT INTO attendance_records (session_id, student_id, status, notes)
VALUES
  ('11111111-bbbb-1111-bbbb-111111111111', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'present', NULL),
  ('11111111-bbbb-1111-bbbb-111111111111', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'present', NULL),
  ('22222222-bbbb-2222-bbbb-222222222222', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'present', NULL),
  ('22222222-bbbb-2222-bbbb-222222222222', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'absent', 'غياب بدون عذر'),
  ('33333333-bbbb-3333-bbbb-333333333333', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'late', 'تأخر 15 دقيقة'),
  ('33333333-bbbb-3333-bbbb-333333333333', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'present', NULL),
  ('55555555-bbbb-5555-bbbb-555555555555', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'present', NULL),
  ('55555555-bbbb-5555-bbbb-555555555555', 'cccccccc-cccc-cccc-cccc-cccccccccccc', 'excused', 'غياب بعذر طبي')
ON CONFLICT DO NOTHING;