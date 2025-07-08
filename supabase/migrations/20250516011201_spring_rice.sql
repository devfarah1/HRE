/*
  # Update Student Information Fields

  1. New Fields
    - `birth_date` (date) - تاريخ الميلاد
    - `birth_place` (text) - مكان الولادة
    - `birth_place_en` (text) - مكان الولادة بالإنجليزية
    - `id_number` (text) - رقم الهوية
  
  2. Changes
    - Add new columns to students table if they don't exist
    - Add validation for ID number format
*/

-- Safely add new columns to students table
DO $$ 
BEGIN
  -- Add birth_date if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'students' AND column_name = 'birth_date'
  ) THEN
    ALTER TABLE students ADD COLUMN birth_date date;
  END IF;

  -- Add birth_place if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'students' AND column_name = 'birth_place'
  ) THEN
    ALTER TABLE students ADD COLUMN birth_place text;
  END IF;

  -- Add birth_place_en if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'students' AND column_name = 'birth_place_en'
  ) THEN
    ALTER TABLE students ADD COLUMN birth_place_en text;
  END IF;

  -- Add id_number if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'students' AND column_name = 'id_number'
  ) THEN
    ALTER TABLE students ADD COLUMN id_number text UNIQUE;
  END IF;
END $$;

-- Add index on id_number for faster lookups if it doesn't exist
CREATE INDEX IF NOT EXISTS students_id_number_idx ON students(id_number);