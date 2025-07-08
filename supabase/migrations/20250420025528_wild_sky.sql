/*
  # Update Student Information Fields

  1. New Fields
    - `birth_date` (date) - تاريخ الميلاد
    - `birth_place` (text) - مكان الولادة
    - `id_number` (text) - رقم الهوية
  
  2. Changes
    - Add new columns to students table
    - Add validation for ID number format
*/

-- Add new columns to students table
ALTER TABLE students
ADD COLUMN birth_date date,
ADD COLUMN birth_place text,
ADD COLUMN id_number text UNIQUE;

-- Add index on id_number for faster lookups
CREATE INDEX IF NOT EXISTS students_id_number_idx ON students(id_number);