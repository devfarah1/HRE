import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { 
  Search, 
  Plus, 
  Edit, 
  Calendar,
  Users,
  BookOpen,
  X as XIcon,
  GraduationCap,
  Download,
  AlertCircle,
  Trash2
} from 'lucide-react';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';
import { generateCertificatePDF } from './Certificate';

interface Course {
  id: string;
  title_ar: string;
  title_en: string;
  instructor_id: string;
  price: number;
  duration: string;
  start_date: string;
  max_students: number;
  description: string;
  created_at: string;
  sessions_count: number;
  instructors?: {
    name_ar: string;
  };
}

interface Instructor {
  id: string;
  name_ar: string;
  specialization: string;
}

const CourseManagement: React.FC = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [instructors, setInstructors] = useState<Instructor[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [deletingCourse, setDeletingCourse] = useState<Course | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [newCourse, setNewCourse] = useState<Partial<Course>>({
    title_ar: '',
    title_en: '',
    instructor_id: '',
    price: 0,
    duration: '',
    start_date: '',
    max_students: 20,
    description: '',
    sessions_count: 12
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [coursesData, instructorsData] = await Promise.all([
        supabase
          .from('courses')
          .select(`
            *,
            instructors (
              name_ar
            )
          `)
          .order('start_date', { ascending: true }),
        supabase
          .from('instructors')
          .select('*')
          .order('name_ar', { ascending: true })
      ]);

      if (coursesData.error) throw coursesData.error;
      if (instructorsData.error) throw instructorsData.error;

      setCourses(coursesData.data || []);
      setInstructors(instructorsData.data || []);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const validateCourse = (course: Partial<Course>): string | null => {
    if (!course.title_ar?.trim()) return 'عنوان الدورة بالعربية مطلوب';
    if (!course.title_en?.trim()) return 'عنوان الدورة بالإنجليزية مطلوب';
    if (!course.instructor_id) return 'يجب اختيار المدرب';
    if (!course.price || course.price <= 0) return 'السعر يجب أن يكون أكبر من صفر';
    if (!course.duration?.trim()) return 'مدة الدورة مطلوبة';
    if (!course.start_date) return 'تاريخ البداية مطلوب';
    if (!course.max_students || course.max_students < 1) return 'الحد الأقصى للمتدربين يجب أن يكون أكبر من صفر';
    if (!course.description?.trim()) return 'وصف الدورة مطلوب';
    if (!course.sessions_count || course.sessions_count < 1) return 'عدد الجلسات يجب أن يكون أكبر من صفر';
    return null;
  };

  const handleAddCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const validationError = validateCourse(newCourse);
    if (validationError) {
      setFormError(validationError);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('courses')
        .insert([newCourse])
        .select()
        .single();

      if (error) throw error;

      setCourses(prev => [data, ...prev]);
      setShowAddModal(false);
      setNewCourse({
        title_ar: '',
        title_en: '',
        instructor_id: '',
        price: 0,
        duration: '',
        start_date: '',
        max_students: 20,
        description: '',
        sessions_count: 12
      });
    } catch (error) {
      console.error('Error adding course:', error);
      setFormError('حدث خطأ أثناء إضافة الدورة. يرجى المحاولة مرة أخرى.');
    }
  };

  const handleUpdateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCourse) return;
    setFormError(null);

    const validationError = validateCourse(editingCourse);
    if (validationError) {
      setFormError(validationError);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('courses')
        .update({
          title_ar: editingCourse.title_ar,
          title_en: editingCourse.title_en,
          instructor_id: editingCourse.instructor_id,
          price: editingCourse.price,
          duration: editingCourse.duration,
          start_date: editingCourse.start_date,
          max_students: editingCourse.max_students,
          description: editingCourse.description,
          sessions_count: editingCourse.sessions_count
        })
        .eq('id', editingCourse.id)
        .select()
        .single();

      if (error) throw error;

      setCourses(prev => prev.map(course => 
        course.id === editingCourse.id ? data : course
      ));
      setShowEditModal(false);
      setEditingCourse(null);
    } catch (error) {
      console.error('Error updating course:', error);
      setFormError('حدث خطأ أثناء تحديث بيانات الدورة. يرجى المحاولة مرة أخرى.');
    }
  };

  const handleDeleteCourse = async () => {
    if (!deletingCourse) return;

    try {
      const { error } = await supabase
        .from('courses')
        .delete()
        .eq('id', deletingCourse.id);

      if (error) throw error;

      setCourses(prev => prev.filter(course => course.id !== deletingCourse.id));
      setShowDeleteModal(false);
      setDeletingCourse(null);
    } catch (error) {
      console.error('Error deleting course:', error);
      setFormError('حدث خطأ أثناء حذف الدورة. يرجى المحاولة مرة أخرى.');
    }
  };

  const generateCertificatesForCourse = async (courseId: string) => {
    try {
      // Get course details
      const { data: courseData, error: courseError } = await supabase
        .from('courses')
        .select(`
          *,
          instructors (
            name_ar
          )
        `)
        .eq('id', courseId)
        .single();

      if (courseError) throw courseError;

      // Get enrolled students
      const { data: enrollments, error: enrollmentsError } = await supabase
        .from('enrollments')
        .select(`
          *,
          students (
            name_ar,
            name_en
          )
        `)
        .eq('course_id', courseId)
        .eq('status', 'completed')
        .gte('grade', 60);

      if (enrollmentsError) throw enrollmentsError;

      // Generate certificates for each student
      for (const enrollment of enrollments) {
        const certificateData = {
          studentName: enrollment.students.name_ar,
          studentNameEn: enrollment.students.name_en,
          courseName: courseData.title_ar,
          courseNameEn: courseData.title_en,
          certificateNumber: `CERT-${courseId.slice(0, 4)}-${enrollment.student_id.slice(0, 4)}`,
          issueDate: format(new Date(), 'yyyy/MM/dd'),
          grade: enrollment.grade || 0
        };

        await generateCertificatePDF(certificateData);
      }

      alert(`تم إنشاء ${enrollments.length} شهادة بنجاح`);
    } catch (error) {
      console.error('Error generating certificates:', error);
      alert('حدث خطأ أثناء إنشاء الشهادات');
    }
  };

  const filteredCourses = courses.filter(course => {
    const searchLower = searchTerm.toLowerCase();
    return (
      course.title_ar.toLowerCase().includes(searchLower) ||
      course.title_en?.toLowerCase().includes(searchLower) ||
      course.instructors?.name_ar.toLowerCase().includes(searchLower) ||
      course.description.toLowerCase().includes(searchLower)
    );
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-primary">إدارة الدورات</h2>
        <button
          onClick={() => setShowAddModal(true)}
          className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary-dark flex items-center gap-2"
        >
          <Plus className="h-5 w-5" />
          إضافة دورة
        </button>
      </div>

      <div className="relative">
        <input
          type="text"
          placeholder="البحث في الدورات..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full p-2 pr-10 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
        />
        <Search className="absolute right-3 top-2.5 h-5 w-5 text-gray-400" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCourses.map(course => (
          <div key={course.id} className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="p-6">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{course.title_ar}</h3>
                  <p className="text-sm text-gray-600">{course.title_en}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => generateCertificatesForCourse(course.id)}
                    className="text-primary hover:text-primary-dark"
                    title="إصدار الشهادات"
                  >
                    <Download className="h-5 w-5" />
                  </button>
                  <button
                    onClick={() => {
                      setEditingCourse(course);
                      setShowEditModal(true);
                    }}
                    className="text-gray-400 hover:text-primary"
                    title="تعديل"
                  >
                    <Edit className="h-5 w-5" />
                  </button>
                  <button
                    onClick={() => {
                      setDeletingCourse(course);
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
                  <GraduationCap className="h-5 w-5 ml-2" />
                  <span>{course.instructors?.name_ar}</span>
                </div>

                <div className="flex items-center text-gray-600">
                  <Calendar className="h-5 w-5 ml-2" />
                  <span>{format(new Date(course.start_date), 'dd MMM yyyy', { locale: ar })}</span>
                </div>

                <div className="flex items-center text-gray-600">
                  <BookOpen className="h-5 w-5 ml-2" />
                  <span>{course.duration}</span>
                </div>

                <div className="flex items-center text-gray-600">
                  <Users className="h-5 w-5 ml-2" />
                  <span>الحد الأقصى: {course.max_students} متدرب</span>
                </div>

                <div className="mt-4">
                  <div className="text-lg font-semibold text-primary">
                    ₪{course.price}
                  </div>
                </div>
              </div>

              <p className="mt-4 text-gray-600 text-sm line-clamp-2">
                {course.description}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Add Course Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-primary">إضافة دورة جديدة</h3>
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

            <form onSubmit={handleAddCourse} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  عنوان الدورة بالعربية
                </label>
                <input
                  type="text"
                  value={newCourse.title_ar}
                  onChange={(e) => setNewCourse({ ...newCourse, title_ar: e.target.value })}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  عنوان الدورة بالإنجليزية
                </label>
                <input
                  type="text"
                  value={newCourse.title_en}
                  onChange={(e) => setNewCourse({ ...newCourse, title_en: e.target.value })}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                  required
                  dir="ltr"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  المدرب
                </label>
                <select
                  value={newCourse.instructor_id}
                  onChange={(e) => setNewCourse({ ...newCourse, instructor_id: e.target.value })}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                  required
                >
                  <option value="">اختر المدرب</option>
                  {instructors.map(instructor => (
                    <option key={instructor.id} value={instructor.id}>
                      {instructor.name_ar}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  السعر (₪)
                </label>
                <input
                  type="number"
                  value={newCourse.price}
                  onChange={(e) => setNewCourse({ ...newCourse, price: Number(e.target.value) })}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                  required
                  min="0"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  المدة
                </label>
                <input
                  type="text"
                  value={newCourse.duration}
                  onChange={(e) => setNewCourse({ ...newCourse, duration: e.target.value })}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                  required
                  placeholder="مثال: 3 أشهر"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  تاريخ البداية
                </label>
                <input
                  type="date"
                  value={newCourse.start_date}
                  onChange={(e) => setNewCourse({ ...newCourse, start_date: e.target.value })}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  الحد الأقصى للمتدربين
                </label>
                <input
                  type="number"
                  value={newCourse.max_students}
                  onChange={(e) => setNewCourse({ ...newCourse, max_students: Number(e.target.value) })}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                  required
                  min="1"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  عدد الجلسات
                </label>
                <input
                  type="number"
                  value={newCourse.sessions_count}
                  onChange={(e) => setNewCourse({ ...newCourse, sessions_count: Number(e.target.value) })}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                  required
                  min="1"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  وصف الدورة
                </label>
                <textarea
                  value={newCourse.description}
                  onChange={(e) => setNewCourse({ ...newCourse, description: e.target.value })}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary h-32"
                  required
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

      {/* Edit Course Modal */}
      {showEditModal && editingCourse && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-primary">تعديل الدورة</h3>
              <button
                onClick={() => {
                  setShowEditModal(false);
                  setEditingCourse(null);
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

            <form onSubmit={handleUpdateCourse} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  عنوان الدورة بالعربية
                </label>
                <input
                  type="text"
                  value={editingCourse.title_ar}
                  onChange={(e) => setEditingCourse({ ...editingCourse, title_ar: e.target.value })}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  عنوان الدورة بالإنجليزية
                </label>
                <input
                  type="text"
                  value={editingCourse.title_en}
                  onChange={(e) => setEditingCourse({ ...editingCourse, title_en: e.target.value })}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                  required
                  dir="ltr"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  المدرب
                </label>
                <select
                  value={editingCourse.instructor_id}
                  onChange={(e) => setEditingCourse({ ...editingCourse, instructor_id: e.target.value })}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                  required
                >
                  <option value="">اختر المدرب</option>
                  {instructors.map(instructor => (
                    <option key={instructor.id} value={instructor.id}>
                      {instructor.name_ar}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  السعر (₪)
                </label>
                <input
                  type="number"
                  value={editingCourse.price}
                  onChange={(e) => setEditingCourse({ ...editingCourse, price: Number(e.target.value) })}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                  required
                  min="0"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  المدة
                </label>
                <input
                  type="text"
                  value={editingCourse.duration}
                  onChange={(e) => setEditingCourse({ ...editingCourse, duration: e.target.value })}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  تاريخ البداية
                </label>
                <input
                  type="date"
                  value={editingCourse.start_date}
                  onChange={(e) => setEditingCourse({ ...editingCourse, start_date: e.target.value })}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  الحد الأقصى للمتدربين
                </label>
                <input
                  type="number"
                  value={editingCourse.max_students}
                  onChange={(e) => setEditingCourse({ ...editingCourse, max_students: Number(e.target.value) })}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                  required
                  min="1"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  عدد الجلسات
                </label>
                <input
                  type="number"
                  value={editingCourse.sessions_count}
                  onChange={(e) => setEditingCourse({ ...editingCourse, sessions_count: Number(e.target.value) })}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                  required
                  min="1"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  وصف الدورة
                </label>
                <textarea
                  value={editingCourse.description}
                  onChange={(e) => setEditingCourse({ ...editingCourse, description: e.target.value })}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary h-32"
                  required
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowEditModal(false);
                    setEditingCourse(null);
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

      {/* Delete Confirmation Modal */}
      {showDeleteModal && deletingCourse && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-red-600">حذف الدورة</h3>
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setDeletingCourse(null);
                }}
                className="text-gray-500 hover:text-gray-700"
              >
                <XIcon className="h-6 w-6" />
              </button>
            </div>

            <p className="text-gray-700 mb-6">
              هل أنت متأكد من حذف دورة "{deletingCourse.title_ar}"؟
              <br />
              <span className="text-red-600 text-sm">
                هذا الإجراء لا يمكن التراجع عنه.
              </span>
            </p>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowDeleteModal(false);
                  setDeletingCourse(null);
                }}
                className="px-4 py-2 border rounded-lg text-gray-600 hover:bg-gray-50"
              >
                إلغاء
              </button>
              <button
                onClick={handleDeleteCourse}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                حذف
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CourseManagement;