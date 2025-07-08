import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import { 
  User, 
  Calendar, 
  FileText, 
  AlertCircle, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Pause,
  X as XIcon
} from 'lucide-react';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';

interface Enrollment {
  id: string;
  student_id: string;
  course_id: string;
  status: 'active' | 'completed' | 'cancelled' | 'withdrawn' | 'postponed';
  status_change_date: string;
  status_notes?: string;
  grade?: number;
  students?: {
    name_ar: string;
  };
  courses?: {
    title_ar: string;
  };
}

interface StudentStatusManagerProps {
  enrollment: Enrollment;
  onStatusUpdate: () => void;
  onClose: () => void;
}

const StudentStatusManager: React.FC<StudentStatusManagerProps> = ({
  enrollment,
  onStatusUpdate,
  onClose
}) => {
  const [newStatus, setNewStatus] = useState<string>(enrollment.status);
  const [statusNotes, setStatusNotes] = useState<string>(enrollment.status_notes || '');
  const [grade, setGrade] = useState<number>(enrollment.grade || 0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const statusOptions = [
    { value: 'active', label: 'نشط', icon: CheckCircle, color: 'text-green-600' },
    { value: 'completed', label: 'مكتمل', icon: CheckCircle, color: 'text-blue-600' },
    { value: 'withdrawn', label: 'منسحب', icon: XCircle, color: 'text-red-600' },
    { value: 'postponed', label: 'مؤجل', icon: Pause, color: 'text-yellow-600' },
    { value: 'cancelled', label: 'ملغي', icon: XCircle, color: 'text-gray-600' }
  ];

  const handleStatusUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const updateData: any = {
        status: newStatus,
        status_notes: statusNotes || null,
        status_change_date: new Date().toISOString()
      };

      // إضافة الدرجة فقط إذا كانت الحالة مكتملة
      if (newStatus === 'completed') {
        if (grade < 0 || grade > 100) {
          throw new Error('الدرجة يجب أن تكون بين 0 و 100');
        }
        updateData.grade = grade;
      }

      const { error: updateError } = await supabase
        .from('enrollments')
        .update(updateData)
        .eq('id', enrollment.id);

      if (updateError) throw updateError;

      onStatusUpdate();
      onClose();
    } catch (error) {
      console.error('Error updating enrollment status:', error);
      setError(error instanceof Error ? error.message : 'حدث خطأ أثناء تحديث حالة المتدرب');
    } finally {
      setLoading(false);
    }
  };

  const getStatusInfo = (status: string) => {
    return statusOptions.find(option => option.value === status) || statusOptions[0];
  };

  const currentStatusInfo = getStatusInfo(enrollment.status);
  const CurrentStatusIcon = currentStatusInfo.icon;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center">
          <h3 className="text-xl font-bold text-primary">إدارة حالة المتدرب</h3>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <XIcon className="h-6 w-6" />
          </button>
        </div>

        <div className="p-6">
          {/* معلومات المتدرب والدورة */}
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <div className="flex items-center gap-3 mb-3">
              <User className="h-5 w-5 text-primary" />
              <span className="font-medium">المتدرب:</span>
              <span>{enrollment.students?.name_ar}</span>
            </div>
            <div className="flex items-center gap-3 mb-3">
              <FileText className="h-5 w-5 text-primary" />
              <span className="font-medium">الدورة:</span>
              <span>{enrollment.courses?.title_ar}</span>
            </div>
            <div className="flex items-center gap-3">
              <CurrentStatusIcon className={`h-5 w-5 ${currentStatusInfo.color}`} />
              <span className="font-medium">الحالة الحالية:</span>
              <span className={`px-2 py-1 rounded-full text-sm ${currentStatusInfo.color} bg-opacity-10`}>
                {currentStatusInfo.label}
              </span>
            </div>
            {enrollment.status_change_date && (
              <div className="flex items-center gap-3 mt-3">
                <Calendar className="h-5 w-5 text-gray-500" />
                <span className="font-medium">تاريخ آخر تحديث:</span>
                <span className="text-gray-600">
                  {format(new Date(enrollment.status_change_date), 'dd MMM yyyy - HH:mm', { locale: ar })}
                </span>
              </div>
            )}
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-100 border border-red-200 text-red-700 rounded-lg flex items-center gap-2">
              <AlertCircle className="h-5 w-5 flex-shrink-0" />
              <p>{error}</p>
            </div>
          )}

          <form onSubmit={handleStatusUpdate} className="space-y-6">
            {/* اختيار الحالة الجديدة */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                الحالة الجديدة
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {statusOptions.map(option => {
                  const Icon = option.icon;
                  return (
                    <label
                      key={option.value}
                      className={`flex items-center gap-3 p-3 border rounded-lg cursor-pointer transition-colors ${
                        newStatus === option.value
                          ? 'border-primary bg-primary bg-opacity-10'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name="status"
                        value={option.value}
                        checked={newStatus === option.value}
                        onChange={(e) => setNewStatus(e.target.value)}
                        className="sr-only"
                      />
                      <Icon className={`h-5 w-5 ${option.color}`} />
                      <span className="font-medium">{option.label}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* إدخال الدرجة للحالة المكتملة */}
            {newStatus === 'completed' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  الدرجة النهائية (%)
                </label>
                <input
                  type="number"
                  value={grade}
                  onChange={(e) => setGrade(Number(e.target.value))}
                  className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                  min="0"
                  max="100"
                  required
                />
                <p className="mt-1 text-sm text-gray-500">
                  يجب أن تكون الدرجة 60% أو أكثر لإصدار الشهادة
                </p>
              </div>
            )}

            {/* ملاحظات تغيير الحالة */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                ملاحظات تغيير الحالة
              </label>
              <textarea
                value={statusNotes}
                onChange={(e) => setStatusNotes(e.target.value)}
                className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary h-24"
                placeholder="أضف ملاحظات حول سبب تغيير الحالة..."
              />
            </div>

            {/* معلومات إضافية حسب الحالة */}
            {newStatus === 'withdrawn' && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-start gap-2">
                  <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-red-800">
                    <p className="font-medium mb-1">تنبيه: انسحاب المتدرب</p>
                    <p>سيتم تغيير حالة المتدرب إلى "منسحب" ولن يتمكن من الحصول على شهادة إتمام الدورة.</p>
                  </div>
                </div>
              </div>
            )}

            {newStatus === 'cancelled' && (
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <div className="flex items-start gap-2">
                  <AlertCircle className="h-5 w-5 text-gray-600 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-gray-800">
                    <p className="font-medium mb-1">تنبيه: إلغاء التسجيل</p>
                    <p>سيتم إلغاء تسجيل المتدرب في هذه الدورة نهائياً.</p>
                  </div>
                </div>
              </div>
            )}

            {newStatus === 'postponed' && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex items-start gap-2">
                  <Clock className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-yellow-800">
                    <p className="font-medium mb-1">تنبيه: تأجيل الدورة</p>
                    <p>سيتم تأجيل مشاركة المتدرب في هذه الدورة. يمكن إعادة تفعيلها لاحقاً.</p>
                  </div>
                </div>
              </div>
            )}

            {newStatus === 'completed' && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-start gap-2">
                  <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-green-800">
                    <p className="font-medium mb-1">تنبيه: إتمام الدورة</p>
                    <p>سيتم تسجيل إتمام المتدرب للدورة. إذا كانت الدرجة 60% أو أكثر، سيتم إصدار شهادة تلقائياً.</p>
                  </div>
                </div>
              </div>
            )}

            {/* أزرار الإجراءات */}
            <div className="flex justify-end gap-3 pt-4 border-t">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border rounded-lg text-gray-600 hover:bg-gray-50 transition-colors"
                disabled={loading}
              >
                إلغاء
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors disabled:opacity-50 flex items-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    جاري التحديث...
                  </>
                ) : (
                  <>
                    <CheckCircle className="h-4 w-4" />
                    تحديث الحالة
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default StudentStatusManager;