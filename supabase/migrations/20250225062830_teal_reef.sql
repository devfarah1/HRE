/*
  # إنشاء جداول نظام إدارة الدورات التدريبية

  1. الجداول الجديدة
    - `students` - جدول المتدربين
      - `id` (uuid, المفتاح الرئيسي)
      - `name_ar` (النص، الاسم بالعربية)
      - `name_en` (النص، الاسم بالإنجليزية)
      - `phone` (النص، رقم الهاتف)
      - `email` (النص، البريد الإلكتروني)
      - `address` (النص، العنوان)
      - `created_at` (الطابع الزمني)

    - `courses` - جدول الدورات
      - `id` (uuid, المفتاح الرئيسي)
      - `title_ar` (النص، عنوان الدورة بالعربية)
      - `instructor_id` (uuid, معرف المدرب)
      - `price` (عدد صحيح، سعر الدورة)
      - `duration` (النص، مدة الدورة)
      - `start_date` (التاريخ، تاريخ بدء الدورة)
      - `max_students` (عدد صحيح، الحد الأقصى للمتدربين)
      - `description` (النص، وصف الدورة)
      - `created_at` (الطابع الزمني)

    - `instructors` - جدول المدربين
      - `id` (uuid, المفتاح الرئيسي)
      - `name_ar` (النص، اسم المدرب بالعربية)
      - `specialization` (النص، التخصص)
      - `phone` (النص، رقم الهاتف)
      - `email` (النص، البريد الإلكتروني)
      - `created_at` (الطابع الزمني)

    - `enrollments` - جدول التسجيلات
      - `id` (uuid, المفتاح الرئيسي)
      - `student_id` (uuid, معرف المتدرب)
      - `course_id` (uuid, معرف الدورة)
      - `enrollment_date` (التاريخ، تاريخ التسجيل)
      - `status` (النص، حالة التسجيل)
      - `payment_status` (النص، حالة الدفع)
      - `attendance` (عدد صحيح، نسبة الحضور)
      - `grade` (عدد صحيح، الدرجة)
      - `created_at` (الطابع الزمني)

    - `payments` - جدول المدفوعات
      - `id` (uuid, المفتاح الرئيسي)
      - `student_id` (uuid, معرف المتدرب)
      - `course_id` (uuid, معرف الدورة)
      - `amount` (عدد صحيح، المبلغ)
      - `payment_date` (التاريخ، تاريخ الدفع)
      - `payment_method` (النص، طريقة الدفع)
      - `status` (النص، حالة الدفع)
      - `created_at` (الطابع الزمني)

  2. الأمان
    - تفعيل RLS لجميع الجداول
    - إضافة سياسات الأمان المناسبة
*/

-- إنشاء الأنواع المخصصة
CREATE TYPE payment_status AS ENUM ('paid', 'partial', 'unpaid');
CREATE TYPE enrollment_status AS ENUM ('active', 'completed', 'cancelled');
CREATE TYPE payment_method AS ENUM ('cash', 'bank_transfer');

-- جدول المتدربين
CREATE TABLE IF NOT EXISTS students (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name_ar text NOT NULL,
  name_en text NOT NULL,
  phone text NOT NULL,
  email text UNIQUE NOT NULL,
  address text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- جدول المدربين
CREATE TABLE IF NOT EXISTS instructors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name_ar text NOT NULL,
  specialization text NOT NULL,
  phone text NOT NULL,
  email text UNIQUE NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- جدول الدورات
CREATE TABLE IF NOT EXISTS courses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title_ar text NOT NULL,
  instructor_id uuid REFERENCES instructors(id),
  price integer NOT NULL,
  duration text NOT NULL,
  start_date date NOT NULL,
  max_students integer NOT NULL,
  description text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- جدول التسجيلات
CREATE TABLE IF NOT EXISTS enrollments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid REFERENCES students(id),
  course_id uuid REFERENCES courses(id),
  enrollment_date date NOT NULL,
  status enrollment_status NOT NULL DEFAULT 'active',
  payment_status payment_status NOT NULL DEFAULT 'unpaid',
  attendance integer DEFAULT 0,
  grade integer,
  created_at timestamptz DEFAULT now(),
  UNIQUE(student_id, course_id)
);

-- جدول المدفوعات
CREATE TABLE IF NOT EXISTS payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid REFERENCES students(id),
  course_id uuid REFERENCES courses(id),
  amount integer NOT NULL,
  payment_date date NOT NULL,
  payment_method payment_method NOT NULL,
  status payment_status NOT NULL DEFAULT 'paid',
  created_at timestamptz DEFAULT now()
);

-- تفعيل RLS
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE instructors ENABLE ROW LEVEL SECURITY;
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

-- سياسات الأمان
CREATE POLICY "Enable read access for authenticated users"
ON students FOR SELECT TO authenticated USING (true);

CREATE POLICY "Enable read access for authenticated users"
ON instructors FOR SELECT TO authenticated USING (true);

CREATE POLICY "Enable read access for authenticated users"
ON courses FOR SELECT TO authenticated USING (true);

CREATE POLICY "Enable read access for authenticated users"
ON enrollments FOR SELECT TO authenticated USING (true);

CREATE POLICY "Enable read access for authenticated users"
ON payments FOR SELECT TO authenticated USING (true);

-- سياسات الإضافة والتعديل والحذف
CREATE POLICY "Enable insert for authenticated users"
ON students FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Enable update for authenticated users"
ON students FOR UPDATE TO authenticated USING (true);

CREATE POLICY "Enable delete for authenticated users"
ON students FOR DELETE TO authenticated USING (true);

-- كرر نفس السياسات لباقي الجداول