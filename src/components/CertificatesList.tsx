import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Search, FileText, Stamp } from 'lucide-react';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';
import { generateCertificatePDF } from './Certificate';

interface Certificate {
  id: string;
  student_id: string;
  course_id: string;
  certificate_number: string;
  issue_date: string;
  students?: {
    name_ar: string;
    name_en: string;
    id_number: string;
    birth_date: string;
    birth_place: string;ئ
  };
  courses?: {
    title_ar: string;
    title_en: string;
    duration: string;
    instructors?: {
      name_ar: string;
    };
  };
  enrollments?: {
    grade: number;
    enrollment_date: string;
  };
}

const CertificatesList: React.FC = () => {
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [watermarkSettings, setWatermarkSettings] = useState<{[key: string]: boolean}>({});

  useEffect(() => {
    loadCertificates();
  }, []);

  const loadCertificates = async () => {
    try {
      setLoading(true);
      setError(null);

      const { data: enrollmentsData, error: enrollmentsError } = await supabase
        .from('enrollments')
        .select(`
          student_id,
          course_id,
          grade,
          enrollment_date,
          students (
            name_ar,
            name_en,
            id_number,
            birth_date,
            birth_place
          ),
          courses (
            title_ar,
            title_en,
            duration,
            instructors (
              name_ar
            )
          )
        `)
        .eq('status', 'completed')
        .gte('grade', 60);

      if (enrollmentsError) throw enrollmentsError;

      // Generate certificates for completed enrollments
      const certificatesData = enrollmentsData?.map((enrollment, index) => ({
        id: `${enrollment.student_id}-${enrollment.course_id}`,
        student_id: enrollment.student_id,
        course_id: enrollment.course_id,
        certificate_number: index + 1,
        issue_date: new Date().toISOString(),
        students: enrollment.students,
        courses: enrollment.courses,
        enrollments: {
          grade: enrollment.grade,
          enrollment_date: enrollment.enrollment_date
        }
      }));

      setCertificates(certificatesData || []);
      
      // Initialize watermark settings for each certificate
      const initialSettings = {};
      certificatesData?.forEach(cert => {
        initialSettings[cert.id] = true;
      });
      setWatermarkSettings(initialSettings);
    } catch (error) {
      console.error('Error loading certificates:', error);
      setError('حدث خطأ أثناء تحميل الشهادات');
    } finally {
      setLoading(false);
    }
  };

  const regenerateCertificate = async (certificate: Certificate) => {
    try {
      const certificateData = {
        studentName: certificate.students?.name_ar || '',
        studentNameEn: certificate.students?.name_en || '',
        courseName: certificate.courses?.title_ar || '',
        courseNameEn: certificate.courses?.title_en || '',
        certificateNumber: parseInt(certificate.certificate_number),
        issueDate: format(new Date(certificate.issue_date), 'yyyy/MM/dd'),
        grade: certificate.enrollments?.grade || 0,
        idNumber: certificate.students?.id_number || '',
        birthDate: certificate.students?.birth_date || '',
        birthPlace: certificate.students?.birth_place || '',
        courseDuration: certificate.courses?.duration || '',
        enrollmentDate: certificate.enrollments?.enrollment_date || '',
        completionDate: format(new Date(), 'yyyy/MM/dd'),
        showWatermark: watermarkSettings[certificate.id]
      };

      await generateCertificatePDF(certificateData);
    } catch (error) {
      console.error('Error regenerating certificate:', error);
      alert('حدث خطأ أثناء إعادة إنشاء الشهادة');
    }
  };

  const toggleWatermark = (certificateId: string) => {
    setWatermarkSettings(prev => ({
      ...prev,
      [certificateId]: !prev[certificateId]
    }));
  };

  const filteredCertificates = certificates.filter(cert => {
    const searchLower = searchTerm.toLowerCase();
    return (
      cert.students?.name_ar.toLowerCase().includes(searchLower) ||
      cert.students?.name_en.toLowerCase().includes(searchLower) ||
      cert.courses?.title_ar.toLowerCase().includes(searchLower) ||
      cert.certificate_number.toString().includes(searchLower)
    );
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-64 space-y-4">
        <div className="text-red-600 text-center">
          <p className="text-lg font-semibold">خطأ في تحميل الشهادات</p>
          <p className="text-sm">{error}</p>
        </div>
        <button 
          onClick={loadCertificates}
          className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors"
        >
          إعادة المحاولة
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-primary">الشهادات</h2>
      </div>

      <div className="relative">
        <input
          type="text"
          placeholder="البحث في الشهادات..."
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
                  رقم الشهادة
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                  اسم المتدرب
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                  الدورة
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                  التقدير
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                  المدرب
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                  الإجراءات
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredCertificates.map(certificate => (
                <tr key={certificate.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    {`MUN-${certificate.certificate_number.toString().padStart(2, '0')}`}
                  </td>
                  <td className="px-6 py-4">
                    <div>
                      <div className="font-medium text-gray-900">{certificate.students?.name_ar}</div>
                      <div className="text-sm text-gray-500">{certificate.students?.name_en}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div>
                      <div className="font-medium text-gray-900">{certificate.courses?.title_ar}</div>
                      <div className="text-sm text-gray-500">{certificate.courses?.title_en}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      {certificate.enrollments?.grade}%
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {certificate.courses?.instructors?.name_ar}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-4">
                      <label className="flex items-center gap-2 text-gray-700">
                        <input
                          type="checkbox"
                          checked={watermarkSettings[certificate.id]}
                          onChange={() => toggleWatermark(certificate.id)}
                          className="rounded text-primary focus:ring-primary"
                        />
                        <Stamp className="h-5 w-5" />
                      </label>
                      <button
                        onClick={() => regenerateCertificate(certificate)}
                        className="text-primary hover:text-primary-dark"
                        title="طباعة الشهادة"
                      >
                        <FileText className="h-5 w-5" />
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
  );
};

export default CertificatesList;