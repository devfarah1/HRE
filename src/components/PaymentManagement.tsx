import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { 
  Search, 
  Plus, 
  CreditCard, 
  Calendar,
  Download,
  Filter,
  X as XIcon,
  Edit,
  History,
  AlertCircle,
  ArrowLeft
} from 'lucide-react';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';

interface Payment {
  id: string;
  student_id: string;
  course_id: string;
  amount: number;
  payment_date: string;
  payment_method: 'cash' | 'bank_transfer';
  status: 'paid' | 'partial' | 'unpaid';
  receipt_number: string;
  payment_notes?: string;
  is_refunded: boolean;
  refund_date?: string;
  refund_reason?: string;
  students?: { name_ar: string };
  courses?: { title_ar: string; price: number };
}

interface Student {
  id: string;
  name_ar: string;
}

interface Course {
  id: string;
  title_ar: string;
  price: number;
}

interface PaymentSummary {
  course_id: string;
  course_title: string;
  total_price: number;
  paid_amount: number;
  remaining_amount: number;
  last_payment_date: string | null;
}

interface PaymentManagementProps {
  studentId?: string;
  onBack?: () => void;
}

const PaymentManagement: React.FC<PaymentManagementProps> = ({ studentId, onBack }) => {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dateRange, setDateRange] = useState({
    start: '',
    end: format(new Date(), 'yyyy-MM-dd')
  });
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingPayment, setEditingPayment] = useState<Payment | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [paymentSummaries, setPaymentSummaries] = useState<PaymentSummary[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [newPayment, setNewPayment] = useState<Partial<Payment>>({
    student_id: studentId || '',
    course_id: '',
    amount: 0,
    payment_date: format(new Date(), 'yyyy-MM-dd'),
    payment_method: 'cash',
    status: 'paid',
    receipt_number: '',
    payment_notes: '',
    is_refunded: false
  });

  useEffect(() => {
    loadData();
  }, [studentId]);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Load base data
      const [studentsData, coursesData] = await Promise.all([
        supabase
          .from('students')
          .select('id, name_ar')
          .order('name_ar'),
        supabase
          .from('courses')
          .select('id, title_ar, price')
          .order('title_ar')
      ]);

      if (studentsData.error) throw studentsData.error;
      if (coursesData.error) throw coursesData.error;

      setStudents(studentsData.data || []);
      setCourses(coursesData.data || []);

      // If studentId is provided, load student-specific data
      if (studentId) {
        const student = studentsData.data?.find(s => s.id === studentId);
        setSelectedStudent(student || null);

        // Load student's payments
        const { data: paymentsData, error: paymentsError } = await supabase
          .from('payments')
          .select(`
            *,
            courses (
              title_ar,
              price
            )
          `)
          .eq('student_id', studentId)
          .order('payment_date', { ascending: false });

        if (paymentsError) throw paymentsError;
        setPayments(paymentsData || []);

        // Calculate payment summaries per course
        const summaries: PaymentSummary[] = [];
        const coursePayments = new Map<string, Payment[]>();

        paymentsData?.forEach(payment => {
          const payments = coursePayments.get(payment.course_id) || [];
          payments.push(payment);
          coursePayments.set(payment.course_id, payments);
        });

        coursePayments.forEach((payments, courseId) => {
          const course = coursesData.data?.find(c => c.id === courseId);
          if (course) {
            const totalPaid = payments.reduce((sum, p) => sum + (p.amount || 0), 0);
            const lastPayment = payments.sort((a, b) => 
              new Date(b.payment_date).getTime() - new Date(a.payment_date).getTime()
            )[0];

            summaries.push({
              course_id: courseId,
              course_title: course.title_ar,
              total_price: course.price,
              paid_amount: totalPaid,
              remaining_amount: course.price - totalPaid,
              last_payment_date: lastPayment?.payment_date || null
            });
          }
        });

        setPaymentSummaries(summaries);
      } else {
        // Load all payments if no specific student
        const { data: paymentsData, error: paymentsError } = await supabase
          .from('payments')
          .select(`
            *,
            students (name_ar),
            courses (title_ar, price)
          `)
          .order('payment_date', { ascending: false });

        if (paymentsError) throw paymentsError;
        setPayments(paymentsData || []);
      }
    } catch (error) {
      console.error('Error loading data:', error);
      setFormError('حدث خطأ أثناء تحميل البيانات');
    } finally {
      setLoading(false);
    }
  };

  const handleAddPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    try {
      const receiptNumber = `REC-${Date.now()}`;
      
      const { data, error } = await supabase
        .from('payments')
        .insert([{ ...newPayment, receipt_number: receiptNumber }])
        .select(`
          *,
          students (name_ar),
          courses (title_ar, price)
        `)
        .single();

      if (error) throw error;

      setPayments(prev => [data, ...prev]);
      await loadData(); // Reload to update summaries
      setShowAddModal(false);
      setNewPayment({
        student_id: studentId || '',
        course_id: '',
        amount: 0,
        payment_date: format(new Date(), 'yyyy-MM-dd'),
        payment_method: 'cash',
        status: 'paid',
        receipt_number: '',
        payment_notes: '',
        is_refunded: false
      });
    } catch (error) {
      console.error('Error adding payment:', error);
      setFormError('حدث خطأ أثناء إضافة الدفعة');
    }
  };

  const handleEditPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPayment) return;

    try {
      const { data, error } = await supabase
        .from('payments')
        .update({
          amount: editingPayment.amount,
          payment_date: editingPayment.payment_date,
          payment_method: editingPayment.payment_method,
          status: editingPayment.status,
          payment_notes: editingPayment.payment_notes,
          is_refunded: editingPayment.is_refunded,
          refund_date: editingPayment.is_refunded ? new Date().toISOString() : null,
          refund_reason: editingPayment.refund_reason
        })
        .eq('id', editingPayment.id)
        .select(`
          *,
          students (name_ar),
          courses (title_ar, price)
        `)
        .single();

      if (error) throw error;

      setPayments(prev => prev.map(payment => 
        payment.id === editingPayment.id ? data : payment
      ));
      await loadData(); // Reload to update summaries
      setShowEditModal(false);
      setEditingPayment(null);
    } catch (error) {
      console.error('Error updating payment:', error);
      setFormError('حدث خطأ أثناء تحديث الدفعة');
    }
  };

  const filteredPayments = payments.filter(payment => {
    const matchesSearch = 
      payment.students?.name_ar?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payment.courses?.title_ar?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payment.receipt_number?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = !statusFilter || payment.status === statusFilter;

    const paymentDate = new Date(payment.payment_date);
    const startDate = dateRange.start ? new Date(dateRange.start) : null;
    const endDate = dateRange.end ? new Date(dateRange.end) : null;

    const matchesDate = 
      (!startDate || paymentDate >= startDate) &&
      (!endDate || paymentDate <= endDate);

    return matchesSearch && matchesStatus && matchesDate;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return 'bg-green-100 text-green-800';
      case 'partial':
        return 'bg-yellow-100 text-yellow-800';
      case 'unpaid':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    const statusMap: { [key: string]: string } = {
      paid: 'مدفوع',
      partial: 'مدفوع جزئياً',
      unpaid: 'غير مدفوع'
    };
    return statusMap[status] || status;
  };

  const getMethodText = (method: string) => {
    const methodMap: { [key: string]: string } = {
      cash: 'نقداً',
      bank_transfer: 'تحويل بنكي'
    };
    return methodMap[method] || method;
  };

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
        <div className="flex items-center gap-4">
          {onBack && (
            <button
              onClick={onBack}
              className="flex items-center gap-2 text-primary hover:text-primary-dark"
            >
              <ArrowLeft className="h-5 w-5" />
              رجوع
            </button>
          )}
          <h2 className="text-2xl font-bold text-primary">
            {selectedStudent ? `سجل مدفوعات ${selectedStudent.name_ar}` : 'إدارة المدفوعات'}
          </h2>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary-dark flex items-center gap-2"
        >
          <Plus className="h-5 w-5" />
          إضافة دفعة
        </button>
      </div>

      {selectedStudent && paymentSummaries.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          {paymentSummaries.map(summary => (
            <div key={summary.course_id} className="bg-white rounded-lg shadow-md p-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">{summary.course_title}</h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">المبلغ الكلي:</span>
                  <span className="font-semibold">₪{summary.total_price}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">المبلغ المدفوع:</span>
                  <span className="font-semibold text-green-600">₪{summary.paid_amount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">المبلغ المتبقي:</span>
                  <span className="font-semibold text-red-600">₪{summary.remaining_amount}</span>
                </div>
                {summary.last_payment_date && (
                  <div className="text-sm text-gray-500 mt-2">
                    آخر دفعة: {format(new Date(summary.last_payment_date), 'dd/MM/yyyy')}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="relative">
          <input
            type="text"
            placeholder="البحث..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
          />
          <Search className="absolute right-3 top-2.5 h-5 w-5 text-gray-400" />
        </div>

        <div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
          >
            <option value="">جميع الحالات</option>
            <option value="paid">مدفوع</option>
            <option value="partial">مدفوع جزئياً</option>
            <option value="unpaid">غير مدفوع</option>
          </select>
        </div>

        <div>
          <input
            type="date"
            value={dateRange.start}
            onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
            className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
          />
        </div>

        <div>
          <input
            type="date"
            value={dateRange.end}
            onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
            className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
          />
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                  رقم الإيصال
                </th>
                {!selectedStudent && (
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                    المتدرب
                  </th>
                )}
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                  الدورة
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                  المبلغ
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                  تاريخ الدفع
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                  طريقة الدفع
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                  الحالة
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                  الإجراءات
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                  ملاحظات
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredPayments.map(payment => (
                <tr key={payment.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    {payment.receipt_number}
                  </td>
                  {!selectedStudent && (
                    <td className="px-6 py-4 whitespace-nowrap">
                      {payment.students?.name_ar}
                    </td>
                  )}
                  <td className="px-6 py-4 whitespace-nowrap">
                    {payment.courses?.title_ar}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    ₪{payment.amount}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {format(new Date(payment.payment_date), 'dd MMM yyyy', { locale: ar })}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getMethodText(payment.payment_method)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(payment.status)}`}>
                      {getStatusText(payment.status)}
                    </span>
                    {payment.is_refunded && (
                      <span className="mr-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                        مسترجع
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-4">
                      <button
                        onClick={() => {
                          setEditingPayment(payment);
                          setShowEditModal(true);
                        }}
                        className="text-primary hover:text-primary-dark"
                        title="تعديل"
                      >
                        <Edit className="h-5 w-5" />
                      </button>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {payment.payment_notes || '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Payment Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center">
              <h3 className="text-xl font-bold text-primary">إضافة دفعة جديدة</h3>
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
              <div className="m-6 p-3 bg-red-100 border border-red-200 text-red-700 rounded-lg flex items-center gap-2">
                <AlertCircle className="h-5 w-5 flex-shrink-0" />
                <p>{formError}</p>
              </div>
            )}

            <form onSubmit={handleAddPayment} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {!selectedStudent && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      المتدرب
                    </label>
                    <select
                      value={newPayment.student_id}
                      onChange={(e) => setNewPayment({ ...newPayment, student_id: e.target.value })}
                      className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                      required
                    >
                      <option value="">اختر المتدرب</option>
                      {students.map(student => (
                        <option key={student.id} value={student.id}>
                          {student.name_ar}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    الدورة
                  </label>
                  <select
                    value={newPayment.course_id}
                    onChange={(e) => {
                      const course = courses.find(c => c.id === e.target.value);
                      setNewPayment({ 
                        ...newPayment, 
                        course_id: e.target.value,
                        amount: course?.price || 0
                      });
                    }}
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
                    المبلغ (₪)
                  </label>
                  <input
                    type="number"
                    value={newPayment.amount}
                    onChange={(e) => setNewPayment({ ...newPayment, amount: Number(e.target.value) })}
                    className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                    required
                    min="0"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    تاريخ الدفع
                  </label>
                  <input
                    type="date"
                    value={newPayment.payment_date}
                    onChange={(e) => setNewPayment({ ...newPayment, payment_date: e.target.value })}
                    className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    طريقة الدفع
                  </label>
                  <select
                    value={newPayment.payment_method}
                    onChange={(e) => setNewPayment({ ...newPayment, payment_method: e.target.value as 'cash' | 'bank_transfer' })}
                    className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                    required
                  >
                    <option value="cash">نقداً</option>
                    <option value="bank_transfer">تحويل بنكي</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    حالة الدفع
                  </label>
                  <select
                    value={newPayment.status}
                    onChange={(e) => setNewPayment({ ...newPayment, status: e.target.value as 'paid' | 'partial' | 'unpaid' })}
                    className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                    required
                  >
                    <option value="paid">مدفوع</option>
                    <option value="partial">مدفوع جزئياً</option>
                    <option value="unpaid">غير مدفوع</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ملاحظات
                </label>
                <textarea
                  value={newPayment.payment_notes}
                  onChange={(e) => setNewPayment({ ...newPayment, payment_notes: e.target.value })}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary h-24"
                  placeholder="أضف أي ملاحظات إضافية..."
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

      {/* Edit Payment Modal */}
      {showEditModal && editingPayment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center">
              <h3 className="text-xl font-bold text-primary">تعديل الدفعة</h3>
              <button
                onClick={() => {
                  setShowEditModal(false);
                  setEditingPayment(null);
                  setFormError(null);
                }}
                className="text-gray-500 hover:text-gray-700"
              >
                <XIcon className="h-6 w-6" />
              </button>
            </div>

            {formError && (
              <div className="m-6 p-3 bg-red-100 border border-red-200 text-red-700 rounded-lg flex items-center gap-2">
                <AlertCircle className="h-5 w-5 flex-shrink-0" />
                <p>{formError}</p>
              </div>
            )}

            <form onSubmit={handleEditPayment} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    المتدرب
                  </label>
                  <input
                    type="text"
                    value={editingPayment.students?.name_ar}
                    className="w-full p-2 border rounded-lg bg-gray-50"
                    disabled
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    الدورة
                  </label>
                  <input
                    type="text"
                    value={editingPayment.courses?.title_ar}
                    className="w-full p-2 border rounded-lg bg-gray-50"
                    disabled
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    المبلغ (₪)
                  </label>
                  <input
                    type="number"
                    value={editingPayment.amount}
                    onChange={(e) => setEditingPayment({ ...editingPayment, amount: Number(e.target.value) })}
                    className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                    required
                    min="0"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    تاريخ الدفع
                  </label>
                  <input
                    type="date"
                    value={editingPayment.payment_date}
                    onChange={(e) => setEditingPayment({ ...editingPayment, payment_date: e.target.value })}
                    className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    طريقة الدفع
                  </label>
                  <select
                    value={editingPayment.payment_method}
                    onChange={(e) => setEditingPayment({ ...editingPayment, payment_method: e.target.value as 'cash' | 'bank_transfer' })}
                    className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                    required
                  >
                    <option value="cash">نقداً</option>
                    <option value="bank_transfer">تحويل بنكي</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    حالة الدفع
                  </label>
                  <select
                    value={editingPayment.status}
                    onChange={(e) => setEditingPayment({ ...editingPayment, status: e.target.value as 'paid' | 'partial' | 'unpaid' })}
                    className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                    required
                  >
                    <option value="paid">مدفوع</option>
                    <option value="partial">مدفوع جزئياً</option>
                    <option value="unpaid">غير مدفوع</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-2 mt-4">
                <input
                  type="checkbox"
                  id="is_refunded"
                  checked={editingPayment.is_refunded}
                  onChange={(e) => setEditingPayment({ ...editingPayment, is_refunded: e.target.checked })}
                  className="rounded text-primary focus:ring-primary"
                />
                <label htmlFor="is_refunded" className="text-sm font-medium text-gray-700">
                  استرجاع المبلغ
                </label>
              </div>

              {editingPayment.is_refunded && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    سبب الاسترجاع
                  </label>
                  <textarea
                    value={editingPayment.refund_reason || ''}
                    onChange={(e) => setEditingPayment({ ...editingPayment, refund_reason: e.target.value })}
                    className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary h-24"
                    placeholder="اذكر سبب استرجاع المبلغ..."
                    required={editingPayment.is_refunded}
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ملاحظات
                </label>
                <textarea
                  value={editingPayment.payment_notes || ''}
                  onChange={(e) => setEditingPayment({ ...editingPayment, payment_notes: e.target.value })}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary h-24"
                  placeholder="أضف أي ملاحظات إضافية..."
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowEditModal(false);
                    setEditingPayment(null);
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

export default PaymentManagement;