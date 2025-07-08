import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { 
  Search, 
  Plus, 
  Edit, 
  Trash2,
  X as XIcon,
  AlertCircle,
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  FileText,
  Globe,
  CreditCard,
  Clock,
  GraduationCap,
  BookOpen,
  CheckCircle,
  XCircle,
  Settings,
  Pause
} from 'lucide-react';
import PaymentManagement from './PaymentManagement';
import StudentAttendance from './StudentAttendance';
import CertificatesList from './CertificatesList';
import StudentStatusManager from './StudentStatusManager';

interface Student {
  id: string;
  name_ar: string;
  name_en: string;
  phone: string;
  alternative_phone?: string;
  email: string;
  address: string;
  birth_date?: string;
  birth_place?: string;
  birth_place_en?: string;
  id_number?: string;
  created_at: string;
}

interface Course {
  id: string;
  title_ar: string;
  price: number;
}

interface Enrollment {
  id: string;
  student_id: string;
  course_id: string;
  status: 'active' | 'completed' | 'cancelled' | 'withdrawn' | 'postponed';
  status_change_date: string;
  status_notes?: string;
  grade?: number;
  course_start_date?: string;
  course_end_date?: string;
  courses?: {
    title_ar: string;
  };
  students?: {
    name_ar: string;
  };
}

type ActiveView = 'list' | 'payments' | 'attendance' | 'certificates';

const StudentManagement: React.FC = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showEnrollModal, setShowEnrollModal] = useState(false);
  const [showGradeModal, setShowGradeModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [showDatesModal, setShowDatesModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [deletingStudent, setDeletingStudent] = useState<Student | null>(null);
  const [selectedCourse, setSelectedCourse] = useState<string>('');
  const [selectedEnrollment, setSelectedEnrollment] = useState<Enrollment | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<ActiveView>('list');
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [grade, setGrade] = useState<number>(0);
  const [courseDates, setCourseDates] = useState({
    start_date: '',
    end_date: ''
  });
  const [newStudent, setNewStudent] = useState<Partial<Student>>({
    name_ar: '',
    name_en: '',
    phone: '',
    alternative_phone: '',
    email: '',
    address: '',
    birth_date: '',
    birth_place: '',
    birth_place_en: '',
    id_number: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [studentsData, coursesData, enrollmentsData] = await Promise.all([
        supabase
          .from('students')
          .select('*')
          .order('name_ar', { ascending: true }),
        supabase
          .from('courses')
          .select('*')
          .order('title_ar', { ascending: true }),
        supabase
          .from('enrollments')
          .select(`
            *,
            courses (
              title_ar
            ),
            students (
              name_ar
            )
          `)
      ]);

      if (studentsData.error) throw studentsData.error;
      if (coursesData.error) throw coursesData.error;
      if (enrollmentsData.error) throw enrollmentsData.error;

      setStudents(studentsData.data || []);
      setCourses(coursesData.data || []);
      setEnrollments(enrollmentsData.data || []);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEnrollStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent || !selectedCourse) return;

    try {
      const { error } = await supabase
        .from('enrollments')
        .insert({
          student_id: selectedStudent.id,
          course_id: selectedCourse,
          enrollment_date: new Date().toISOString().split('T')[0],
          status: 'active',
          course_start_date: courseDates.start_date || null,
          course_end_date: courseDates.end_date || null
        });

      if (error) throw error;

      await loadData();
      setShowEnrollModal(false);
      setSelectedStudent(null);
      setSelectedCourse('');
      setCourseDates({ start_date: '', end_date: '' });
    } catch (error) {
      console.error('Error enrolling student:', error);
      setFormError('حدث خطأ أثناء تسجيل المتدرب في الدورة');
    }
  };

  const handleUpdateCourseDates = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEnrollment) return;

    try {
      const { error } = await supabase
        .from('enrollments')
        .update({
          course_start_date: courseDates.start_date || null,
          course_end_date: courseDates.end_date || null
        })
        .eq('id', selectedEnrollment.id);

      if (error) throw error;

      await loadData();
      setShowDatesModal(false);
      setSelectedEnrollment(null);
      setCourseDates({ start_date: '', end_date: '' });
    } catch (error) {
      console.error('Error updating course dates:', error);
      setFormError('حدث خطأ أثناء تحديث تواريخ الدورة');
    }
  };

  const handleUpdateGrade = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEnrollment) return;

    try {
      const { error } = await supabase
        .from('enrollments')
        .update({
          grade,
          status: 'completed'
        })
        .eq('id', selectedEnrollment.id);

      if (error) throw error;

      await loadData();
      setShowGradeModal(false);
      setSelectedEnrollment(null);
      setGrade(0);
    } catch (error) {
      console.error('Error updating grade:', error);
      setFormError('حدث خطأ أثناء تحديث التقدير');
    }
  };

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    try {
      const { data, error } = await supabase
        .from('students')
        .insert([newStudent])
        .select()
        .single();

      if (error) throw error;

      setStudents(prev => [data, ...prev]);
      setShowAddModal(false);
      setNewStudent({
        name_ar: '',
        name_en: '',
        phone: '',
        alternative_phone: '',
        email: '',
        address: '',
        birth_date: '',
        birth_place: '',
        birth_place_en: '',
        id_number: ''
      });
    } catch (error) {
      console.error('Error adding student:', error);
      setFormError('حدث خطأ أثناء إضافة المتدرب');
    }
  };

  const handleUpdateStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStudent) return;
    setFormError(null);

    try {
      const { data, error } = await supabase
        .from('students')
        .update({
          name_ar: editingStudent.name_ar,
          name_en: editingStudent.name_en,
          phone: editingStudent.phone,
          alternative_phone: editingStudent.alternative_phone,
          email: editingStudent.email,
          address: editingStudent.address,
          birth_date: editingStudent.birth_date,
          birth_place: editingStudent.birth_place,
          birth_place_en: editingStudent.birth_place_en,
          id_number: editingStudent.id_number
        })
        .eq('id', editingStudent.id)
        .select()
        .single();

      if (error) throw error;

      setStudents(prev => prev.map(student => 
        student.id === editingStudent.id ? data : student
      ));
      setShowEditModal(false);
      setEditingStudent(null);
    } catch (error) {
      console.error('Error updating student:', error);
      setFormError('حدث خطأ أثناء تحديث بيانات المتدرب');
    }
  };

  const handleDeleteStudent = async () => {
    if (!deletingStudent) return;

    try {
      setFormError(null);
      
      // Delete in the correct order to avoid foreign key constraint violations
      
      // 1. Delete attendance records first
      const { error: attendanceError } = await supabase
        .from('attendance_records')
        .delete()
        .eq('student_id', deletingStudent.id);

      if (attendanceError) {
        console.error('Error deleting attendance records:', attendanceError);
        throw new Error('حدث خطأ أثناء حذف سجلات الحضور');
      }

      // 2. Delete certificates
      const { error: certificatesError } = await supabase
        .from('certificates')
        .delete()
        .eq('student_id', deletingStudent.id);

      if (certificatesError) {
        console.error('Error deleting certificates:', certificatesError);
        throw new Error('حدث خطأ أثناء حذف الشهادات');
      }

      // 3. Delete payments
      const { error: paymentsError } = await supabase
        .from('payments')
        .delete()
        .eq('student_id', deletingStudent.id);

      if (paymentsError) {
        console.error('Error deleting payments:', paymentsError);
        throw new Error('حدث خطأ أثناء حذف المدفوعات');
      }

      // 4. Delete enrollments
      const { error: enrollmentsError } = await supabase
        .from('enrollments')
        .delete()
        .eq('student_id', deletingStudent.id);

      if (enrollmentsError) {
        console.error('Error deleting enrollments:', enrollmentsError);
        throw new Error('حدث خطأ أثناء حذف التسجيلات');
      }

      // 5. Finally delete the student
      const { error: studentError } = await supabase
        .from('students')
        .delete()
        .eq('id', deletingStudent.id);

      if (studentError) {
        console.error('Error deleting student:', studentError);
        throw new Error('حدث خطأ أثناء حذف المتدرب');
      }

      // Update local state
      setStudents(prev => prev.filter(student => student.id !== deletingStudent.id));
      setEnrollments(prev => prev.filter(enrollment => enrollment.student_id !== deletingStudent.id));
      
      setShowDeleteModal(false);
      setDeletingStudent(null);
      
      // Show success message
      alert('تم حذف المتدرب وجميع البيانات المرتبطة به بنجاح');
      
    } catch (error) {
      console.error('Error deleting student:', error);
      if (error instanceof Error) {
        setFormError(error.message);
      } else {
        setFormError('حدث خطأ أثناء حذف المتدرب');
      }
    }
  };

  const handleViewPayments = (studentId: string) => {
    setSelectedStudentId(studentId);
    setActiveView('payments');
  };

  const handleViewAttendance = (studentId: string) => {
    setSelectedStudentId(studentId);
    setActiveView('attendance');
  };

  const handleViewCertificates = (studentId: string) => {
    setSelectedStudentId(studentId);
    setActiveView('certificates');
  };

  const handleBackToList = () => {
    setActiveView('list');
    setSelectedStudentId(null);
  };

  const handleStatusUpdate = () => {
    loadData();
    setShowStatusModal(false);
    setSelectedEnrollment(null);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-blue-100 text-blue-800';
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'withdrawn':
        return 'bg-red-100 text-red-800';
      case 'postponed':
        return 'bg-yellow-100 text-yellow-800';
      case 'cancelled':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    const statusMap: { [key: string]: string } = {
      active: 'نشط',
      completed: 'مكتمل',
      withdrawn: 'منسحب',
      postponed: 'مؤجل',
      cancelled: 'ملغي'
    };
    return statusMap[status] || status;
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <CheckCircle className="h-4 w-4" />;
      case 'completed':
        return <CheckCircle className="h-4 w-4" />;
      case 'withdrawn':
        return <XCircle className="h-4 w-4" />;
      case 'postponed':
        return <Pause className="h-4 w-4" />;
      case 'cancelled':
        return <XCircle className="h-4 w-4" />;
      default:
        return null;
    }
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'غير محدد';
    return new Date(dateString).toLocaleDateString('ar-SA');
  };

  const filteredStudents = students.filter(student => {
    const searchLower = searchTerm.toLowerCase();
    return (
      student.name_ar.toLowerCase().includes(searchLower) ||
      student.name_en.toLowerCase().includes(searchLower) ||
      student.email.toLowerCase().includes(searchLower) ||
      student.phone.includes(searchTerm) ||
      student.alternative_phone?.includes(searchTerm) ||
      student.id_number?.includes(searchTerm)
    );
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (activeView === 'payments' && selectedStudentId) {
    return (
      <div>
        <button
          onClick={handleBackToList}
          className="mb-4 flex items-center gap-2 text-primary hover:text-primary-dark"
        >
          <FileText className="h-5 w-5" />
          العودة لقائمة المتدربين
        </button>
        <PaymentManagement studentId={selectedStudentId} />
      </div>
    );
  }

  if (activeView === 'attendance' && selectedStudentId) {
    return (
      <div>
        <button
          onClick={handleBackToList}
          className="mb-4 flex items-center gap-2 text-primary hover:text-primary-dark"
        >
          <FileText className="h-5 w-5" />
          العودة لقائمة المتدربين
        </button>
        <StudentAttendance studentId={selectedStudentId} />
      </div>
    );
  }

  if (activeView === 'certificates' && selectedStudentId) {
    return (
      <div>
        <button
          onClick={handleBackToList}
          className="mb-4 flex items-center gap-2 text-primary hover:text-primary-dark"
        >
          <FileText className="h-5 w-5" />
          العودة لقائمة المتدربين
        </button>
        <CertificatesList studentId={selectedStudentId} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-primary">إدارة المتدربين</h2>
        <button
          onClick={() => setShowAddModal(true)}
          className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary-dark flex items-center gap-2"
        >
          <Plus className="h-5 w-5" />
          إضافة متدرب
        </button>
      </div>

      <div className="relative">
        <input
          type="text"
          placeholder="البحث في المتدربين..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full p-2 pr-10 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
        />
        <Search className="absolute right-3 top-2.5 h-5 w-5 text-gray-400" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredStudents.map(student => (
          <div key={student.id} className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="p-6">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{student.name_ar}</h3>
                  <p className="text-sm text-gray-600">{student.name_en}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setSelectedStudent(student);
                      setShowEnrollModal(true);
                    }}
                    className="text-primary hover:text-primary-dark"
                    title="تسجيل في دورة"
                  >
                    <BookOpen className="h-5 w-5" />
                  </button>
                  <button
                    onClick={() => handleViewPayments(student.id)}
                    className="text-gray-400 hover:text-primary"
                    title="المدفوعات"
                  >
                    <CreditCard className="h-5 w-5" />
                  </button>
                  <button
                    onClick={() => handleViewAttendance(student.id)}
                    className="text-gray-400 hover:text-primary"
                    title="الحضور والغياب"
                  >
                    <Clock className="h-5 w-5" />
                  </button>
                  <button
                    onClick={() => handleViewCertificates(student.id)}
                    className="text-gray-400 hover:text-primary"
                    title="الشهادات"
                  >
                    <GraduationCap className="h-5 w-5" />
                  </button>
                  <button
                    onClick={() => {
                      setEditingStudent(student);
                      setShowEditModal(true);
                    }}
                    className="text-gray-400 hover:text-primary"
                    title="تعديل"
                  >
                    <Edit className="h-5 w-5" />
                  </button>
                  <button
                    onClick={() => {
                      setDeletingStudent(student);
                      setShowDeleteModal(true);
                    }}
                    className="text-gray-400 hover:text-red-600"
                    title="حذف"
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                </div>
              </div>

              <div className="mt-4 space-y-3">
                <div className="flex items-center text-gray-600">
                  <Mail className="h-5 w-5 ml-2" />
                  <span>{student.email}</span>
                </div>

                <div className="flex items-center text-gray-600">
                  <Phone className="h-5 w-5 ml-2" />
                  <span>{student.phone}</span>
                </div>

                {student.alternative_phone && (
                  <div className="flex items-center text-gray-600">
                    <Phone className="h-5 w-5 ml-2" />
                    <span>رقم بديل: {student.alternative_phone}</span>
                  </div>
                )}

                <div className="flex items-center text-gray-600">
                  <MapPin className="h-5 w-5 ml-2" />
                  <span>{student.address}</span>
                </div>

                {student.id_number && (
                  <div className="flex items-center text-gray-600">
                    <FileText className="h-5 w-5 ml-2" />
                    <span>رقم الهوية: {student.id_number}</span>
                  </div>
                )}

                {student.birth_date && (
                  <div className="flex items-center text-gray-600">
                    <Calendar className="h-5 w-5 ml-2" />
                    <span>تاريخ الميلاد: {student.birth_date}</span>
                  </div>
                )}

                {student.birth_place && (
                  <div className="flex items-center text-gray-600">
                    <Globe className="h-5 w-5 ml-2" />
                    <span>مكان الميلاد: {student.birth_place}</span>
                  </div>
                )}

                <div className="mt-4">
                  <h4 className="text-sm font-medium text-gray-700 mb-2">الدورات المسجل فيها:</h4>
                  <div className="space-y-2">
                    {enrollments
                      .filter(e => e.student_id === student.id)
                      .map(enrollment => (
                        <div
                          key={enrollment.id}
                          className="flex items-center justify-between bg-gray-50 p-2 rounded-lg"
                        >
                          <div className="flex-1">
                            <span className="text-sm font-medium">{enrollment.courses?.title_ar}</span>
                            {(enrollment.course_start_date || enrollment.course_end_date) && (
                              <div className="text-xs text-gray-500 mt-1">
                                <Calendar className="h-3 w-3 inline ml-1" />
                                {formatDate(enrollment.course_start_date)} - {formatDate(enrollment.course_end_date)}
                              </div>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => {
                                setSelectedEnrollment(enrollment);
                                setCourseDates({
                                  start_date: enrollment.course_start_date || '',
                                  end_date: enrollment.course_end_date || ''
                                });
                                setShowDatesModal(true);
                              }}
                              className="text-blue-600 hover:text-blue-800"
                              title="تحديد تواريخ الدورة"
                            >
                              <Calendar className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => {
                                setSelectedEnrollment(enrollment);
                                setShowStatusModal(true);
                              }}
                              className="text-primary hover:text-primary-dark"
                              title="إدارة الحالة"
                            >
                              <Settings className="h-4 w-4" />
                            </button>
                            <span className={`text-xs px-2 py-1 rounded-full flex items-center gap-1 ${getStatusColor(enrollment.status)}`}>
                              {getStatusIcon(enrollment.status)}
                              {getStatusText(enrollment.status)}
                            </span>
                            {enrollment.grade && (
                              <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full">
                                {enrollment.grade}%
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Course Dates Modal */}
      {showDatesModal && selectedEnrollment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-primary">تحديد تواريخ الدورة</h3>
              <button
                onClick={() => {
                  setShowDatesModal(false);
                  setSelectedEnrollment(null);
                  setCourseDates({ start_date: '', end_date: '' });
                  setFormError(null);
                }}
                className="text-gray-500 hover:text-gray-700"
              >
                <XIcon className="h-6 w-6" />
              </button>
            </div>

            {formError && (
              <div className="mb-4 p-3 bg-red-100 border border-red-200 text-red-700 rounded-lg flex items-center gap-2">
                <AlertCircle className="h-5 w-5 flex-shrink-0" />
                <p>{formError}</p>
              </div>
            )}

            <form onSubmit={handleUpdateCourseDates} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  الدورة
                </label>
                <input
                  type="text"
                  value={selectedEnrollment.courses?.title_ar}
                  className="w-full p-2 border rounded-lg bg-gray-50"
                  disabled
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  تاريخ بداية الدورة للمتدرب
                </label>
                <input
                  type="date"
                  value={courseDates.start_date}
                  onChange={(e) => setCourseDates({ ...courseDates, start_date: e.target.value })}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  تاريخ نهاية الدورة للمتدرب
                </label>
                <input
                  type="date"
                  value={courseDates.end_date}
                  onChange={(e) => setCourseDates({ ...courseDates, end_date: e.target.value })}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowDatesModal(false);
                    setSelectedEnrollment(null);
                    setCourseDates({ start_date: '', end_date: '' });
                    setFormError(null);
                  }}
                  className="px-4 py-2 border rounded-lg text-gray-600 hover:bg-gray-50"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark"
                >
                  حفظ التواريخ
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Student Status Manager Modal */}
      {showStatusModal && selectedEnrollment && (
        <StudentStatusManager
          enrollment={selectedEnrollment}
          onStatusUpdate={handleStatusUpdate}
          onClose={() => {
            setShowStatusModal(false);
            setSelectedEnrollment(null);
          }}
        />
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && deletingStudent && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-red-600">حذف المتدرب</h3>
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setDeletingStudent(null);
                  setFormError(null);
                }}
                className="text-gray-500 hover:text-gray-700"
              >
                <XIcon className="h-6 w-6" />
              </button>
            </div>

            {formError && (
              <div className="mb-4 p-3 bg-red-100 border border-red-200 text-red-700 rounded-lg flex items-center gap-2">
                <AlertCircle className="h-5 w-5 flex-shrink-0" />
                <p>{formError}</p>
              </div>
            )}

            <div className="mb-6">
              <p className="text-gray-700 mb-4">
                هل أنت متأكد من حذف المتدرب "{deletingStudent.name_ar}"؟
              </p>
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex items-start gap-2">
                  <AlertCircle className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-yellow-800">
                    <p className="font-medium mb-2">تحذير: هذا الإجراء سيؤدي إلى حذف:</p>
                    <ul className="list-disc list-inside space-y-1">
                      <li>جميع تسجيلات المتدرب في الدورات</li>
                      <li>جميع المدفوعات المرتبطة بالمتدرب</li>
                      <li>جميع سجلات الحضور والغياب</li>
                      <li>جميع الشهادات الصادرة للمتدرب</li>
                    </ul>
                    <p className="mt-2 font-medium text-red-600">
                      هذا الإجراء لا يمكن التراجع عنه!
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowDeleteModal(false);
                  setDeletingStudent(null);
                  setFormError(null);
                }}
                className="px-4 py-2 border rounded-lg text-gray-600 hover:bg-gray-50"
              >
                إلغاء
              </button>
              <button
                onClick={handleDeleteStudent}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                حذف نهائياً
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Enroll Student Modal */}
      {showEnrollModal && selectedStudent && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-primary">تسجيل في دورة جديدة</h3>
              <button
                onClick={() => {
                  setShowEnrollModal(false);
                  setSelectedStudent(null);
                  setSelectedCourse('');
                  setCourseDates({ start_date: '', end_date: '' });
                  setFormError(null);
                }}
                className="text-gray-500 hover:text-gray-700"
              >
                <XIcon className="h-6 w-6" />
              </button>
            </div>

            {formError && (
              <div className="mb-4 p-3 bg-red-100 border border-red-200 text-red-700 rounded-lg flex items-center gap-2">
                <AlertCircle className="h-5 w-5 flex-shrink-0" />
                <p>{formError}</p>
              </div>
            )}

            <form onSubmit={handleEnrollStudent} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  المتدرب
                </label>
                <input
                  type="text"
                  value={selectedStudent.name_ar}
                  className="w-full p-2 border rounded-lg bg-gray-50"
                  disabled
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  الدورة
                </label>
                <select
                  value={selectedCourse}
                  onChange={(e) => setSelectedCourse(e.target.value)}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                  required
                >
                  <option value="">اختر الدورة</option>
                  {courses.map(course => (
                    <option key={course.id} value={course.id}>
                      {course.title_ar} - ₪{course.price}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  تاريخ بداية الدورة للمتدرب
                </label>
                <input
                  type="date"
                  value={courseDates.start_date}
                  onChange={(e) => setCourseDates({ ...courseDates, start_date: e.target.value })}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  تاريخ نهاية الدورة للمتدرب
                </label>
                <input
                  type="date"
                  value={courseDates.end_date}
                  onChange={(e) => setCourseDates({ ...courseDates, end_date: e.target.value })}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowEnrollModal(false);
                    setSelectedStudent(null);
                    setSelectedCourse('');
                    setCourseDates({ start_date: '', end_date: '' });
                    setFormError(null);
                  }}
                  className="px-4 py-2 border rounded-lg text-gray-600 hover:bg-gray-50"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark"
                >
                  تسجيل
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Grade Modal */}
      {showGradeModal && selectedEnrollment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-primary">إنهاء الدورة وتعيين التقدير</h3>
              <button
                onClick={() => {
                  setShowGradeModal(false);
                  setSelectedEnrollment(null);
                  setGrade(0);
                  setFormError(null);
                }}
                className="text-gray-500 hover:text-gray-700"
              >
                <XIcon className="h-6 w-6" />
              </button>
            </div>

            {formError && (
              <div className="mb-4 p-3 bg-red-100 border border-red-200 text-red-700 rounded-lg flex items-center gap-2">
                <AlertCircle className="h-5 w-5 flex-shrink-0" />
                <p>{formError}</p>
              </div>
            )}

            <form onSubmit={handleUpdateGrade} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  الدورة
                </label>
                <input
                  type="text"
                  value={selectedEnrollment.courses?.title_ar}
                  className="w-full p-2 border rounded-lg bg-gray-50"
                  disabled
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  التقدير (%)
                </label>
                <input
                  type="number"
                  value={grade}
                  onChange={(e) => setGrade(Number(e.target.value))}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                  required
                  min="0"
                  max="100"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowGradeModal(false);
                    setSelectedEnrollment(null);
                    setGrade(0);
                    setFormError(null);
                  }}
                  className="px-4 py-2 border rounded-lg text-gray-600 hover:bg-gray-50"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark"
                >
                  حفظ وإنهاء الدورة
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Student Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-primary">إضافة متدرب جديد</h3>
              <button
                onClick={() => {
                  setShowAddModal(false);
                  setFormError(null);
                }}
                className="text-gray-500 hover:text-gray-700"
              >
                <XIcon className="h-6 w-6" />
              </button>
            </div>

            {formError && (
              <div className="mb-4 p-3 bg-red-100 border border-red-200 text-red-700 rounded-lg flex items-center gap-2">
                <AlertCircle className="h-5 w-5 flex-shrink-0" />
                <p>{formError}</p>
              </div>
            )}

            <form onSubmit={handleAddStudent} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  الاسم بالعربية
                </label>
                <input
                  type="text"
                  value={newStudent.name_ar}
                  onChange={(e) => setNewStudent({ ...newStudent, name_ar: e.target.value })}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  الاسم بالإنجليزية
                </label>
                <input
                  type="text"
                  value={newStudent.name_en}
                  onChange={(e) => setNewStudent({ ...newStudent, name_en: e.target.value })}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                  required
                  dir="ltr"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  رقم الهوية
                </label>
                <input
                  type="text"
                  value={newStudent.id_number}
                  onChange={(e) => setNewStudent({ ...newStudent, id_number: e.target.value })}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  رقم الهاتف
                </label>
                <input
                  type="tel"
                  value={newStudent.phone}
                  onChange={(e) => setNewStudent({ ...newStudent, phone: e.target.value })}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  رقم بديل
                </label>
                <input
                  type="tel"
                  value={newStudent.alternative_phone}
                  onChange={(e) => setNewStudent({ ...newStudent, alternative_phone: e.target.value })}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  البريد الإلكتروني
                </label>
                <input
                  type="email"
                  value={newStudent.email}
                  onChange={(e) => setNewStudent({ ...newStudent, email: e.target.value })}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  العنوان
                </label>
                <input
                  type="text"
                  value={newStudent.address}
                  onChange={(e) => setNewStudent({ ...newStudent, address: e.target.value })}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  تاريخ الميلاد
                </label>
                <input
                  type="date"
                  value={newStudent.birth_date}
                  onChange={(e) => setNewStudent({ ...newStudent, birth_date: e.target.value })}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  مكان الميلاد
                </label>
                <input
                  type="text"
                  value={newStudent.birth_place}
                  onChange={(e) => setNewStudent({ ...newStudent, birth_place: e.target.value })}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  مكان الميلاد بالإنجليزية
                </label>
                <input
                  type="text"
                  value={newStudent.birth_place_en}
                  onChange={(e) => setNewStudent({ ...newStudent, birth_place_en: e.target.value })}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                  dir="ltr"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddModal(false);
                    setFormError(null);
                  }}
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

      {/* Edit Student Modal */}
      {showEditModal && editingStudent && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-primary">تعديل بيانات المتدرب</h3>
              <button
                onClick={() => {
                  setShowEditModal(false);
                  setEditingStudent(null);
                  setFormError(null);
                }}
                className="text-gray-500 hover:text-gray-700"
              >
                <XIcon className="h-6 w-6" />
              </button>
            </div>

            {formError && (
              <div className="mb-4 p-3 bg-red-100 border border-red-200 text-red-700 rounded-lg flex items-center gap-2">
                <AlertCircle className="h-5 w-5 flex-shrink-0" />
                <p>{formError}</p>
              </div>
            )}

            <form onSubmit={handleUpdateStudent} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  الاسم بالعربية
                </label>
                <input
                  type="text"
                  value={editingStudent.name_ar}
                  onChange={(e) => setEditingStudent({ ...editingStudent, name_ar: e.target.value })}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  الاسم بالإنجليزية
                </label>
                <input
                  type="text"
                  value={editingStudent.name_en}
                  onChange={(e) => setEditingStudent({ ...editingStudent, name_en: e.target.value })}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                  required
                  dir="ltr"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  رقم الهوية
                </label>
                <input
                  type="text"
                  value={editingStudent.id_number}
                  onChange={(e) => setEditingStudent({ ...editingStudent, id_number: e.target.value })}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  رقم الهاتف
                </label>
                <input
                  type="tel"
                  value={editingStudent.phone}
                  onChange={(e) => setEditingStudent({ ...editingStudent, phone: e.target.value })}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  رقم بديل
                </label>
                <input
                  type="tel"
                  value={editingStudent.alternative_phone}
                  onChange={(e) => setEditingStudent({ ...editingStudent, alternative_phone: e.target.value })}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  البريد الإلكتروني
                </label>
                <input
                  type="email"
                  value={editingStudent.email}
                  onChange={(e) => setEditingStudent({ ...editingStudent, email: e.target.value })}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  العنوان
                </label>
                <input
                  type="text"
                  value={editingStudent.address}
                  onChange={(e) => setEditingStudent({ ...editingStudent, address: e.target.value })}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  تاريخ الميلاد
                </label>
                <input
                  type="date"
                  value={editingStudent.birth_date}
                  onChange={(e) => setEditingStudent({ ...editingStudent, birth_date: e.target.value })}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  مكان الميلاد
                </label>
                <input
                  type="text"
                  value={editingStudent.birth_place}
                  onChange={(e) => setEditingStudent({ ...editingStudent, birth_place: e.target.value })}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  مكان الميلاد بالإنجليزية
                </label>
                <input
                  type="text"
                  value={editingStudent.birth_place_en}
                  onChange={(e) => setEditingStudent({ ...editingStudent, birth_place_en: e.target.value })}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                  dir="ltr"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowEditModal(false);
                    setEditingStudent(null);
                    setFormError(null);
                  }}
                  className="px-4 py-2 border rounded-lg text-gray-600 hover:bg-gray-50"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark"
                >
                  حفظ التغييرات
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentManagement;