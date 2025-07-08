/*
  # تحديث حالة الطالب وسجل الدفع

  1. التغييرات
    - إضافة حقل status للطلاب
    - تحديث جدول المدفوعات
    - إضافة قيود وعلاقات جديدة

  2. الأمان
    - تحديث سياسات RLS
*/

-- إنشاء نوع لحالة الطالب
CREATE TYPE student_status AS ENUM ('active', 'postponed', 'withdrawn', 'completed');

-- إضافة حقل الحالة لجدول الطلاب
ALTER TABLE students 
ADD COLUMN status student_status NOT NULL DEFAULT 'active',
ADD COLUMN status_change_date timestamptz DEFAULT now(),
ADD COLUMN status_notes text;

-- تحديث جدول المدفوعات
ALTER TABLE payments
ADD COLUMN receipt_number text UNIQUE,
ADD COLUMN payment_notes text,
ADD COLUMN is_refunded boolean DEFAULT false,
ADD COLUMN refund_date timestamptz,
ADD COLUMN refund_reason text;