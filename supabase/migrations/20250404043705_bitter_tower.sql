/*
  # Update student status management

  1. Changes
    - Move status from students table to enrollments table
    - Add grade field to enrollments
    - Add trigger for certificate generation
  
  2. Security
    - Maintain existing RLS policies
*/

-- First remove status from students table
ALTER TABLE students
DROP COLUMN IF EXISTS status,
DROP COLUMN IF EXISTS status_change_date,
DROP COLUMN IF EXISTS status_notes;

-- Update enrollments table with new status fields
ALTER TABLE enrollments
ADD COLUMN IF NOT EXISTS status_change_date timestamptz DEFAULT now(),
ADD COLUMN IF NOT EXISTS status_notes text;

-- Add grade validation
ALTER TABLE enrollments
ADD CONSTRAINT grade_range_check 
CHECK (grade IS NULL OR (grade >= 0 AND grade <= 100));

-- Create function to automatically generate certificate on completion
CREATE OR REPLACE FUNCTION generate_certificate_on_completion()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'completed' AND (OLD.status != 'completed' OR OLD.status IS NULL) THEN
    -- Only generate certificate if student passed (grade >= 60)
    IF NEW.grade >= 60 THEN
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
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for certificate generation
DROP TRIGGER IF EXISTS generate_certificate_trigger ON enrollments;
CREATE TRIGGER generate_certificate_trigger
AFTER UPDATE ON enrollments
FOR EACH ROW
EXECUTE FUNCTION generate_certificate_on_completion();