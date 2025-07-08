/*
  # إضافة بيانات تجريبية

  1. البيانات المضافة
    - إضافة 5 متدربين
    - إضافة 3 مدربين
    - إضافة 4 دورات تدريبية
    - إضافة 6 تسجيلات للدورات
    - إضافة 8 مدفوعات
  
  2. ملاحظات
    - تم استخدام معرفات UUID ثابتة لتسهيل الربط بين الجداول
    - البيانات باللغة العربية لتناسب واجهة التطبيق
*/

-- إضافة المدربين
INSERT INTO instructors (id, name_ar, specialization, phone, email, created_at)
VALUES
  ('11111111-1111-1111-1111-111111111111', 'د. محمد علي أحمد', 'هندسة البرمجيات', '0599111222', 'dr.mohammed@example.com', now() - interval '30 days'),
  ('22222222-2222-2222-2222-222222222222', 'د. أحمد خالد محمود', 'تصميم واجهات المستخدم', '0598333444', 'dr.ahmed@example.com', now() - interval '28 days'),
  ('33333333-3333-3333-3333-333333333333', 'د. سارة محمد حسن', 'علوم البيانات', '0597555666', 'dr.sara@example.com', now() - interval '25 days')
ON CONFLICT (email) DO NOTHING;

-- إضافة المتدربين
INSERT INTO students (id, name_ar, name_en, phone, email, address, created_at)
VALUES
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'أحمد محمد علي', 'Ahmed Mohammed Ali', '0599123456', 'ahmed@example.com', 'غزة - الرمال', now() - interval '20 days'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'فاطمة أحمد حسين', 'Fatima Ahmed Hussein', '0598987654', 'fatima@example.com', 'غزة - النصر', now() - interval '19 days'),
  ('cccccccc-cccc-cccc-cccc-cccccccccccc', 'محمود خالد عمر', 'Mahmoud Khaled Omar', '0597456123', 'mahmoud@example.com', 'غزة - التفاح', now() - interval '18 days'),
  ('dddddddd-dddd-dddd-dddd-dddddddddddd', 'ليلى سمير حسن', 'Layla Samir Hassan', '0596789123', 'layla@example.com', 'غزة - الشيخ رضوان', now() - interval '17 days'),
  ('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', 'خالد وليد عبد الله', 'Khaled Waleed Abdullah', '0595123789', 'khaled@example.com', 'غزة - الزيتون', now() - interval '16 days')
ON CONFLICT (email) DO NOTHING;

-- إضافة الدورات
INSERT INTO courses (id, title_ar, instructor_id, price, duration, start_date, max_students, description, created_at)
VALUES
  ('11111111-aaaa-1111-aaaa-111111111111', 'تطوير تطبيقات الويب المتقدمة', '11111111-1111-1111-1111-111111111111', 500, '3 أشهر', '2024-02-01', 20, 'دورة شاملة في تطوير تطبيقات الويب باستخدام أحدث التقنيات', now() - interval '15 days'),
  ('22222222-aaaa-2222-aaaa-222222222222', 'تصميم واجهات المستخدم', '22222222-2222-2222-2222-222222222222', 600, '2 أشهر', '2024-02-15', 15, 'تعلم أساسيات ومبادئ تصميم واجهات المستخدم الحديثة', now() - interval '14 days'),
  ('33333333-aaaa-3333-aaaa-333333333333', 'الذكاء الاصطناعي وتعلم الآلة', '11111111-1111-1111-1111-111111111111', 800, '4 أشهر', '2024-03-01', 25, 'مقدمة شاملة في الذكاء الاصطناعي وتطبيقاته العملية', now() - interval '13 days'),
  ('44444444-aaaa-4444-aaaa-444444444444', 'تطوير تطبيقات الهواتف الذكية', '33333333-3333-3333-3333-333333333333', 700, '3 أشهر', '2024-03-15', 18, 'تعلم تطوير تطبيقات الهواتف الذكية باستخدام React Native وFlutter', now() - interval '12 days')
ON CONFLICT DO NOTHING;

-- إضافة التسجيلات
INSERT INTO enrollments (id, student_id, course_id, enrollment_date, status, payment_status, attendance, grade, created_at)
VALUES
  ('11111111-1111-aaaa-1111-111111111111', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '11111111-aaaa-1111-aaaa-111111111111', '2024-01-10', 'active', 'partial', 80, 85, now() - interval '10 days'),
  ('22222222-2222-aaaa-2222-222222222222', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '11111111-aaaa-1111-aaaa-111111111111', '2024-01-12', 'active', 'paid', 90, NULL, now() - interval '9 days'),
  ('33333333-3333-aaaa-3333-333333333333', 'cccccccc-cccc-cccc-cccc-cccccccccccc', '22222222-aaaa-2222-aaaa-222222222222', '2024-01-15', 'active', 'unpaid', 75, NULL, now() - interval '8 days'),
  ('44444444-4444-aaaa-4444-444444444444', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '22222222-aaaa-2222-aaaa-222222222222', '2024-01-20', 'active', 'paid', 95, 92, now() - interval '7 days'),
  ('55555555-5555-aaaa-5555-555555555555', 'dddddddd-dddd-dddd-dddd-dddddddddddd', '33333333-aaaa-3333-aaaa-333333333333', '2024-02-05', 'active', 'partial', 85, NULL, now() - interval '6 days'),
  ('66666666-6666-aaaa-6666-666666666666', 'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', '44444444-aaaa-4444-aaaa-444444444444', '2024-02-10', 'active', 'paid', 88, NULL, now() - interval '5 days')
ON CONFLICT DO NOTHING;

-- إضافة المدفوعات
INSERT INTO payments (id, student_id, course_id, amount, payment_date, payment_method, status, created_at)
VALUES
  ('11111111-1111-1111-aaaa-111111111111', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '11111111-aaaa-1111-aaaa-111111111111', 250, '2024-01-15', 'cash', 'paid', now() - interval '10 days'),
  ('22222222-2222-2222-aaaa-222222222222', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '11111111-aaaa-1111-aaaa-111111111111', 500, '2024-01-20', 'bank_transfer', 'paid', now() - interval '9 days'),
  ('33333333-3333-3333-aaaa-333333333333', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '22222222-aaaa-2222-aaaa-222222222222', 600, '2024-01-25', 'bank_transfer', 'paid', now() - interval '8 days'),
  ('44444444-4444-4444-aaaa-444444444444', 'dddddddd-dddd-dddd-dddd-dddddddddddd', '33333333-aaaa-3333-aaaa-333333333333', 400, '2024-02-10', 'cash', 'paid', now() - interval '7 days'),
  ('55555555-5555-5555-aaaa-555555555555', 'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', '44444444-aaaa-4444-aaaa-444444444444', 700, '2024-02-15', 'bank_transfer', 'paid', now() - interval '6 days'),
  ('66666666-6666-6666-aaaa-666666666666', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '11111111-aaaa-1111-aaaa-111111111111', 250, '2024-02-20', 'cash', 'paid', now() - interval '5 days'),
  ('77777777-7777-7777-aaaa-777777777777', 'dddddddd-dddd-dddd-dddd-dddddddddddd', '33333333-aaaa-3333-aaaa-333333333333', 400, '2024-02-25', 'bank_transfer', 'paid', now() - interval '4 days'),
  ('88888888-8888-8888-aaaa-888888888888', 'cccccccc-cccc-cccc-cccc-cccccccccccc', '22222222-aaaa-2222-aaaa-222222222222', 300, '2024-03-01', 'cash', 'partial', now() - interval '3 days')
ON CONFLICT DO NOTHING;