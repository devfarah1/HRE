/*
  # Add English title to courses

  1. Changes
    - Add title_en column to courses table
    - Update existing courses with English titles
  
  2. Security
    - Maintain existing RLS policies
*/

-- Add title_en column to courses table
ALTER TABLE courses
ADD COLUMN title_en text;

-- Update existing courses with English titles
UPDATE courses
SET title_en = title_ar
WHERE title_en IS NULL;