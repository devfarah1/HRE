/*
  # Add student course status tracking

  1. Changes
    - Add grade column to enrollments table
    - Add status tracking for course completion
    - Add automatic certificate generation
  
  2. Security
    - Maintain existing RLS policies
*/

-- Add grade column to enrollments if it doesn't exist
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'enrollments' AND column_name = 'grade'
  ) THEN
    ALTER TABLE enrollments
    ADD COLUMN grade integer;
  END IF;
END $$;

-- Add check constraint for grade range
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

-- Create function to automatically generate certificate on completion
CREATE OR REPLACE FUNCTION generate_certificate_on_completion()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'completed' AND OLD.status != 'completed' THEN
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
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for certificate generation
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger 
    WHERE tgname = 'generate_certificate_trigger'
  ) THEN
    CREATE TRIGGER generate_certificate_trigger
    AFTER UPDATE ON enrollments
    FOR EACH ROW
    EXECUTE FUNCTION generate_certificate_on_completion();
  END IF;
END $$;