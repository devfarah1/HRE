import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { 
  CircleUserRound, 
  LogOut, 
  Settings, 
  Home,
  Users,
  GraduationCap,
  BookOpen,
  Calendar,
  FileText,
  ChevronRight,
  Menu,
  CreditCard,
  School,
  Plus,
  X as XIcon,
  Check,
  Clock,
  AlertCircle
} from 'lucide-react';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';

interface Course {
  id: string;
  title_ar: string;
  instructor_id: string;
  sessions_count: number;
}

interface CourseSession {
  id: string;
  course_id: string;
  title: string;
  description: string;
  session_date: string;
  session_number: number;
  start_time: string;
  end_time: string;
}

interface Student {
  id: string;
  name_ar: string;
}

interface AttendanceRecord {
  id?: string;
  session_id: string;
  student_id: string;
  status: 'present' | 'absent' | 'late' | 'excused';
  notes?: string;
  arrival_time?: string;
  departure_time?: string;
}

const AttendanceCalendar: React.FC = () => {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedCourse, setSelectedCourse] = useState<string>('');
  const [courses, setCourses] = useState<Course[]>([]);
  const [sessions, setSessions] = useState<CourseSession[]>([]);
  const [selectedSession, setSelectedSession] = useState<CourseSession | null>(null);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(false);
  const [showSessionModal, setShowSessionModal] = useState(false);
  const [showAttendanceModal, setShowAttendanceModal] = useState(false);
  const [newSession, setNewSession] = useState<Partial<CourseSession>>({
    title: '',
    description: '',
    session_date: new Date().toISOString().split('T')[0],
    session_number: 1,
    start_time: '09:00',
    end_time: '12:00'
  });

  useEffect(() => {
    loadCourses();
  }, []);

  useEffect(() => {
    if (selectedCourse) {
      loadSessions();
      loadStudents();
    }
  }, [selectedCourse]);

  useEffect(() => {
    if (selectedSession) {
      loadAttendanceRecords();
    }
  }, [selectedSession]);

  const loadCourses = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('courses')
        .select('*')
        .order('title_ar');
      
      if (error) throw error;
      setCourses(data || []);
    } catch (error) {
      console.error('Error loading courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadSessions = async () => {
    if (!selectedCourse) return;
    
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('course_sessions')
        .select('*')
        .eq('course_id', selectedCourse)
        .order('session_date');
      
      if (error) throw error;
      setSessions(data || []);
    } catch (error) {
      console.error('Error loading sessions:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadStudents = async () => {
    if (!selectedCourse) return;
    
    try {
      const { data: enrollments, error: enrollmentsError } = await supabase
        .from('enrollments')
        .select('student_id')
        .eq('course_id', selectedCourse)
        .eq('status', 'active');
      
      if (enrollmentsError) throw enrollmentsError;
      
      if (enrollments && enrollments.length > 0) {
        const studentIds = enrollments.map(e => e.student_id);
        
        const { data: studentsData, error: studentsError } = await supabase
          .from('students')
          .select('*')
          .in('id', studentIds)
          .order('name_ar');
        
        if (studentsError) throw studentsError;
        setStudents(studentsData || []);
      } else {
        setStudents([]);
      }
    } catch (error) {
      console.error('Error loading students:', error);
    }
  };

  const loadAttendanceRecords = async () => {
    if (!selectedSession) return;
    
    try {
      const { data, error } = await supabase
        .from('attendance_records')
        .select('*')
        .eq('session_id', selectedSession.id);
      
      if (error) throw error;
      setAttendanceRecords(data || []);
    } catch (error) {
      console.error('Error loading attendance records:', error);
    }
  };

  const handleAddSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourse) return;
    
    try {
      const sessionData = {
        ...newSession,
        course_id: selectedCourse
      };
      
      const { data, error } = await supabase
        .from('course_sessions')
        .insert([sessionData])
        .select()
        .single();
      
      if (error) throw error;
      
      setSessions(prev => [...prev, data]);
      setShowSessionModal(false);
      setNewSession({
        title: '',
        description: '',
        session_date: new Date().toISOString().split('T')[0],
        session_number: 1,
        start_time: '09:00',
        end_time: '12:00'
      });
    } catch (error) {
      console.error('Error adding session:', error);
      alert('حدث خطأ أثناء إضافة الجلسة');
    }
  };

  const updateAttendanceStatus = async (
    studentId: string, 
    status: 'present' | 'absent' | 'late' | 'excused',
    arrivalTime?: string,
    departureTime?: string,
    notes: string = ''
  ) => {
    if (!selectedSession) return;
    
    try {
      const record = {
        session_id: selectedSession.id,
        student_id: studentId,
        status,
        notes: notes || null,
        arrival_time: arrivalTime,
        departure_time: departureTime
      };
      
      const { data, error } = await supabase
        .from('attendance_records')
        .upsert([record])
        .select()
        .single();
      
      if (error) throw error;
      
      setAttendanceRecords(prev => {
        const index = prev.findIndex(r => r.student_id === studentId);
        if (index >= 0) {
          return [...prev.slice(0, index), data, ...prev.slice(index + 1)];
        }
        return [...prev, data];
      });
    } catch (error) {
      console.error('Error updating attendance:', error);
      alert('حدث خطأ أثناء تحديث سجل الحضور');
    }
  };

  const getStudentAttendanceStatus = (studentId: string): string => {
    const record = attendanceRecords.find(r => r.student_id === studentId);
    return record ? record.status : 'absent';
  };

  const getStudentAttendanceNotes = (studentId: string): string => {
    const record = attendanceRecords.find(r => r.student_id === studentId);
    return record?.notes || '';
  };

  const getStudentArrivalTime = (studentId: string): string => {
    const record = attendanceRecords.find(r => r.student_id === studentId);
    return record?.arrival_time || '';
  };

  const getStudentDepartureTime = (studentId: string): string => {
    const record = attendanceRecords.find(r => r.student_id === studentId);
    return record?.departure_time || '';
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

  const prevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  };

  const getDaysInMonth = () => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    
    let firstDayOfWeek = firstDay.getDay();
    if (firstDayOfWeek === 0) firstDayOfWeek = 7;
    
    const daysArray = [];
    
    for (let i = 1; i < firstDayOfWeek; i++) {
      daysArray.push(null);
    }
    
    for (let i = 1; i <= lastDay.getDate(); i++) {
      daysArray.push(new Date(year, month, i));
    }
    
    return daysArray;
  };

  const getMonthName = (date: Date) => {
    return format(date, 'MMMM yyyy', { locale: ar });
  };

  const getSessionsForDay = (day: Date | null) => {
    if (!day) return [];
    const dayStr = format(day, 'yyyy-MM-dd');
    return sessions.filter(session => session.session_date === dayStr);
  };

  const getSelectedCourseInfo = () => {
    return courses.find(course => course.id === selectedCourse);
  };

  if (loading && !selectedCourse) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex-1 max-w-xs">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5" />
              اختر الدورة
            </div>
          </label>
          <select
            value={selectedCourse}
            onChange={(e) => setSelectedCourse(e.target.value)}
            className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
          >
            <option value="">اختر الدورة</option>
            {courses.map(course => (
              <option key={course.id} value={course.id}>
                {course.title_ar} ({course.sessions_count} جلسة)
              </option>
            ))}
          </select>
        </div>
        
        {selectedCourse && (
          <button
            onClick={() => setShowSessionModal(true)}
            className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary-dark flex items-center gap-2"
          >
            <Plus className="h-5 w-5" />
            إضافة جلسة جديدة
          </button>
        )}
      </div>

      {selectedCourse ? (
        <>
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex justify-between items-center mb-6">
              <button
                onClick={prevMonth}
                className="p-2 rounded-full hover:bg-gray-100"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
              
              <h2 className="text-xl font-semibold">
                {getMonthName(currentMonth)}
              </h2>
              
              <button
                onClick={nextMonth}
                className="p-2 rounded-full hover:bg-gray-100"
              >
                <ChevronRight className="h-5 w-5 transform rotate-180" />
              </button>
            </div>
            
            <div className="grid grid-cols-7 gap-2 mb-2">
              {['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'].map(day => (
                <div key={day} className="text-center font-medium text-gray-500 py-2">
                  {day}
                </div>
              ))}
            </div>
            
            <div className="grid grid-cols-7 gap-2">
              {getDaysInMonth().map((day, index) => {
                const sessionsForDay = day ? getSessionsForDay(day) : [];
                const hasSession = sessionsForDay.length > 0;
                
                return (
                  <div
                    key={index}
                    className={`
                      h-24 p-2 border rounded-lg
                      ${!day ? 'bg-gray-50' : 'hover:bg-gray-50 cursor-pointer'}
                      ${hasSession ? 'border-primary' : 'border-gray-200'}
                    `}
                    onClick={() => {
                      if (day && hasSession) {
                        setSelectedSession(sessionsForDay[0]);
                        setShowAttendanceModal(true);
                      }
                    }}
                  >
                    {day && (
                      <>
                        <div className="text-left font-medium">
                          {format(day, 'd')}
                        </div>
                        
                        {hasSession && (
                          <div className="mt-1">
                            {sessionsForDay.map(session => (
                              <div
                                key={session.id}
                                className="text-xs bg-primary text-white p-1 rounded mt-1"
                              >
                                <div className="font-medium">
                                  {session.title}
                                </div>
                                <div className="text-xs opacity-75">
                                  الجلسة {session.session_number}
                                </div>
                                <div className="text-xs">
                                  {session.start_time} - {session.end_time}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Add Session Modal */}
          {showSessionModal && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-white rounded-lg p-6 w-full max-w-md">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-bold text-primary">إضافة جلسة جديدة</h3>
                  <button 
                    onClick={() => setShowSessionModal(false)}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    <XIcon className="h-6 w-6" />
                  </button>
                </div>
                
                <form onSubmit={handleAddSession} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      عنوان الجلسة
                    </label>
                    <input
                      type="text"
                      value={newSession.title}
                      onChange={(e) => setNewSession({...newSession, title: e.target.value})}
                      className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      رقم الجلسة
                    </label>
                    <input
                      type="number"
                      value={newSession.session_number}
                      onChange={(e) => setNewSession({...newSession, session_number: parseInt(e.target.value)})}
                      className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                      required
                      min="1"
                      max={getSelectedCourseInfo()?.sessions_count}
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      تاريخ الجلسة
                    </label>
                    <input
                      type="date"
                      value={newSession.session_date}
                      onChange={(e) => setNewSession({...newSession, session_date: e.target.value})}
                      className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        وقت البداية
                      </label>
                      <input
                        type="time"
                        value={newSession.start_time}
                        onChange={(e) => setNewSession({...newSession, start_time: e.target.value})}
                        className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        وقت النهاية
                      </label>
                      <input
                        type="time"
                        value={newSession.end_time}
                        onChange={(e) => setNewSession({...newSession, end_time: e.target.value})}
                        className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                        required
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      وصف الجلسة
                    </label>
                    <textarea
                      value={newSession.description}
                      onChange={(e) => setNewSession({...newSession, description: e.target.value})}
                      className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary h-24"
                    />
                  </div>
                  
                  <div className="flex justify-end space-x-3 space-x-reverse">
                    <button
                      type="button"
                      onClick={() => setShowSessionModal(false)}
                      className="px-4 py-2 border rounded-lg text-gray-600 hover:bg-gray-50"
                    >
                      إلغاء
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark"
                    >
                      إضافة
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Attendance Modal */}
          {showAttendanceModal && selectedSession && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-white rounded-lg p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h2 className="text-xl font-bold text-primary">{selectedSession.title}</h2>
                    <p className="text-gray-600">
                      {format(new Date(selectedSession.session_date), 'dd/MM/yyyy')} |{' '}
                      الجلسة {selectedSession.session_number} |{' '}
                      {selectedSession.start_time} - {selectedSession.end_time}
                    </p>
                  </div>
                  <button 
                    onClick={() => setShowAttendanceModal(false)}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    <XIcon className="h-6 w-6" />
                  </button>
                </div>
                
                <div className="mb-4">
                  <h3 className="text-lg font-semibold mb-2">سجل الحضور</h3>
                  
                  <div className="bg-white rounded-lg shadow-md overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">المتدرب</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">الحالة</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">وقت الحضور</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">وقت الانصراف</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">ملاحظات</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">الإجراءات</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                          {students.map(student => (
                            <tr key={student.id} className="hover:bg-gray-50">
                              <td className="px-6 py-4 whitespace-nowrap">{student.name_ar}</td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(getStudentAttendanceStatus(student.id))}`}>
                                  {getStatusIcon(getStudentAttendanceStatus(student.id))}
                                  <span className="mr-1">{getStatusText(getStudentAttendanceStatus(student.id))}</span>
                                </span>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <input
                                  type="time"
                                  value={getStudentArrivalTime(student.id)}
                                  onChange={(e) => updateAttendanceStatus(
                                    student.id,
                                    getStudentAttendanceStatus(student.id),
                                    e.target.value,
                                    getStudentDepartureTime(student.id),
                                    getStudentAttendanceNotes(student.id)
                                  )}
                                  className="p-1 border rounded"
                                />
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <input
                                  type="time"
                                  value={getStudentDepartureTime(student.id)}
                                  onChange={(e) => updateAttendanceStatus(
                                    student.id,
                                    getStudentAttendanceStatus(student.id),
                                    getStudentArrivalTime(student.id),
                                    e.target.value,
                                    getStudentAttendanceNotes(student.id)
                                  )}
                                  className="p-1 border rounded"
                                />
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <input
                                  type="text"
                                  value={getStudentAttendanceNotes(student.id)}
                                  onChange={(e) => updateAttendanceStatus(
                                    student.id,
                                    getStudentAttendanceStatus(student.id),
                                    getStudentArrivalTime(student.id),
                                    getStudentDepartureTime(student.id),
                                    e.target.value
                                  )}
                                  className="p-1 border rounded w-full"
                                  placeholder="أضف ملاحظات..."
                                />
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="flex space-x-2 space-x-reverse">
                                  <button
                                    onClick={() => updateAttendanceStatus(student.id, 'present')}
                                    className={`p-1 rounded ${getStudentAttendanceStatus(student.id) === 'present' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}
                                    title="حاضر"
                                  >
                                    <Check className="h-4 w-4" />
                                  </button>
                                  <button
                                    onClick={() => updateAttendanceStatus(student.id, 'absent')}
                                    className={`p-1 rounded ${getStudentAttendanceStatus(student.id) === 'absent' ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800'}`}
                                    title="غائب"
                                  >
                                    <XIcon className="h-4 w-4" />
                                  </button>
                                  <button
                                    onClick={() => updateAttendanceStatus(student.id, 'late')}
                                    className={`p-1 rounded ${getStudentAttendanceStatus(student.id) === 'late' ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-800'}`}
                                    title="متأخر"
                                  >
                                    <Clock className="h-4 w-4" />
                                  </button>
                                  <button
                                    onClick={() => updateAttendanceStatus(student.id, 'excused')}
                                    className={`p-1 rounded ${getStudentAttendanceStatus(student.id) === 'excused' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'}`}
                                    title="غائب بعذر"
                                  >
                                    <AlertCircle className="h-4 w-4" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
                
                <div className="flex justify-end">
                  <button
                    onClick={() => setShowAttendanceModal(false)}
                    className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark"
                  >
                    إغلاق
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <BookOpen className="h-12 w-12 mx-auto text-gray-400 mb-4" />
          <p className="text-gray-600">الرجاء اختيار دورة لعرض سجل الحضور والغياب</p>
        </div>
      )}
    </div>
  );
};

export default AttendanceCalendar;