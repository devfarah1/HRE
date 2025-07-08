import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Calendar, Check, X as XIcon, Clock, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';

interface AttendanceSummary {
  student_id: string;
  course_id: string;
  course_title: string;
  total_sessions: number;
  attended_sessions: number;
  attendance_percentage: number;
}

interface Session {
  id: string;
  title: string;
  session_date: string;
  session_number: number;
  start_time: string;
  end_time: string;
}

interface AttendanceRecord {
  id: string;
  session_id: string;
  status: 'present' | 'absent' | 'late' | 'excused';
  notes?: string;
  arrival_time?: string;
  departure_time?: string;
}

interface StudentAttendanceProps {
  studentId: string;
}

const StudentAttendance: React.FC<StudentAttendanceProps> = ({ studentId }) => {
  const [summary, setSummary] = useState<AttendanceSummary[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<string | null>(null);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAttendanceSummary();
  }, [studentId]);

  useEffect(() => {
    if (selectedCourse) {
      loadSessions();
    }
  }, [selectedCourse]);

  const loadAttendanceSummary = async () => {
    try {
      const { data, error } = await supabase
        .from('student_attendance_summary')
        .select('*')
        .eq('student_id', studentId);

      if (error) throw error;
      setSummary(data || []);
      
      if (data && data.length > 0) {
        setSelectedCourse(data[0].course_id);
      }
    } catch (error) {
      console.error('Error loading attendance summary:', error);
    }
  };

  const loadSessions = async () => {
    if (!selectedCourse) return;

    try {
      setLoading(true);
      
      // Load sessions
      const { data: sessionsData, error: sessionsError } = await supabase
        .from('course_sessions')
        .select('*')
        .eq('course_id', selectedCourse)
        .order('session_date');

      if (sessionsError) throw sessionsError;
      setSessions(sessionsData || []);

      // Load attendance records
      const { data: recordsData, error: recordsError } = await supabase
        .from('attendance_records')
        .select('*')
        .eq('student_id', studentId)
        .in('session_id', sessionsData?.map(s => s.id) || []);

      if (recordsError) throw recordsError;
      setAttendanceRecords(recordsData || []);
    } catch (error) {
      console.error('Error loading sessions:', error);
    } finally {
      setLoading(false);
    }
  };

  const getAttendanceRecord = (sessionId: string): AttendanceRecord | undefined => {
    return attendanceRecords.find(record => record.session_id === sessionId);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'present':
        return 'bg-green-100 text-green-800';
      case 'absent':
        return 'bg-red-100 text-red-800';
      case 'late':
        return 'bg-yellow-100 text-yellow-800';
      case 'excused':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    const statusMap: { [key: string]: string } = {
      present: 'حاضر',
      absent: 'غائب',
      late: 'متأخر',
      excused: 'غائب بعذر'
    };
    return statusMap[status] || status;
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'present':
        return <Check className="h-4 w-4" />;
      case 'absent':
        return <XIcon className="h-4 w-4" />;
      case 'late':
        return <Clock className="h-4 w-4" />;
      case 'excused':
        return <AlertCircle className="h-4 w-4" />;
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-32">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Course Selection */}
      <div className="flex gap-4">
        {summary.map(course => (
          <button
            key={course.course_id}
            onClick={() => setSelectedCourse(course.course_id)}
            className={`flex-1 p-4 rounded-lg transition-colors ${
              selectedCourse === course.course_id
                ? 'bg-primary text-white'
                : 'bg-white hover:bg-gray-50'
            }`}
          >
            <h3 className="font-medium text-lg">{course.course_title}</h3>
            <div className="mt-2 flex justify-between items-center">
              <div className="text-sm opacity-75">
                {course.attended_sessions} / {course.total_sessions} جلسة
              </div>
              <div className={`text-lg font-bold ${
                selectedCourse === course.course_id ? 'text-white' : 'text-primary'
              }`}>
                {course.attendance_percentage}%
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Sessions List */}
      {selectedCourse && (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                    رقم الجلسة
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                    عنوان الجلسة
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                    التاريخ
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                    الوقت
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                    الحالة
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                    وقت الحضور
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                    وقت الانصراف
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                    ملاحظات
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {sessions.map(session => {
                  const record = getAttendanceRecord(session.id);
                  return (
                    <tr key={session.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        {session.session_number}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {session.title}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {format(new Date(session.session_date), 'dd MMM yyyy', { locale: ar })}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {session.start_time} - {session.end_time}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          getStatusColor(record?.status || 'absent')
                        }`}>
                          {getStatusIcon(record?.status || 'absent')}
                          {getStatusText(record?.status || 'absent')}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {record?.arrival_time || '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {record?.departure_time || '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {record?.notes || '-'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentAttendance;