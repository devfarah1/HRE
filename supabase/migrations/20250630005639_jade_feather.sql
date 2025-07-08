/*
  # إضافة تتبع تواريخ الدورة للمتدربين

  1. التغييرات الجديدة
    - إضافة `course_start_date` - تاريخ بداية الدورة للمتدرب
    - إضافة `course_end_date` - تاريخ نهاية الدورة للمتدرب
    - تحديث الشهادات لتشمل هذه التواريخ

  2. الأمان
    - الحفاظ على سياسات RLS الموجودة
*/

-- إضافة حقول تواريخ الدورة لجدول التسجيلات
DO $$ 
BEGIN
  -- إضافة تاريخ بداية الدورة للمتدرب
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'enrollments' AND column_name = 'course_start_date'
  ) THEN
    ALTER TABLE enrollments ADD COLUMN course_start_date date;
  END IF;

  -- إضافة تاريخ نهاية الدورة للمتدرب
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'enrollments' AND column_name = 'course_end_date'
  ) THEN
    ALTER TABLE enrollments ADD COLUMN course_end_date date;
  END IF;
END $$;

-- تحديث البيانات الموجودة بناءً على تواريخ الدورة
UPDATE enrollments e
SET 
  course_start_date = c.start_date,
  course_end_date = c.completion_date
FROM courses c
WHERE e.course_id = c.id
  AND (e.course_start_date IS NULL OR e.course_end_date IS NULL);

-- إضافة قيد للتحقق من أن تاريخ النهاية بعد تاريخ البداية
ALTER TABLE enrollments
ADD CONSTRAINT enrollment_dates_check 
CHECK (course_end_date IS NULL OR course_start_date IS NULL OR course_end_date >= course_start_date);