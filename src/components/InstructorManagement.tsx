import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { 
  Search, 
  Plus, 
  Edit, 
  X as XIcon,
  GraduationCap,
  Mail,
  Phone,
  BookOpen
} from 'lucide-react';

interface Instructor {
  id: string;
  name_ar: string;
  specialization: string;
  phone: string;
  email: string;
  created_at: string;
}

interface Course {
  id: string;
  title_ar: string;
  instructor_id: string;
}

const InstructorManagement: React.FC = () => {
  const [instructors, setInstructors] = useState<Instructor[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingInstructor, setEditingInstructor] = useState<Instructor | null>(null);
  const [newInstructor, setNewInstructor] = useState<Partial<Instructor>>({
    name_ar: '',
    specialization: '',
    phone: '',
    email: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [instructorsData, coursesData] = await Promise.all([
        supabase
          .from('instructors')
          .select('*')
          .order('name_ar', { ascending: true }),
        supabase
          .from('courses')
          .select('id, title_ar, instructor_id')
      ]);

      if (instructorsData.error) throw instructorsData.error;
      if (coursesData.error) throw coursesData.error;

      setInstructors(instructorsData.data || []);
      setCourses(coursesData.data || []);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddInstructor = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { data, error } = await supabase
        .from('instructors')
        .insert([newInstructor])
        .select()
        .single();

      if (error) throw error;

      setInstructors(prev => [data, ...prev]);
      setShowAddModal(false);
      setNewInstructor({
        name_ar: '',
        specialization: '',
        phone: '',
        email: ''
      });
    } catch (error) {
      console.error('Error adding instructor:', error);
      alert('حدث خطأ أثناء إضافة المدرب');
    }
  };

  const handleUpdateInstructor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingInstructor) return;

    try {
      const { data, error } = await supabase
        .from('instructors')
        .update({
          name_ar: editingInstructor.name_ar,
          specialization: editingInstructor.specialization,
          phone: editingInstructor.phone,
          email: editingInstructor.email
        })
        .eq('id', editingInstructor.id)
        .select()
        .single();

      if (error) throw error;

      setInstructors(prev => prev.map(instructor => 
        instructor.id === editingInstructor.id ? data : instructor
      ));
      setEditingInstructor(null);
    } catch (error) {
      console.error('Error updating instructor:', error);
      alert('حدث خطأ أثناء تحديث بيانات المدرب');
    }
  };

  const getInstructorCourses = (instructorId: string) => {
    return courses.filter(course => course.instructor_id === instructorId);
  };

  const filteredInstructors = instructors.filter(instructor => {
    const searchLower = searchTerm.toLowerCase();
    return (
      instructor.name_ar.toLowerCase().includes(searchLower) ||
      instructor.specialization.toLowerCase().includes(searchLower) ||
      instructor.email.toLowerCase().includes(searchLower)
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
        <h2 className="text-2xl font-bold text-primary">إدارة المدربين</h2>
        <button
          onClick={() => setShowAddModal(true)}
          className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary-dark flex items-center gap-2"
        >
          <Plus className="h-5 w-5" />
          إضافة مدرب
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <input
          type="text"
          placeholder="البحث في المدربين..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full p-2 pr-10 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
        />
        <Search className="absolute right-3 top-2.5 h-5 w-5 text-gray-400" />
      </div>

      {/* Instructors Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredInstructors.map(instructor => {
          const instructorCourses = getInstructorCourses(instructor.id);
          return (
            <div key={instructor.id} className="bg-white rounded-lg shadow-md overflow-hidden">
              <div className="p-6">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{instructor.name_ar}</h3>
                    <p className="text-sm text-gray-600">{instructor.specialization}</p>
                  </div>
                  <button
                    onClick={() => setEditingInstructor(instructor)}
                    className="text-gray-400 hover:text-primary"
                  >
                    <Edit className="h-5 w-5" />
                  </button>
                </div>

                <div className="mt-4 space-y-3">
                  <div className="flex items-center text-gray-600">
                    <Mail className="h-5 w-5 ml-2" />
                    <span>{instructor.email}</span>
                  </div>

                  <div className="flex items-center text-gray-600">
                    <Phone className="h-5 w-5 ml-2" />
                    <span>{instructor.phone}</span>
                  </div>

                  <div className="mt-4">
                    <h4 className="text-sm font-medium text-gray-700 mb-2">الدورات التدريبية:</h4>
                    {instructorCourses.length > 0 ? (
                      <ul className="space-y-1">
                        {instructorCourses.map(course => (
                          <li key={course.id} className="flex items-center text-sm text-gray-600">
                            <BookOpen className="h-4 w-4 ml-1 text-primary" />
                            {course.title_ar}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-sm text-gray-500">لا توجد دورات حالياً</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Instructor Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-primary">إضافة مدرب جديد</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <XIcon className="h-6 w-6" />
              </button>
            </div>

            <form onSubmit={handleAddInstructor} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  الاسم
                </label>
                <input
                  type="text"
                  value={newInstructor.name_ar}
                  onChange={(e) => setNewInstructor({ ...newInstructor, name_ar: e.target.value })}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  التخصص
                </label>
                <input
                  type="text"
                  value={newInstructor.specialization}
                  onChange={(e) => setNewInstructor({ ...newInstructor, specialization: e.target.value })}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  رقم الهاتف
                </label>
                <input
                  type="tel"
                  value={newInstructor.phone}
                  onChange={(e) => setNewInstructor({ ...newInstructor, phone: e.target.value })}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  البريد الإلكتروني
                </label>
                <input
                  type="email"
                  value={newInstructor.email}
                  onChange={(e) => setNewInstructor({ ...newInstructor, email: e.target.value })}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                  required
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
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

      {/* Edit Instructor Modal */}
      {editingInstructor && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-primary">تعديل بيانات المدرب</h3>
              <button
                onClick={() => setEditingInstructor(null)}
                className="text-gray-500 hover:text-gray-700"
              >
                <XIcon className="h-6 w-6" />
              </button>
            </div>

            <form onSubmit={handleUpdateInstructor} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  الاسم
                </label>
                <input
                  type="text"
                  value={editingInstructor.name_ar}
                  onChange={(e) => setEditingInstructor({ ...editingInstructor, name_ar: e.target.value })}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  التخصص
                </label>
                <input
                  type="text"
                  value={editingInstructor.specialization}
                  onChange={(e) => setEditingInstructor({ ...editingInstructor, specialization: e.target.value })}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  رقم الهاتف
                </label>
                <input
                  type="tel"
                  value={editingInstructor.phone}
                  onChange={(e) => setEditingInstructor({ ...editingInstructor, phone: e.target.value })}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  البريد الإلكتروني
                </label>
                <input
                  type="email"
                  value={editingInstructor.email}
                  onChange={(e) => setEditingInstructor({ ...editingInstructor, email: e.target.value })}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                  required
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingInstructor(null)}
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

export default InstructorManagement;