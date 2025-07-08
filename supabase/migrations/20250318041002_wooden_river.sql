/*
  # Create student attendance summary view

  1. Changes
    - Create a view for student attendance summary
    - No RLS needed for views as they inherit from underlying tables
  
  2. Security
    - View inherits security from the tables it references
*/

-- Create a view for student attendance summary
CREATE OR REPLACE VIEW student_attendance_summary AS
SELECT 
  s.id as student_id,
  c.id as course_id,
  c.title_ar as course_title,
  c.sessions_count as total_sessions,
  COUNT(DISTINCT cs.id) as attended_sessions,
  ROUND(COUNT(DISTINCT CASE WHEN ar.status = 'present' THEN cs.id END)::numeric / NULLIF(c.sessions_count, 0) * 100) as attendance_percentage
FROM students s
JOIN enrollments e ON s.id = e.student_id
JOIN courses c ON e.course_id = c.id
LEFT JOIN course_sessions cs ON c.id = cs.course_id
LEFT JOIN attendance_records ar ON cs.id = ar.session_id AND s.id = ar.student_id
WHERE e.status = 'active'
GROUP BY s.id, c.id, c.title_ar, c.sessions_count;