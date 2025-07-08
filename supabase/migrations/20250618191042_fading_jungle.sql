/*
  # إضافة إدارة حالة المتدرب

  1. التغييرات
    - إضافة حقول إدارة الحالة لجدول التسجيلات
    - تحديث الأنواع المخصصة للحالات
    - إضافة تتبع تاريخ تغيير الحالة والملاحظات

  2. الأمان
    - الحفاظ على سياسات RLS الموجودة
*/

-- تحديث نوع حالة التسجيل لإضافة الحالات الجديدة
DO $$
BEGIN
  -- إضافة الحالات الجديدة إذا لم تكن موجودة
  IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'withdrawn' AND enumtypid = (SELECT oid FROM pg_type WHERE typname = 'enrollment_status')) THEN
    ALTER TYPE enrollment_status ADD VALUE 'withdrawn';
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'postponed' AND enumtypid = (SELECT oid FROM pg_type WHERE typname = 'enrollment_status')) THEN
    ALTER TYPE enrollment_status ADD VALUE 'postponed';
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'cancelled' AND enumtypid = (SELECT oid FROM pg_type WHERE typname = 'enrollment_status')) THEN
    ALTER TYPE enrollment_status ADD VALUE 'cancelled';
  END IF;
END $$;

-- إضافة حقول إدارة الحالة إذا لم تكن موجودة
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'enrollments' AND column_name = 'status_change_date'
  ) THEN
    ALTER TABLE enrollments ADD COLUMN status_change_date timestamptz DEFAULT now();
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'enrollments' AND column_name = 'status_notes'
  ) THEN
    ALTER TABLE enrollments ADD COLUMN status_notes text;
  END IF;
END $$;

-- إنشاء دالة لتحديث تاريخ تغيير الحالة تلقائياً
CREATE OR REPLACE FUNCTION update_enrollment_status_change_date()
RETURNS TRIGGER AS $$
BEGIN
  -- تحديث تاريخ تغيير الحالة عند تغيير الحالة
  IF NEW.status != OLD.status THEN
    NEW.status_change_date = now();
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- إنشاء المشغل لتحديث تاريخ تغيير الحالة
DROP TRIGGER IF EXISTS update_status_change_date_trigger ON enrollments;
CREATE TRIGGER update_status_change_date_trigger
  BEFORE UPDATE ON enrollments
  FOR EACH ROW
  EXECUTE FUNCTION update_enrollment_status_change_date();

-- تحديث البيانات الموجودة لضمان وجود تاريخ تغيير الحالة
UPDATE enrollments 
SET status_change_date = created_at 
WHERE status_change_date IS NULL;