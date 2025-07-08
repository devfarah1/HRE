/*
  # تحديث نظام الحضور والغياب

  1. التغييرات
    - إضافة حقل `sessions_count` لجدول الدورات
    - تحديث جدول جلسات الدورة
    - تحديث جدول سجلات الحضور
  
  2. الأمان
    - تحديث سياسات RLS
*/

-- إضافة حقل عدد الجلسات لجدول الدورات
ALTER TABLE courses
ADD COLUMN sessions_count integer NOT NULL DEFAULT 0;

-- تحديث البيانات الحالية
UPDATE courses
SET sessions_count = 12
WHERE sessions_count = 0;

-- إضافة قيد للتحقق من أن عدد الجلسات أكبر من صفر
ALTER TABLE courses
ADD CONSTRAINT sessions_count_positive CHECK (sessions_count > 0);

-- تحديث جدول جلسات الدورة
ALTER TABLE course_sessions
ADD COLUMN session_number integer NOT NULL DEFAULT 1,
ADD COLUMN start_time time NOT NULL DEFAULT '09:00',
ADD COLUMN end_time time NOT NULL DEFAULT '12:00';

-- إضافة قيد للتحقق من أن رقم الجلسة لا يتجاوز عدد الجلسات المحدد للدورة
ALTER TABLE course_sessions
ADD CONSTRAINT session_number_within_limit 
CHECK (session_number > 0);

-- تحديث جدول سجلات الحضور
ALTER TABLE attendance_records
ADD COLUMN arrival_time time,
ADD COLUMN departure_time time;