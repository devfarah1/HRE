/*
  # Add alternative phone number field to students

  1. Changes
    - Add alternative_phone column to students table
  
  2. Security
    - Maintain existing RLS policies
*/

ALTER TABLE students
ADD COLUMN alternative_phone text;