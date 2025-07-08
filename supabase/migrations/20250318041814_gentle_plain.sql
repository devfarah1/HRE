/*
  # Fix migrations and add missing features

  1. Changes
    - Add missing columns to course_sessions safely
    - Add missing columns to attendance_records safely
    - Create view for student attendance summary without RLS
  
  2. Notes
    - Uses DO blocks to check for column existence
    - Handles existing sessions_count column
    - Creates view without RLS policies
*/

-- Add missing columns to course_sessions if they don't exist
DO $$ 
BEGIN
  -- Add session_number if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'course_sessions' AND column_name = 'session_number'
  ) THEN
    ALTER TABLE course_sessions
    ADD COLUMN session_number integer NOT NULL DEFAULT 1;
  END IF;

  -- Add start_time if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'course_sessions' AND column_name = 'start_time'
  ) THEN
    ALTER TABLE course_sessions
    ADD COLUMN start_time time NOT NULL DEFAULT '09:00';
  END IF;

  -- Add end_time if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'course_sessions' AND column_name = 'end_time'
  ) THEN
    ALTER TABLE course_sessions
    ADD COLUMN end_time time NOT NULL DEFAULT '12:00';
  END IF;
END $$;

-- Add session number constraint if it doesn't exist
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'session_number_within_limit'
  ) THEN
    ALTER TABLE course_sessions
    ADD CONSTRAINT session_number_within_limit 
    CHECK (session_number > 0);
  END IF;
END $$;

-- Add missing columns to attendance_records if they don't exist
DO $$ 
BEGIN
  -- Add arrival_time if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'attendance_records' AND column_name = 'arrival_time'
  ) THEN
    ALTER TABLE attendance_records
    ADD COLUMN arrival_time time;
  END IF;

  -- Add departure_time if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'attendance_records' AND column_name = 'departure_time'
  ) THEN
    ALTER TABLE attendance_records
    ADD COLUMN departure_time time;
  END IF;
END $$;

-- Drop existing view if it exists
DROP VIEW IF EXISTS student_attendance_summary;

-- Create view for student attendance summary
CREATE VIEW student_attendance_summary AS
SELECT 
  s.id as student_id,
  c.id as course_id,
  c.title_ar as course_title,
  c.sessions_count as total_sessions,
  COUNT(DISTINCT cs.id) as attended_sessions,
  ROUND(COUNT(DISTINCT CASE WHEN ar.status = 'present' THEN cs.id END)::numeric / NULLIF(c.sessions_count, 0) * 100) as attendance_percentage
FROM students s
JOIN enrollments e ON s.id = e.student_id
JOIN courses c ON e.course_id = c.id
LEFT JOIN course_sessions cs ON c.id = cs.course_id
LEFT JOIN attendance_records ar ON cs.id = ar.session_id AND s.id = ar.student_id
WHERE e.status = 'active'
GROUP BY s.id, c.id, c.title_ar, c.sessions_count;