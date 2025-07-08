/*
  # Add enrollment status and grade tracking

  1. Changes
    - Add status_change_date and status_notes to enrollments table
    - Add grade field with validation
    - Update certificate generation trigger
    - Add grade validation
  
  2. Security
    - Maintain existing RLS policies
*/

-- Update enrollments table with new status fields
ALTER TABLE enrollments
ADD COLUMN IF NOT EXISTS status_change_date timestamptz DEFAULT now(),
ADD COLUMN IF NOT EXISTS status_notes text;

-- Add grade validation if not exists
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'grade_range_check'
  ) THEN
    ALTER TABLE enrollments
    ADD CONSTRAINT grade_range_check 
    CHECK (grade IS NULL OR (grade >= 0 AND grade <= 100));
  END IF;
END $$;

-- Update enrollment status type
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_type WHERE typname = 'enrollment_status'
  ) THEN
    CREATE TYPE enrollment_status AS ENUM ('active', 'withdrawn', 'postponed', 'completed');
  ELSE
    ALTER TYPE enrollment_status ADD VALUE IF NOT EXISTS 'withdrawn';
    ALTER TYPE enrollment_status ADD VALUE IF NOT EXISTS 'postponed';
  END IF;
END $$;

-- Create or replace function to generate certificate on completion
CREATE OR REPLACE FUNCTION generate_certificate_on_completion()
RETURNS TRIGGER AS $$
BEGIN
  -- Only generate certificate if status changed to completed and grade is passing (>= 60)
  IF NEW.status = 'completed' AND 
     (OLD.status != 'completed' OR OLD.status IS NULL) AND 
     NEW.grade >= 60 THEN
    
    INSERT INTO certificates (
      student_id,
      course_id,
      certificate_number,
      issue_date
    ) VALUES (
      NEW.student_id,
      NEW.course_id,
      'CERT-' || substr(NEW.course_id::text, 1, 4) || '-' || substr(NEW.student_id::text, 1, 4),
      CURRENT_DATE
    )
    ON CONFLICT (certificate_number) DO NOTHING;
  END IF;
  
  -- Always update status_change_date when status changes
  IF NEW.status != OLD.status OR OLD.status IS NULL THEN
    NEW.status_change_date = now();
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;