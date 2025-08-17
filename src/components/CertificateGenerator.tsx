import React, { useState, useEffect } from 'react';
import { supabase, auth } from '../lib/supabase';
import { Search, FileText, Download, X as XIcon } from 'lucide-react';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';

interface Student {
  id: string;
  name_ar: string;
  name_en: string;
  id_number: string;
  birth_date: string;
  birth_place: string;
  birth_place_en: string;
}

interface Course {
  id: string;
  title_ar: string;
  title_en: string;
  duration: string;
  start_date: string;
  completion_date: string;
}

interface Enrollment {
  id: string;
  student_id: string;
  course_id: string;
  grade: number;
  enrollment_date: string;
  course_start_date: string;
  course_end_date: string;
  status: string;
  students: Student;
  courses: Course;
}

interface CertificateData {
  traineeName: string;
  traineeNameEn: string;
  idNumber: string;
  birthDate: string;
  birthPlace: string;
  birthPlaceEn: string;
  courseName: string;
  courseNameEn: string;
  startDate: string;
  endDate: string;
  trainingHours: string;
  grade: string;
  gpa: string;
  gpaEn: string;
  issueDate: string;
  certificateNumber: string;
  selectedMinistry: 'labor' | 'education';
}

interface OrganizationSettings {
  name: string;
  logo_url: string | null;
  logo_data: string | null;
  primary_color: string;
}

const CertificateGenerator: React.FC = () => {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showGenerator, setShowGenerator] = useState(false);
  const [selectedEnrollment, setSelectedEnrollment] = useState<Enrollment | null>(null);
  const [orgSettings, setOrgSettings] = useState<OrganizationSettings>({
    name: 'مانستر للتدريب',
    logo_url: 'https://munster.website/wp-content/uploads/2024/09/454411935_821696416756070_5490365345686331266_n.jpg',
    logo_data: null,
    primary_color: '#1c5f7a'
  });
  const [certificateData, setCertificateData] = useState<CertificateData>({
    traineeName: '',
    traineeNameEn: '',
    idNumber: '',
    birthDate: '',
    birthPlace: '',
    birthPlaceEn: '',
    courseName: '',
    courseNameEn: '',
    startDate: '',
    endDate: '',
    trainingHours: '350',
    grade: 'ممتاز',
    gpa: '95%',
    gpaEn: '95%',
    issueDate: format(new Date(), 'yyyy-MM-dd'),
    certificateNumber: '',
    selectedMinistry: 'labor'
  });

  useEffect(() => {
    loadCompletedEnrollments();
    loadOrgSettings();
  }, []);

  const loadOrgSettings = async () => {
    try {
      const settings = await auth.getOrgSettings();
      if (settings) {
        setOrgSettings(settings);
      }
    } catch (error) {
      console.error('Error loading organization settings:', error);
    }
  };

  const loadCompletedEnrollments = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('enrollments')
        .select(`
          *,
          students (
            id,
            name_ar,
            name_en,
            id_number,
            birth_date,
            birth_place,
            birth_place_en
          ),
          courses (
            id,
            title_ar,
            title_en,
            duration,
            start_date,
            completion_date
          )
        `)
        .eq('status', 'completed')
        .gte('grade', 60)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setEnrollments(data || []);
    } catch (error) {
      console.error('Error loading completed enrollments:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateCertificate = (enrollment: Enrollment) => {
    const student = enrollment.students;
    const course = enrollment.courses;
    
    const certificateNumber = `MTC-${student.id_number || enrollment.id.slice(0, 8)}`;
    
    setCertificateData({
      traineeName: student.name_ar,
      traineeNameEn: student.name_en,
      idNumber: student.id_number || '',
      birthDate: student.birth_date || '',
      birthPlace: student.birth_place || '',
      birthPlaceEn: student.birth_place_en || '',
      courseName: course.title_ar,
      courseNameEn: course.title_en || course.title_ar,
      startDate: enrollment.course_start_date || course.start_date,
      endDate: enrollment.course_end_date || course.completion_date || format(new Date(), 'yyyy-MM-dd'),
      trainingHours: course.duration.includes('ساعة') ? course.duration.replace(/[^\d]/g, '') : '350',
      grade: getGradeText(enrollment.grade),
      gpa: `${enrollment.grade}%`,
      gpaEn: `${enrollment.grade}%`,
      issueDate: format(new Date(), 'yyyy-MM-dd'),
      certificateNumber,
      selectedMinistry: 'labor'
    });
    
    setSelectedEnrollment(enrollment);
    setShowGenerator(true);
  };

  const getGradeText = (grade: number): string => {
    if (grade >= 90) return 'ممتاز';
    if (grade >= 80) return 'جيد جداً';
    if (grade >= 70) return 'جيد';
    return 'مقبول';
  };

  const getGradeTextEn = (arabicGrade: string): string => {
    const gradeMap: { [key: string]: string } = {
      'ممتاز': 'Excellent',
      'جيد جداً': 'Very Good',
      'جيد': 'Good',
      'مقبول': 'Pass'
    };
    return gradeMap[arabicGrade] || arabicGrade;
  };

  const formatDate = (dateString: string): string => {
    if (!dateString) return '';
    return format(new Date(dateString), 'dd/MM/yyyy');
  };

  const formatDateArabic = (dateString: string): string => {
    if (!dateString) return '';
    return format(new Date(dateString), 'dd MMMM yyyy', { locale: ar });
  };

  const getLogoUrl = (): string => {
    // استخدام logo_data إذا كان متوفراً، وإلا استخدام logo_url
    if (orgSettings.logo_data) {
      return orgSettings.logo_data;
    }
    return orgSettings.logo_url || 'https://munster.website/wp-content/uploads/2024/09/454411935_821696416756070_5490365345686331266_n.jpg';
  };

  const downloadPDF = async () => {
    try {
      const { default: html2canvas } = await import('html2canvas');
      const { jsPDF } = await import('jspdf');
      
      const certificate = document.getElementById('certificate');
      if (!certificate) return;

      // حفظ الأنماط الأصلية
      const originalTransform = certificate.style.transform;
      const originalWidth = certificate.style.width;
      const originalHeight = certificate.style.height;
      
      // تطبيق أنماط التصدير مؤقتاً
      certificate.style.transform = 'none';
      certificate.style.width = '1123px';
      certificate.style.height = '794px';
      
      const canvas = await html2canvas(certificate, {
        scale: 2,
        useCORS: true,
        allowTaint: false,
        backgroundColor: '#ffffff'
      });

      // استعادة الأنماط الأصلية
      certificate.style.transform = originalTransform;
      certificate.style.width = originalWidth;
      certificate.style.height = originalHeight;

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4'
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`${certificateData.traineeName}_certificate.pdf`);
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('حدث خطأ أثناء تحميل الشهادة');
    }
  };

  const filteredEnrollments = enrollments.filter(enrollment => {
    const searchLower = searchTerm.toLowerCase();
    return (
      enrollment.students?.name_ar.toLowerCase().includes(searchLower) ||
      enrollment.students?.name_en.toLowerCase().includes(searchLower) ||
      enrollment.courses?.title_ar.toLowerCase().includes(searchLower)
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
        <h2 className="text-2xl font-bold text-primary">مولد الشهادات</h2>
      </div>

      {!showGenerator ? (
        <>
          <div className="relative">
            <input
              type="text"
              placeholder="البحث في المتدربين المكملين..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full p-2 pr-10 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
            />
            <Search className="absolute right-3 top-2.5 h-5 w-5 text-gray-400" />
          </div>

          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                      المتدرب
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                      الدورة
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                      التقدير
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                      تواريخ الدورة
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                      الإجراءات
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredEnrollments.map(enrollment => (
                    <tr key={enrollment.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div>
                          <div className="font-medium text-gray-900">
                            {enrollment.students?.name_ar}
                          </div>
                          <div className="text-sm text-gray-500">
                            {enrollment.students?.name_en}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <div className="font-medium text-gray-900">
                            {enrollment.courses?.title_ar}
                          </div>
                          <div className="text-sm text-gray-500">
                            {enrollment.courses?.title_en}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          {enrollment.grade}% - {getGradeText(enrollment.grade)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm">
                          <div>
                            <strong>البداية:</strong> {formatDate(enrollment.course_start_date || enrollment.courses?.start_date)}
                          </div>
                          <div>
                            <strong>النهاية:</strong> {formatDate(enrollment.course_end_date || enrollment.courses?.completion_date)}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <button
                          onClick={() => handleGenerateCertificate(enrollment)}
                          className="text-primary hover:text-primary-dark flex items-center gap-2"
                          title="إنشاء شهادة"
                        >
                          <FileText className="h-5 w-5" />
                          إنشاء شهادة
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <button
              onClick={() => setShowGenerator(false)}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-800"
            >
              <XIcon className="h-5 w-5" />
              العودة للقائمة
            </button>
            <button
              onClick={downloadPDF}
              className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
            >
              <Download className="h-5 w-5" />
              تحميل PDF
            </button>
          </div>

          {/* نموذج تعديل بيانات الشهادة */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-bold text-primary mb-4">تعديل بيانات الشهادة</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  اسم المتدرب (عربي)
                </label>
                <input
                  type="text"
                  value={certificateData.traineeName}
                  onChange={(e) => setCertificateData({...certificateData, traineeName: e.target.value})}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  اسم المتدرب (إنجليزي)
                </label>
                <input
                  type="text"
                  value={certificateData.traineeNameEn}
                  onChange={(e) => setCertificateData({...certificateData, traineeNameEn: e.target.value})}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  رقم الهوية
                </label>
                <input
                  type="text"
                  value={certificateData.idNumber}
                  onChange={(e) => setCertificateData({...certificateData, idNumber: e.target.value})}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  تاريخ بداية الدورة
                </label>
                <input
                  type="date"
                  value={certificateData.startDate}
                  onChange={(e) => setCertificateData({...certificateData, startDate: e.target.value})}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  تاريخ نهاية الدورة
                </label>
                <input
                  type="date"
                  value={certificateData.endDate}
                  onChange={(e) => setCertificateData({...certificateData, endDate: e.target.value})}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  عدد ساعات التدريب
                </label>
                <input
                  type="number"
                  value={certificateData.trainingHours}
                  onChange={(e) => setCertificateData({...certificateData, trainingHours: e.target.value})}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  التقدير
                </label>
                <select
                  value={certificateData.grade}
                  onChange={(e) => setCertificateData({...certificateData, grade: e.target.value})}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                >
                  <option value="ممتاز">ممتاز</option>
                  <option value="جيد جداً">جيد جداً</option>
                  <option value="جيد">جيد</option>
                  <option value="مقبول">مقبول</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  الوزارة المعتمدة
                </label>
                <select
                  value={certificateData.selectedMinistry}
                  onChange={(e) => setCertificateData({...certificateData, selectedMinistry: e.target.value as 'labor' | 'education'})}
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                >
                  <option value="labor">وزارة العمل</option>
                  <option value="education">وزارة التربية والتعليم</option>
                </select>
              </div>
            </div>
          </div>

          {/* عرض الشهادة بحجم A4 بالعرض */}
          <div className="bg-white rounded-lg shadow-md p-4">
            <div 
              id="certificate"
              className="mx-auto bg-white rounded-lg overflow-hidden relative"
              style={{
                width: '1123px',
                height: '794px',
                transform: 'scale(0.6)',
                transformOrigin: 'top center',
                backgroundImage: `url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 200 200"><path d="M40,100 C40,70 70,40 100,40 C130,40 160,70 160,100 C160,130 130,160 100,160 C70,160 40,130 40,100 Z" fill="none" stroke="rgba(59,130,246,0.05)" stroke-width="1"/></svg>')`,
                backgroundPosition: 'center',
                backgroundSize: '200px',
                backgroundRepeat: 'repeat'
              }}
            >
              {/* الإطار الخارجي الأسود الغامق */}
              <div className="absolute inset-0 border-8 border-black rounded-lg z-5"></div>
              
              {/* الإطار الداخلي الأسود */}
              <div className="absolute top-4 left-4 right-4 bottom-4 border-4 border-black rounded-lg z-10"></div>
              
              {/* الإطار الزخرفي الداخلي */}
              <div className="absolute top-8 left-8 right-8 bottom-8 border-2 border-gray-800 rounded-lg z-15"></div>

              {/* الزوايا الحمراء */}
              <div className="absolute top-2 left-2 w-20 h-20 z-20">
                <div className="absolute top-0 left-0 w-full h-full">
                  <div className="absolute top-0 left-0 w-16 h-4 bg-red-600"></div>
                  <div className="absolute top-0 left-0 w-4 h-16 bg-red-600"></div>
                  <div className="absolute top-2 left-2 w-12 h-2 bg-white"></div>
                  <div className="absolute top-2 left-2 w-2 h-12 bg-white"></div>
                </div>
              </div>

              <div className="absolute top-2 right-2 w-20 h-20 z-20">
                <div className="absolute top-0 right-0 w-full h-full">
                  <div className="absolute top-0 right-0 w-16 h-4 bg-red-600"></div>
                  <div className="absolute top-0 right-0 w-4 h-16 bg-red-600"></div>
                  <div className="absolute top-2 right-2 w-12 h-2 bg-white"></div>
                  <div className="absolute top-2 right-2 w-2 h-12 bg-white"></div>
                </div>
              </div>

              <div className="absolute bottom-2 left-2 w-20 h-20 z-20">
                <div className="absolute bottom-0 left-0 w-full h-full">
                  <div className="absolute bottom-0 left-0 w-16 h-4 bg-red-600"></div>
                  <div className="absolute bottom-0 left-0 w-4 h-16 bg-red-600"></div>
                  <div className="absolute bottom-2 left-2 w-12 h-2 bg-white"></div>
                  <div className="absolute bottom-2 left-2 w-2 h-12 bg-white"></div>
                </div>
              </div>

              <div className="absolute bottom-2 right-2 w-20 h-20 z-20">
                <div className="absolute bottom-0 right-0 w-full h-full">
                  <div className="absolute bottom-0 right-0 w-16 h-4 bg-red-600"></div>
                  <div className="absolute bottom-0 right-0 w-4 h-16 bg-red-600"></div>
                  <div className="absolute bottom-2 right-2 w-12 h-2 bg-white"></div>
                  <div className="absolute bottom-2 right-2 w-2 h-12 bg-white"></div>
                </div>
              </div>

              {/* محتوى الشهادة */}
              <div className="relative h-full p-12 z-25">
                {/* الهيدر */}
                <div className="flex items-center justify-between mb-6 relative z-30">
                  <h1 className="text-3xl font-bold text-red-600" style={{fontFamily: 'Times New Roman, serif', textShadow: '2px 2px 4px rgba(255, 71, 87, 0.2)'}}>
                    شهادة
                  </h1>
                  
                  <div className="text-center">
                    <img 
                      src={getLogoUrl()} 
                      alt={orgSettings.name} 
                      className="w-72 h-28 object-contain mx-auto"
                      crossOrigin="anonymous"
                    />
                  </div>
                  
                  <h1 className="text-3xl font-bold text-red-600" style={{fontFamily: 'Times New Roman, serif', textShadow: '2px 2px 4px rgba(255, 71, 87, 0.2)'}}>
                    Certificate
                  </h1>
                </div>

                {/* المحتوى الثنائي اللغة */}
                <div className="flex h-56 gap-8 relative z-30">
                  {/* القسم العربي */}
                  <div className="flex-1 text-right" style={{fontSize: '16px', lineHeight: '1.6'}}>
                    <p><strong> يشهد مركز مانستر للتدريب المهني</strong></p>
                    <p><strong>المتدرب/ة:</strong> <span className="text-red-600 font-bold">{certificateData.traineeName}</span></p>
                    <p><strong>حامل/ة الهوية رقم:</strong> <span className="text-red-600 font-bold">{certificateData.idNumber}</span></p>
                    <p><strong>تاريخ ومكان الولادة:</strong> <span className="text-red-600 font-bold">{certificateData.birthPlace}، {formatDateArabic(certificateData.birthDate)}</span></p>
                    <p><strong>قد أتم بنجاح الدورة التدريبية:</strong></p>
                    <p className="text-xl text-red-600 font-bold my-2">{certificateData.courseName}</p>
                    <p><strong>خلال الفترة من</strong> <span className="text-red-600 font-bold">{formatDate(certificateData.startDate)} إلى {formatDate(certificateData.endDate)}</span></p>
                    <p><strong>بإجمالي ساعات تدريبية:</strong> <span className="text-red-600 font-bold">{certificateData.trainingHours}</span> ساعة تدربيه</p>
                    <p><strong>المعدل:</strong> <span className="text-red-600 font-bold">{certificateData.gpa}</span></p>
                    <p><strong>وبتقدير:</strong> <span className="text-red-600 font-bold">{certificateData.grade}</span></p>
                    <p><strong>تم إصدار هذه الشهادة بتاريخ:</strong> <span className="text-red-600 font-bold">{formatDate(certificateData.issueDate)}</span></p>
                    <p><strong>رقم الشهادة:</strong> <span className="text-red-600 font-bold">{certificateData.certificateNumber}</span></p>
                  </div>

                  {/* الخط الفاصل - زيادة الطول */}
                  <div className="w-1 bg-black h-full"></div>

                  {/* القسم الإنجليزي */}
                  <div className="flex-1 text-left" style={{fontSize: '16px', lineHeight: '1.6'}}>
                    <p><strong>Munster Center for Vocational and Technical Training certifies that</strong></p>
                    <p><strong>The Trainee:</strong> <span className="text-red-600 font-bold">{certificateData.traineeNameEn}</span></p>
                    <p><strong>Holder of ID No:</strong> <span className="text-red-600 font-bold">{certificateData.idNumber}</span></p>
                    <p><strong>Born on:</strong> <span className="text-red-600 font-bold">{certificateData.birthPlaceEn}, {formatDate(certificateData.birthDate)}</span></p>
                    <p><strong>Has successfully completed the training course:</strong></p>
                    <p className="text-xl text-red-600 font-bold my-2">{certificateData.courseNameEn}</p>
                    <p><strong>During the period from</strong> <span className="text-red-600 font-bold">{formatDate(certificateData.startDate)} to {formatDate(certificateData.endDate)}</span></p>
                    <p><strong>Total training hours:</strong> <span className="text-red-600 font-bold">{certificateData.trainingHours}</span> hours traning </p>
                    <p><strong>GPA:</strong> <span className="text-red-600 font-bold">{certificateData.gpaEn}</span></p>
                    <p><strong>With the Grade of:</strong> <span className="text-red-600 font-bold">{getGradeTextEn(certificateData.grade)}</span></p>
                    <p><strong>This certificate is issued on:</strong> <span className="text-red-600 font-bold">{formatDate(certificateData.issueDate)}</span></p>
                    <p><strong>Certificate Number:</strong> <span className="text-red-600 font-bold">{certificateData.certificateNumber}</span></p>
                  </div>
                </div>

                {/* عنوان المركز */}
                <div className="text-center mt-8 relative z-30" style={{fontSize: '16px'}}>
                  <div className="font-bold text-black">مانستر للتدريب</div>
                  <div className="text-gray-700">The Münster Training Center</div>
                  <div className="text-gray-600 text-sm">نابلس / أرض الغزالية - مقابل الباب الخلفي للمجمع التجاري</div>
                </div>

                {/* التوقيعات */}
                <div className="flex justify-between mt-8 relative z-30">
                  {/* توقيع مدير المركز */}
                  <div className="text-center">
                    <div className="w-32 h-1 bg-black mb-2"></div>
                    <p className="font-bold text-sm">مدير مانستر للتدريب</p>
                    <p className="text-xs">Director of The Münster Training Center</p>
                  </div>

                  {/* التوقيع الأوسط - يختلف حسب الوزارة */}
                  <div className="text-center">
                    <div className="w-32 h-1 bg-black mb-2"></div>
                    {certificateData.selectedMinistry === 'labor' ? (
                      <>
                        <p className="font-bold text-sm">وزاره العمل الفلسطينية</p>
                        <p className="text-xs">Minister of Labor</p>
                        <div className="mt-2 text-xs bg-red-100 px-2 py-1 rounded border border-red-300">
                          ختم وزارة العمل الفلسطينية
                        </div>
                      </>
                    ) : (
                      <>
                        <p className="font-bold text-sm">رئيس قسم التعليم العام</p>
                        <p className="text-xs">Head of General Education Department</p>
                        <div className="mt-2 text-xs bg-blue-100 px-2 py-1 rounded border border-blue-300">
                          ختم مديرية التربية والتعليم
                        </div>
                      </>
                    )}
                  </div>

                  {/* التوقيع الثالث - يظهر فقط مع وزارة التربية والتعليم */}
                  {certificateData.selectedMinistry === 'education' && (
                    <div className="text-center">
                      <div className="w-32 h-1 bg-black mb-2"></div>
                      <p className="font-bold text-sm">رئيس قسم التعليم العالي</p>
                      <p className="text-xs">Head of Higher Education Department</p>
                      <div className="mt-2 text-xs bg-blue-100 px-2 py-1 rounded border border-blue-300">
                        ختم مديرية التربية والتعليم
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CertificateGenerator;