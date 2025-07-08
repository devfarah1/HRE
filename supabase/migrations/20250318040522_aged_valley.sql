/*
  # Update course sessions and attendance tracking

  1. Changes
    - Add sessions_count column to courses table
    - Add time tracking columns to course_sessions table
    - Add time tracking columns to attendance_records table
    - Add session number tracking
  
  2. Security
    - Add constraints to ensure valid session numbers and counts
*/

-- تحديث جدول الدورات
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'courses' AND column_name = 'sessions_count'
  ) THEN
    ALTER TABLE courses
    ADD COLUMN sessions_count integer NOT NULL DEFAULT 12;

    -- تحديث البيانات الحالية
    UPDATE courses
    SET sessions_count = 12
    WHERE sessions_count = 0;

    -- إضافة قيد للتحقق من أن عدد الجلسات أكبر من صفر
    ALTER TABLE courses
    ADD CONSTRAINT sessions_count_positive CHECK (sessions_count > 0);
  END IF;
END $$;

-- تحديث جدول جلسات الدورة
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'course_sessions' AND column_name = 'session_number'
  ) THEN
    ALTER TABLE course_sessions
    ADD COLUMN session_number integer NOT NULL DEFAULT 1;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'course_sessions' AND column_name = 'start_time'
  ) THEN
    ALTER TABLE course_sessions
    ADD COLUMN start_time time NOT NULL DEFAULT '09:00';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'course_sessions' AND column_name = 'end_time'
  ) THEN
    ALTER TABLE course_sessions
    ADD COLUMN end_time time NOT NULL DEFAULT '12:00';
  END IF;
END $$;

-- إضافة قيد للتحقق من أن رقم الجلسة صحيح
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

-- تحديث جدول سجلات الحضور
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'attendance_records' AND column_name = 'arrival_time'
  ) THEN
    ALTER TABLE attendance_records
    ADD COLUMN arrival_time time;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'attendance_records' AND column_name = 'departure_time'
  ) THEN
    ALTER TABLE attendance_records
    ADD COLUMN departure_time time;
  END IF;
END $$;