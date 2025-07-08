-- Update completed enrollments to ensure we have data to show
UPDATE enrollments
SET status = 'completed'
WHERE student_id IN (
  SELECT id FROM students LIMIT 3
)
AND course_id IN (
  SELECT id FROM courses LIMIT 2
);

-- Refresh certificates for completed enrollments
INSERT INTO certificates (student_id, course_id, certificate_number, issue_date)
SELECT 
  e.student_id,
  e.course_id,
  'CERT-' || substr(e.course_id::text, 1, 4) || '-' || substr(e.student_id::text, 1, 4),
  CURRENT_DATE
FROM enrollments e
WHERE e.status = 'completed'
ON CONFLICT (certificate_number) DO NOTHING;