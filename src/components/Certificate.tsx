import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { auth } from '../lib/supabase';

interface CertificateData {
  studentName: string;
  studentNameEn: string;
  courseName: string;
  courseNameEn: string;
  certificateNumber: number;
  issueDate: string;
  grade: number;
  idNumber: string;
  birthDate: string;
  birthPlace: string;
  birthPlaceEn: string;
  courseDuration: string;
  enrollmentDate: string;
  completionDate: string;
  showWatermark?: boolean;
}

const getGradeText = (grade: number): { ar: string; en: string } => {
  if (grade >= 90) return { ar: 'ممتاز', en: 'Excellent' };
  if (grade >= 80) return { ar: 'جيد جداً', en: 'Very Good' };
  if (grade >= 70) return { ar: 'جيد', en: 'Good' };
  return { ar: 'مقبول', en: 'Pass' };
};

const baseStyle = `
  color: #333;
  margin: 4px 0;
  position: relative;
  z-index: 2;
  line-height: 1.3;
`;

const nameStyle = `
  color: #8B0000;
  font-weight: bold;
  font-size: 20px;
`;

const arabicStyle = baseStyle + `
  font-family: Andalus, serif;
  font-size: 18px;
  text-align: right;
  direction: rtl;
`;

const englishStyle = baseStyle + `
  font-family: Georgia, serif;
  font-size: 16px;
  text-align: left;
  direction: ltr;
`;

const courseTitleStyle = `
  color: #8B0000;
  font-weight: bold;
  margin: 10px 0;
  position: relative;
  z-index: 2;
`;

const arabicTitleStyle = courseTitleStyle + `
  font-family: Andalus, serif;
  font-size: 22px;
  text-align: right;
  direction: rtl;
`;

const englishTitleStyle = courseTitleStyle + `
  font-family: Georgia, serif;
  font-size: 18px;
  text-align: left;
  direction: ltr;
`;

const signatureStyle = `
  display: flex;
  justify-content: space-between;
  width: 100%;
  margin-top: 40px;
  padding-top: 20px;
  border-top: 1px solid #eee;
`;

const signatureBoxStyle = `
  text-align: center;
  flex: 1;
`;

const signatureLineStyle = `
  width: 150px;
  height: 2px;
  background: #8B0000;
  margin: 10px auto;
`;

const watermarkStyle = `
  position: absolute;
  bottom: 140px;
  left: 50%;
  transform: translateX(-50%);
  font-family: Andalus, serif;
  font-size: 24px;
  color: rgba(139, 0, 0, 0.3);
  font-weight: bold;
  text-align: center;
  width: 100%;
  z-index: 1;
  pointer-events: none;
`;

export const generateCertificatePDF = async (data: CertificateData) => {
  try {
    const gradeText = getGradeText(data.grade);
    const formattedCertificateNumber = `Mü - ${data.certificateNumber.toString().padStart(2, '0')}`;
    const orgSettings = await auth.getOrgSettings();

    const certificate = document.createElement('div');
    certificate.style.width = '1123px';
    certificate.style.height = '794px';
    certificate.style.position = 'fixed';
    certificate.style.top = '-9999px';
    certificate.style.fontFamily = "Andalus, Georgia, serif";

    certificate.innerHTML = `
      <div style="width:100%;height:100%;position:relative;background-image:url('${orgSettings.certificate_background_url}');background-size:cover;background-position:center;background-repeat:no-repeat;">
        <div style="position:relative;z-index:2;width:100%;height:100%;padding:0 150px;box-sizing:border-box;">
          <div style="height:100%;display:flex;flex-direction:column;justify-content:flex-start;align-items:center;text-align:center;">
            
            <!-- لوجو -->
            <div style="margin-bottom:0;">
              <img 
                src="${orgSettings.logo_url}" 
                alt="${orgSettings.name}" 
                style="width:300px;height:auto;max-height:220px;object-fit:contain;margin-top:-20px;"
                crossorigin="anonymous"
              />
            </div>

            <!-- المحتوى الكامل -->
            <div style="display:flex;width:100%;justify-content:space-between;align-items:stretch;margin-top:-20px;gap:40px;">
              
              <!-- المحتوى العربي -->
              <div style="flex:1;padding:10px;display:flex;flex-direction:column;">
                <div style="text-align:center; margin-bottom:0;">
                  <h1 style="font-family:Andalus; font-size:38px; margin:0; color:#FFD700;">شهادة</h1>
                </div>
                <div style="flex-grow:1;">
                  <p style="${arabicStyle}">يشهد مركز مانستر للتدريب المهني والتقني</p>
                  
                  <p style="${arabicStyle}">بأن المتدرب/ة: <strong style="${nameStyle}">${data.studentName}</strong></p>
                  <p style="${arabicStyle}">حامل/ة الهوية رقم: <strong>${data.idNumber}</strong></p>
                  <p style="${arabicStyle}">تاريخ ومكان الولادة: <strong>${data.birthPlace}، ${data.birthDate}</strong></p>
                  <p style="${arabicStyle}">قد أنهى/ت بنجاح الدورة التدريبية:</p>
                  <p style="${arabicTitleStyle}">${data.courseName}</p>
                  <p style="${arabicStyle}">وذلك خلال الفترة من <strong>${data.enrollmentDate}</strong> إلى <strong>${data.completionDate}</strong></p>
                  <p style="${arabicStyle}">بواقع <strong>(${data.courseDuration})</strong> ساعة تدريبية</p>
                  <p style="${arabicStyle}">وقد حصل/ت على تقدير: <strong>${gradeText.ar}</strong></p>
                  <p style="${arabicStyle}">وبناءً على ما سبق، فقد مُنحت هذه الشهادة.</p>
                  <p style="${arabicStyle}">تم تحريرها بتاريخ: <strong>${data.issueDate}</strong></p>
                  <p style="${arabicStyle}">رقم الشهادة: <strong>${formattedCertificateNumber}</strong></p>
                </div>

                <!-- التوقيع والختم -->
                <div style="${signatureStyle}">
                  <div style="${signatureBoxStyle}">
                    <div style="${signatureLineStyle}"></div>
                    <p style="margin:0;color:#8B0000;font-size:14px;font-weight:bold;font-family:Andalus,serif;">
                      ختم وتوقيع مدير المركز
                    </p>
                  </div>
                </div>
              </div>

              <!-- الخط المزخرف -->
              <div style="display:flex;align-items:center;justify-content:center;">
                <div style="width:4px;height:100%;background:linear-gradient(to bottom, #8B0000, #333, #8B0000);border-radius:2px;opacity:0.7;"></div>
              </div>

              <!-- المحتوى الإنجليزي -->
              <div style="flex:1;padding:10px;display:flex;flex-direction:column;">
                <div style="text-align:center; margin-bottom:0;">
                  <h1 style="font-family:Georgia; font-size:32px; margin:0; color:#FFD700;">Certificate</h1>
                </div>
                <div style="flex-grow:1;">
                  <p style="${englishStyle}">Munster Center for Vocational and Technical Training certifies that</p>
                  <p style="${englishStyle}">Student Name: <strong style="${nameStyle}">${data.studentNameEn}</strong></p>
                  <p style="${englishStyle}">ID Number: <strong>${data.idNumber}</strong></p>
                  <p style="${englishStyle}">Date & Place of Birth: <strong>${data.birthDate}, ${data.birthPlaceEn}</strong></p>
                  <p style="${englishStyle}">Has successfully completed the training course:</p>
                  <p style="${englishTitleStyle}">${data.courseNameEn}</p>
                  <p style="${englishStyle}">From <strong>${data.enrollmentDate}</strong> to <strong>${data.completionDate}</strong></p>
                  <p style="${englishStyle}">Duration: <strong>(${data.courseDuration})</strong> training hours</p>
                  <p style="${englishStyle}">Grade: <strong>${gradeText.en}</strong></p>
                  <p style="${englishStyle}">Accordingly, this certificate has been granted.</p>
                  <p style="${englishStyle}">Issued on: <strong>${data.issueDate}</strong></p>
                  <p style="${englishStyle}">Certificate No: <strong>${formattedCertificateNumber}</strong></p>
                </div>

                <!-- التوقيع والختم -->
                <div style="${signatureStyle}">
                  <div style="${signatureBoxStyle}">
                    <div style="${signatureLineStyle}"></div>
                    <p style="margin:0;color:#8B0000;font-size:14px;font-weight:bold;font-family:Andalus,serif;">
                      ${data.showWatermark ? 'توقيع وختم وزارة العمل' : ''}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            ${data.showWatermark ? `
              <div style="${watermarkStyle}">
                معتمد من وزارة العمل
              </div>
            ` : ''}

            <!-- معلومات المركز -->
            <div style="width:100%;text-align:center;margin-top:60px;border-top:1px solid #eee;padding-top:10px;">
              <p style="margin:5px 0;font-size:14px;color:#555;font-weight:500;">
                <span style="margin:0 10px;font-family:Andalus,serif;">مركز مانستر للتدريب المهني والتقني</span>
                |
                <span style="margin:0 10px;font-family:Georgia,serif;">Munster Center for Vocational and Technical Training</span>
              </p>
              <p style="margin:5px 0;font-size:14px;color:#555;font-weight:500;">
                <span style="margin:0 10px;font-family:Andalus,serif;">نابلس - فلسطين</span>
                |
                <span style="margin:0 10px;font-family:Georgia,serif;">Nablus - Palestine</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(certificate);

    try {
      const canvas = await html2canvas(certificate, {
        scale: 2,
        useCORS: true,
        allowTaint: false,
        backgroundColor: null,
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
      pdf.addImage(imgData, 'PNG', 0, 0, 297, 210);
      pdf.save(`certificate-${formattedCertificateNumber}.pdf`);
    } finally {
      document.body.removeChild(certificate);
    }
  } catch (error) {
    console.error('Error generating certificate:', error);
    throw new Error('حدث خطأ أثناء إنشاء الشهادة');
  }
};