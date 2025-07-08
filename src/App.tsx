import React, { useState, useEffect } from 'react';
import { auth } from './lib/supabase';
import { 
  CircleUserRound, 
  LogOut, 
  Settings, 
  Home,
  Users,
  GraduationCap,
  BookOpen,
  Calendar,
  FileText,
  Menu,
  CreditCard,
  School,
  Award
} from 'lucide-react';
import AccountSettings from './components/AccountSettings';
import UserManagement from './components/UserManagement';
import StudentManagement from './components/StudentManagement';
import CourseManagement from './components/CourseManagement';
import InstructorManagement from './components/InstructorManagement';
import AttendanceCalendar from './components/AttendanceCalendar';
import PaymentManagement from './components/PaymentManagement';
import CertificatesList from './components/CertificatesList';
import CertificateGenerator from './components/CertificateGenerator';
import Dashboard from './components/Dashboard';
import NotFound from './components/NotFound';

interface User {
  id: string;
  email: string;
}

type ViewType = 'home' | 'users' | 'students' | 'instructors' | 'courses' | 'attendance' | 'payments' | 'certificates' | 'certificate-generator' | 'settings' | '404';

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentView, setCurrentView] = useState<ViewType>('home');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [orgSettings, setOrgSettings] = useState({
    name: 'برنامج خدامتكم للدورات التدريبية',
    logo_url: 'https://munster.website/wp-content/uploads/2024/09/454411935_821696416756070_5490365345686331266_n.jpg',
    primary_color: '#1c5f7a'
  });

  useEffect(() => {
    checkUser();
    loadOrgSettings();
  }, []);

  const checkUser = async () => {
    try {
      const currentUser = await auth.getCurrentUser();
      setUser(currentUser);
    } catch (error) {
      console.error('Error checking user:', error);
    } finally {
      setLoading(false);
    }
  };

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

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    
    const form = e.target as HTMLFormElement;
    const email = (form.elements.namedItem('email') as HTMLInputElement).value;
    const password = (form.elements.namedItem('password') as HTMLInputElement).value;

    try {
      const { user } = await auth.signIn(email, password);
      setUser(user);
    } catch (error) {
      console.error('Error signing in:', error);
      setLoginError(error instanceof Error ? error.message : 'خطأ في تسجيل الدخول');
    }
  };

  const handleSignOut = async () => {
    try {
      await auth.signOut();
      setUser(null);
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const navigationItems = [
    { id: 'home', label: 'الرئيسية', icon: Home },
    { id: 'users', label: 'المستخدمين', icon: Users },
    { id: 'students', label: 'المتدربين', icon: GraduationCap },
    { id: 'instructors', label: 'المدربين', icon: School },
    { id: 'courses', label: 'الدورات', icon: BookOpen },
    { id: 'attendance', label: 'الحضور والغياب', icon: Calendar },
    { id: 'payments', label: 'المدفوعات', icon: CreditCard },
    { id: 'certificates', label: 'الشهادات', icon: FileText },
    { id: 'certificate-generator', label: 'مولد الشهادات', icon: Award }
  ];

  const handleViewChange = (view: ViewType) => {
    setCurrentView(view);
    // On mobile, close the sidebar after navigation
    if (window.innerWidth < 768) {
      setSidebarOpen(false);
    }
  };

  const renderContent = () => {
    switch (currentView) {
      case 'home':
        return <Dashboard />;
      case 'users':
        return <UserManagement />;
      case 'students':
        return <StudentManagement />;
      case 'instructors':
        return <InstructorManagement />;
      case 'courses':
        return <CourseManagement />;
      case 'attendance':
        return <AttendanceCalendar />;
      case 'payments':
        return <PaymentManagement />;
      case 'certificates':
        return <CertificatesList />;
      case 'certificate-generator':
        return <CertificateGenerator />;
      case 'settings':
        return <AccountSettings />;
      case '404':
        return <NotFound />;
      default:
        return <NotFound />;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
        <div className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-md transform hover:scale-105 transition-transform duration-300">
          <div className="text-center mb-8">
            <div className="w-40 h-40 mx-auto mb-4 rounded-2xl overflow-hidden shadow-lg bg-white p-4">
              <img
                src={orgSettings.logo_url}
                alt="Logo"
                className="w-full h-full object-contain"
                style={{ maxWidth: '100%', maxHeight: '100%' }}
              />
            </div>
            <h2 className="text-3xl font-bold text-primary mb-2" style={{ color: orgSettings.primary_color }}>
              {orgSettings.name}
            </h2>
            <p className="text-gray-600">نظام إدارة الدورات التدريبية</p>
          </div>
          <form onSubmit={handleSignIn} className="space-y-6">
            {loginError && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                {loginError}
              </div>
            )}
            <div className="transform hover:-translate-y-1 transition-transform duration-200">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                البريد الإلكتروني
              </label>
              <input
                type="email"
                name="email"
                required
                className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-primary focus:border-primary bg-gray-50"
                style={{ '--tw-ring-color': orgSettings.primary_color } as any}
              />
            </div>
            <div className="transform hover:-translate-y-1 transition-transform duration-200">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                كلمة المرور
              </label>
              <input
                type="password"
                name="password"
                required
                className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-primary focus:border-primary bg-gray-50"
                style={{ '--tw-ring-color': orgSettings.primary_color } as any}
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 px-4 rounded-xl text-white font-medium transform hover:scale-105 transition-all duration-200 shadow-lg hover:shadow-xl"
              style={{ backgroundColor: orgSettings.primary_color }}
            >
              دخول
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <aside
        className={`fixed inset-y-0 right-0 z-50 w-64 bg-white shadow-2xl transform transition-transform duration-300 ${
          sidebarOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="h-full flex flex-col">
          <div className="p-6 border-b">
            <div className="flex flex-col items-center">
              <div className="w-32 h-32 rounded-2xl overflow-hidden shadow-lg bg-white p-4">
                <img
                  src={orgSettings.logo_url}
                  alt="Logo"
                  className="w-full h-full object-contain"
                  style={{ maxWidth: '100%', maxHeight: '100%' }}
                />
              </div>
              <h2 className="text-xl font-bold text-center mt-4" style={{ color: orgSettings.primary_color }}>
                {orgSettings.name}
              </h2>
            </div>
          </div>

          <nav className="flex-1 overflow-y-auto p-4">
            <ul className="space-y-2">
              {navigationItems.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.id}>
                    <button
                      onClick={() => handleViewChange(item.id as ViewType)}
                      className={`w-full flex items-center space-x-3 space-x-reverse p-3 rounded-xl transition-all duration-200 transform hover:scale-105 ${
                        currentView === item.id
                          ? 'bg-primary text-white shadow-lg'
                          : 'text-gray-600 hover:bg-gray-100'
                      }`}
                      style={
                        currentView === item.id
                          ? { backgroundColor: orgSettings.primary_color }
                          : {}
                      }
                    >
                      <Icon className="h-5 w-5" />
                      <span>{item.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="p-4 border-t">
            <div className="flex items-center space-x-3 space-x-reverse mb-4">
              <CircleUserRound className="h-8 w-8 text-gray-400" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {user.email}
                </p>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <button
                onClick={() => handleViewChange('settings')}
                className="flex items-center text-sm text-gray-600 hover:text-primary transform hover:scale-105 transition-transform duration-200"
              >
                <Settings className="h-4 w-4 ml-1" />
                الإعدادات
              </button>
              <button
                onClick={handleSignOut}
                className="flex items-center text-sm text-red-600 hover:text-red-800 transform hover:scale-105 transition-transform duration-200"
              >
                <LogOut className="h-4 w-4 ml-1" />
                خروج
              </button>
            </div>
          </div>
        </div>
      </aside>

      <div className={`flex-1 ${sidebarOpen ? 'mr-64' : ''} transition-all duration-300`}>
        <header className="bg-white shadow-md">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="p-2 rounded-lg hover:bg-gray-100 transform hover:scale-110 transition-transform duration-200"
              >
                <Menu className="h-6 w-6 text-gray-600" />
              </button>
              <h1 className="text-xl font-bold" style={{ color: orgSettings.primary_color }}>
                {navigationItems.find(item => item.id === currentView)?.label || 'الإعدادات'}
              </h1>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}

export default App;