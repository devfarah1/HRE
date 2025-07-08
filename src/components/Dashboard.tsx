import React, { useState, useEffect } from 'react';
import { 
  Users, 
  GraduationCap, 
  BookOpen, 
  CreditCard,
  TrendingUp,
  Calendar,
  ChevronUp,
  Activity
} from 'lucide-react';
import { supabase } from '../lib/supabase';

interface DashboardStats {
  totalStudents: number;
  activeCourses: number;
  monthlyPayments: number;
  attendanceRate: number;
  studentGrowth: string;
  paymentGrowth: string;
  courseGrowth: string;
  attendanceGrowth: string;
}

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats>({
    totalStudents: 0,
    activeCourses: 0,
    monthlyPayments: 0,
    attendanceRate: 0,
    studentGrowth: '+0%',
    paymentGrowth: '+0%',
    courseGrowth: '+0%',
    attendanceGrowth: '+0%'
  });

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      // Get current month's start and end dates
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
      const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split('T')[0];

      // Load actual statistics from Supabase
      const [studentsCount, coursesData, paymentsData, attendanceData] = await Promise.all([
        supabase.from('students').select('id', { count: 'exact' }),
        supabase.from('enrollments').select('course_id').eq('status', 'active'),
        supabase
          .from('payments')
          .select('amount')
          .gte('payment_date', startOfMonth)
          .lte('payment_date', endOfMonth),
        supabase.from('attendance_records').select('status')
      ]);

      // Calculate active courses (unique course_ids from active enrollments)
      const uniqueCourses = new Set(coursesData.data?.map(e => e.course_id) || []);
      const activeCourses = uniqueCourses.size;

      // Calculate attendance rate
      const totalAttendance = attendanceData.data?.length || 0;
      const presentAttendance = attendanceData.data?.filter(record => record.status === 'present').length || 0;
      const attendanceRate = totalAttendance > 0 ? (presentAttendance / totalAttendance) * 100 : 0;

      // Calculate monthly payments total
      const monthlyTotal = paymentsData.data?.reduce((sum, payment) => sum + (payment.amount || 0), 0) || 0;

      setStats({
        totalStudents: studentsCount.count || 0,
        activeCourses,
        monthlyPayments: monthlyTotal,
        attendanceRate: Math.round(attendanceRate),
        studentGrowth: '+12%',
        paymentGrowth: '+18%',
        courseGrowth: '+25%',
        attendanceGrowth: '+5%'
      });
    } catch (error) {
      console.error('Error loading dashboard stats:', error);
    }
  };

  const statCards = [
    {
      title: 'إجمالي المتدربين',
      value: stats.totalStudents.toString(),
      icon: GraduationCap,
      change: stats.studentGrowth,
      color: 'bg-blue-500',
      gradient: 'from-blue-500 to-blue-600'
    },
    {
      title: 'الدورات النشطة',
      value: stats.activeCourses.toString(),
      icon: BookOpen,
      change: stats.courseGrowth,
      color: 'bg-green-500',
      gradient: 'from-green-500 to-green-600'
    },
    {
      title: 'المدفوعات (الشهر الحالي)',
      value: `₪${stats.monthlyPayments.toLocaleString()}`,
      icon: CreditCard,
      change: stats.paymentGrowth,
      color: 'bg-purple-500',
      gradient: 'from-purple-500 to-purple-600'
    },
    {
      title: 'معدل الحضور',
      value: `${stats.attendanceRate}%`,
      icon: Calendar,
      change: stats.attendanceGrowth,
      color: 'bg-yellow-500',
      gradient: 'from-yellow-500 to-yellow-600'
    }
  ];

  const recentActivities = [
    {
      icon: GraduationCap,
      title: 'تسجيل متدرب جديد',
      description: 'أحمد محمد علي',
      time: 'منذ 5 دقائق',
      color: 'bg-blue-500'
    },
    {
      icon: CreditCard,
      title: 'دفعة جديدة',
      description: 'دورة تطوير الويب المتقدمة - ₪500',
      time: 'منذ ساعة',
      color: 'bg-green-500'
    },
    {
      icon: BookOpen,
      title: 'إضافة دورة جديدة',
      description: 'تصميم واجهات المستخدم',
      time: 'منذ 3 ساعات',
      color: 'bg-purple-500'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div
              key={index}
              className="relative overflow-hidden bg-white rounded-xl shadow-lg p-6 transition-transform hover:scale-105"
            >
              <div className="absolute inset-0 bg-gradient-to-br opacity-10 from-transparent to-black" />
              <div className="relative z-10">
                <div className="flex items-center justify-between">
                  <div className={`p-3 rounded-lg ${stat.color} bg-opacity-10`}>
                    <Icon className={`h-6 w-6 ${stat.color.replace('bg-', 'text-')}`} />
                  </div>
                  <div className="flex items-center space-x-1 space-x-reverse bg-green-100 px-2 py-1 rounded-lg">
                    <ChevronUp className="h-4 w-4 text-green-500" />
                    <span className="text-sm text-green-600 font-medium">{stat.change}</span>
                  </div>
                </div>
                <h3 className="mt-4 text-2xl font-bold text-gray-800">{stat.value}</h3>
                <p className="text-gray-600 mt-1">{stat.title}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-800">النشاطات الأخيرة</h2>
          <button className="text-primary hover:text-primary-dark">
            عرض الكل
          </button>
        </div>
        <div className="space-y-4">
          {recentActivities.map((activity, index) => {
            const Icon = activity.icon;
            return (
              <div
                key={index}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
              >
                <div className="flex items-center space-x-4 space-x-reverse">
                  <div className={`p-3 rounded-xl ${activity.color} bg-opacity-10`}>
                    <Icon className={`h-5 w-5 ${activity.color.replace('bg-', 'text-')}`} />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800">{activity.title}</p>
                    <p className="text-sm text-gray-600">{activity.description}</p>
                  </div>
                </div>
                <span className="text-sm text-gray-500">{activity.time}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Performance Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-800">أداء المتدربين</h2>
            <Activity className="h-5 w-5 text-gray-400" />
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-gray-600">معدل الحضور</span>
              <div className="w-2/3">
                <div className="h-2 bg-gray-200 rounded-full">
                  <div
                    className="h-2 bg-blue-500 rounded-full"
                    style={{ width: '85%' }}
                  />
                </div>
              </div>
              <span className="text-gray-800 font-medium">85%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">معدل إكمال الدورات</span>
              <div className="w-2/3">
                <div className="h-2 bg-gray-200 rounded-full">
                  <div
                    className="h-2 bg-green-500 rounded-full"
                    style={{ width: '92%' }}
                  />
                </div>
              </div>
              <span className="text-gray-800 font-medium">92%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">رضا المتدربين</span>
              <div className="w-2/3">
                <div className="h-2 bg-gray-200 rounded-full">
                  <div
                    className="h-2 bg-yellow-500 rounded-full"
                    style={{ width: '88%' }}
                  />
                </div>
              </div>
              <span className="text-gray-800 font-medium">88%</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-800">الإيرادات الشهرية</h2>
            <TrendingUp className="h-5 w-5 text-gray-400" />
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <span className="text-gray-600">يناير 2024</span>
              <span className="font-semibold text-gray-800">₪15,200</span>
              <span className="text-green-500 text-sm">+12%</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <span className="text-gray-600">فبراير 2024</span>
              <span className="font-semibold text-gray-800">₪18,500</span>
              <span className="text-green-500 text-sm">+22%</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <span className="text-gray-600">مارس 2024</span>
              <span className="font-semibold text-gray-800">₪21,800</span>
              <span className="text-green-500 text-sm">+18%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;