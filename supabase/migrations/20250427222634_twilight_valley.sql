/*
  # Add completion date to courses

  1. Changes
    - Add completion_date column to courses table
    - Add constraint to ensure completion_date is after start_date
  
  2. Security
    - Maintain existing RLS policies
*/

-- Add completion_date column to courses table
ALTER TABLE courses
ADD COLUMN completion_date date;

-- Add constraint to ensure completion_date is after start_date
ALTER TABLE courses
ADD CONSTRAINT completion_date_after_start CHECK (completion_date IS NULL OR completion_date >= start_date);

-- Update existing courses to set completion_date based on start_date and duration
UPDATE courses
SET completion_date = start_date + INTERVAL '3 months'
WHERE completion_date IS NULL;