import React, { useState, useEffect } from 'react';
import { db, Student, Course, AttendanceRecord } from '../lib/supabase';
import { Download, FileText } from 'lucide-react';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';

interface AttendanceReportProps {
  courseId?: string;
  studentId?: string;
}

declare module 'jspdf' {
  interface jsPDF {
    autoTable: (options: any) => jsPDF;
  }
}

const AttendanceReport: React.FC<AttendanceReportProps> = ({ courseId, studentId }) => {
  const [students, setStudents] = useState<Student[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [attendanceData, setAttendanceData] = useState<any[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<string>(courseId || '');
  const [selectedStudent, setSelectedStudent] = useState<string>(studentId || '');
  const [loading, setLoading] = useState(false);
  const [dateRange, setDateRange] = useState({
    startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0]
  });

  // تحميل البيانات الأساسية
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [studentsData, coursesData] = await Promise.all([
          db.students.getAll(),
          db.courses.getAll()
        ]);
        
        setStudents(studentsData);
        setCourses(coursesData);
        
        if (courseId) {
          setSelectedCourse(courseId);
        }
        
        if (studentId) {
          setSelectedStudent(studentId);
        }
      } catch (error) {
        console.error('Error loading data:', error);
      } finally {
        setLoading(false);
      }
    };
    
    loadData();
  }, [courseId, studentId]);

  // تحميل بيانات الحضور عند تغيير المعايير
  useEffect(() => {
    const loadAttendanceData = async () => {
      if (!selectedCourse && !selectedStudent) return;
      
      try {
        setLoading(true);
        
        let data: any[] = [];
        
        if (selectedStudent) {
          // تقرير حضور لطالب محدد
          const records = await db.attendance.getByStudent(selectedStudent);
          
          // تنظيم البيانات حسب الدورة والجلسة
          data = records.map(record => ({
            student: students.find(s => s.id === record.student_id)?.name_ar || '',
            course: record.course_sessions?.courses?.title_ar || '',
            session: record.course_sessions?.title || '',
            date: record.course_sessions?.session_date || '',
            status: record.status,
            notes: record.notes || ''
          }));
        } else if (selectedCourse) {
          // تقرير حضور لدورة محددة
          const sessions = await db.sessions.getByCourse(selectedCourse);
          
          // تحميل سجلات الحضور لكل جلسة
          const allRecords: any[] = [];
          
          for (const session of sessions) {
            const sessionRecords = await db.attendance.getBySession(session.id);
            
            sessionRecords.forEach(record => {
              allRecords.push({
                student: record.students?.name_ar || '',
                course: courses.find(c => c.id === selectedCourse)?.title_ar || '',
                session: session.title,
                date: session.session_date,
                status: record.status,
                notes: record.notes || ''
              });
            });
          }
          
          data = allRecords;
        }
        
        // تصفية البيانات حسب نطاق التاريخ
        data = data.filter(item => {
          const itemDate = new Date(item.date);
          const startDate = new Date(dateRange.startDate);
          const endDate = new Date(dateRange.endDate);
          
          return itemDate >= startDate && itemDate <= endDate;
        });
        
        // ترتيب البيانات حسب التاريخ
        data.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        
        setAttendanceData(data);
      } catch (error) {
        console.error('Error loading attendance data:', error);
      } finally {
        setLoading(false);
      }
    };
    
    loadAttendanceData();
  }, [selectedCourse, selectedStudent, dateRange, students, courses]);

  // تحويل حالة الحضور إلى نص عربي
  const getStatusText = (status: string) => {
    const statusMap: { [key: string]: string } = {
      present: 'حاضر',
      absent: 'غائب',
      late: 'متأخر',
      excused: 'غائب بعذر'
    };
    return statusMap[status] || status;
  };

  // الحصول على لون حالة الحضور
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

  // حساب إحصائيات الحضور
  const calculateStats = () => {
    if (attendanceData.length === 0) return { present: 0, absent: 0, late: 0, excused: 0, total: 0, presentPercentage : 0 };
    
    const stats = {
      present: attendanceData.filter(item => item.status === 'present').length,
      absent: attendanceData.filter(item => item.status === 'absent').length,
      late: attendanceData.filter(item => item.status === 'late').length,
      excused: attendanceData.filter(item => item.status === 'excused').length,
      total: attendanceData.length
    };
    
    const presentPercentage = Math.round((stats.present / stats.total) * 100);
    
    return {
      ...stats,
      presentPercentage
    };
  };

  // تصدير التقرير كملف PDF
  const exportToPDF = () => {
    const stats = calculateStats();
    const doc = new jsPDF();
    
    // إضافة العنوان
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.text('تقرير الحضور والغياب', 105, 15, { align: 'center' });
    
    // إضافة معلومات التقرير
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    
    let reportInfo = '';
    if (selectedStudent) {
      const student = students.find(s => s.id === selectedStudent);
      reportInfo = `تقرير حضور المتدرب: ${student?.name_ar}`;
    } else if (selectedCourse) {
      const course = courses.find(c => c.id === selectedCourse);
      reportInfo = `تقرير حضور دورة: ${course?.title_ar}`;
    }
    
    doc.text(reportInfo, 105, 25, { align: 'center' });
    doc.text(`الفترة: من ${dateRange.startDate} إلى ${dateRange.endDate}`, 105, 35, { align: 'center' });
    
    // إضافة الإحصائيات
    doc.setFillColor(240, 240, 240);
    doc.rect(15, 45, 180, 25, 'F');
    
    doc.setFont('helvetica', 'bold');
    doc.text('ملخص الحضور:', 175, 55, { align: 'right' });
    doc.setFont('helvetica', 'normal');
    doc.text(`عدد الجلسات: ${stats.total}`, 175, 65, { align: 'right' });
    doc.text(`حاضر: ${stats.present} (${stats.presentPercentage}%)`, 130, 65, { align: 'right' });
    doc.text(`غائب: ${stats.absent}`, 85, 65, { align: 'right' });
    doc.text(`متأخر: ${stats.late}`, 40, 65, { align: 'right' });
    
    // إضافة جدول البيانات
    const tableColumn = ["ملاحظات", "الحالة", "التاريخ", "الجلسة", "الدورة", "المتدرب"];
    const tableRows = attendanceData.map(item => [
      item.notes || '-',
      getStatusText(item.status),
      item.date,
      item.session,
      item.course,
      item.student
    ]);
    
    doc.autoTable({
      head: [tableColumn],
      body: tableRows,
      startY: 80,
      theme: 'grid',
      styles: { font: 'helvetica', halign: 'right' },
      headStyles: { fillColor: [26, 95, 122], textColor: [255, 255, 255] }
    });
    
    // إضافة التاريخ والوقت
    const now = new Date();
    doc.setFontSize(10);
    doc.text(`تاريخ التقرير: ${now.toLocaleDateString()} ${now.toLocaleTimeString()}`, 15, 280);
    
    // حفظ الملف
    doc.save('attendance-report.pdf');
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-bold text-primary mb-6">تقرير الحضور والغياب</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              المتدرب
            </label>
            <select
              value={selectedStudent}
              onChange={(e) => setSelectedStudent(e.target.value)}
              className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
            >
              <option value="">جميع المتدربين</option>
              {students.map(student => (
                <option key={student.id} value={student.id}>
                  {student.name_ar}
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              الدورة
            </label>
            <select
              value={selectedCourse}
              onChange={(e) => setSelectedCourse(e.target.value)}
              className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
            >
              <option value="">جميع الدورات</option>
              {courses.map(course => (
                <option key={course.id} value={course.id}>
                  {course.title_ar}
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              من تاريخ
            </label>
            <input
              type="date"
              value={dateRange.startDate}
              onChange={(e) => setDateRange({...dateRange, startDate: e.target.value})}
              className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              إلى تاريخ
            </label>
            <input
              type="date"
              value={dateRange.endDate}
              onChange={(e) => setDateRange({...dateRange, endDate: e.target.value})}
              className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
            />
          </div>
        </div>
        
        {loading ? (
          <div className="text-center py-8">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
            <p className="mt-2 text-gray-600">جاري تحميل البيانات...</p>
          </div>
        ) : attendanceData.length > 0 ? (
          <>
            <div className="mb-6 grid grid-cols-1 md:grid-cols-4 gap-4">
              {Object.entries(calculateStats()).map(([key, value]) => {
                if (key === 'total' || key === 'presentPercentage') return null;
                
                let bgColor = 'bg-gray-100';
                let textColor = 'text-gray-800';
                
                if (key === 'present') {
                  bgColor = 'bg-green-100';
                  textColor = 'text-green-800';
                } else if (key === 'absent') {
                  bgColor = 'bg-red-100';
                  textColor = 'text-red-800';
                } else if (key === 'late') {
                  bgColor = 'bg-yellow-100';
                  textColor = 'text-yellow-800';
                } else if (key === 'excused') {
                  bgColor = 'bg-blue-100';
                  textColor = 'text-blue-800';
                }
                
                return (
                  <div key={key} className={`${bgColor} ${textColor} rounded-lg p-4 text-center`}>
                    <h3 className="text-lg font-semibold">{getStatusText(key)}</h3>
                    <p className="text-2xl font-bold">{value}</p>
                  </div>
                );
              })}
              
              <div className="bg-primary text-white rounded-lg p-4 text-center">
                <h3 className="text-lg font-semibold">نسبة الحضور</h3>
                <p className="text-2xl font-bold">{calculateStats().presentPercentage}%</p>
              </div>
            </div>
            
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">المتدرب</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">الدورة</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">الجلسة</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">التاريخ</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">الحالة</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">ملاحظات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {attendanceData.map((item, index) => (
                      <tr key={index} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">{item.student}</td>
                        <td className="px-6 py-4 whitespace-nowrap">{item.course}</td>
                        <td className="px-6 py-4 whitespace-nowrap">{item.session}</td>
                        <td className="px-6 py-4 whitespace-nowrap">{item.date}</td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(item.status)}`}>
                            {getStatusText(item.status)}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">{item.notes || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            
            <div className="mt-6 flex justify-end">
              <button
                onClick={exportToPDF}
                className="flex items-center bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary-dark transition-colors"
              >
                <FileText className="h-5 w-5 ml-2" />
                تصدير التقرير (PDF)
              </button>
            </div>
          </>
        ) : (
          <div className="text-center py-8 bg-gray-50 rounded-lg">
            <FileText className="h-12 w-12 mx-auto text-gray-400" />
            <p className="mt-2 text-gray-600">لا توجد بيانات للعرض. يرجى تحديد معايير البحث.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AttendanceReport;