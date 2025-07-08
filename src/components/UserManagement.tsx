import React, { useState, useEffect } from 'react';
import { supabase, auth } from '../lib/supabase';
import { 
  UserPlus, 
  Trash2, 
  Shield, 
  XIcon,
  Search 
} from 'lucide-react';

interface User {
  id: string;
  email: string;
  role: string;
  created_at: string;
}

const UserManagement: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [newUser, setNewUser] = useState({ 
    email: '', 
    password: '', 
    role: 'user',
    permissions: {
      users: {
        view: false,
        create: false,
        edit: false,
        delete: false
      },
      students: {
        view: false,
        create: false,
        edit: false,
        delete: false
      },
      courses: {
        view: false,
        create: false,
        edit: false,
        delete: false
      },
      payments: {
        view: false,
        create: false,
        edit: false,
        delete: false
      },
      attendance: {
        view: false,
        create: false,
        edit: false
      },
      certificates: {
        view: false,
        create: false
      },
      reports: {
        view: false,
        export: false
      }
    }
  });
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      const { data, error } = await supabase
        .from('auth_users')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setUsers(data || []);
    } catch (error) {
      console.error('Error loading users:', error);
      setError('حدث خطأ أثناء تحميل المستخدمين');
    } finally {
      setLoading(false);
    }
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      // Validate input
      if (!newUser.email.trim()) {
        throw new Error('البريد الإلكتروني مطلوب');
      }
      if (!newUser.password || newUser.password.length < 6) {
        throw new Error('كلمة المرور مطلوبة ويجب أن تكون 6 أحرف على الأقل');
      }

      // Create user using the auth helper
      await auth.createUser(
        newUser.email,
        newUser.password,
        newUser.role,
        newUser.permissions
      );

      // Reset form and close modal
      setShowAddModal(false);
      setNewUser({ 
        email: '', 
        password: '', 
        role: 'user',
        permissions: {
          users: {
            view: false,
            create: false,
            edit: false,
            delete: false
          },
          students: {
            view: false,
            create: false,
            edit: false,
            delete: false
          },
          courses: {
            view: false,
            create: false,
            edit: false,
            delete: false
          },
          payments: {
            view: false,
            create: false,
            edit: false,
            delete: false
          },
          attendance: {
            view: false,
            create: false,
            edit: false
          },
          certificates: {
            view: false,
            create: false
          },
          reports: {
            view: false,
            export: false
          }
        }
      });

      // Reload users list
      await loadUsers();
    } catch (error) {
      console.error('Error adding user:', error);
      if (error instanceof Error) {
        if (error.message === 'not_admin') {
          setError('ليس لديك صلاحية لإضافة مستخدمين جدد');
        } else if (error.message === 'not_authenticated') {
          setError('يجب تسجيل الدخول أولاً');
        } else {
          setError(error.message);
        }
      } else {
        setError('حدث خطأ أثناء إضافة المستخدم');
      }
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا المستخدم؟')) return;

    try {
      setError(null);
      const { error } = await supabase
        .from('auth_users')
        .delete()
        .eq('id', userId);

      if (error) throw error;
      setUsers(users.filter(user => user.id !== userId));
    } catch (error) {
      console.error('Error deleting user:', error);
      setError('حدث خطأ أثناء حذف المستخدم');
    }
  };

  const handlePermissionChange = (module: string, permission: string, value: boolean) => {
    setNewUser(prev => ({
      ...prev,
      permissions: {
        ...prev.permissions,
        [module]: {
          ...prev.permissions[module],
          [permission]: value
        }
      }
    }));
  };

  const filteredUsers = users.filter(user =>
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const roleOptions = [
    { value: 'user', label: 'مستخدم عادي' },
    { value: 'admin', label: 'مدير النظام' },
    { value: 'instructor', label: 'مدرب' },
    { value: 'accountant', label: 'محاسب' }
  ];

  const permissionModules = [
    {
      name: 'users',
      label: 'المستخدمين',
      permissions: ['view', 'create', 'edit', 'delete']
    },
    {
      name: 'students',
      label: 'المتدربين',
      permissions: ['view', 'create', 'edit', 'delete']
    },
    {
      name: 'courses',
      label: 'الدورات',
      permissions: ['view', 'create', 'edit', 'delete']
    },
    {
      name: 'payments',
      label: 'المدفوعات',
      permissions: ['view', 'create', 'edit', 'delete']
    },
    {
      name: 'attendance',
      label: 'الحضور والغياب',
      permissions: ['view', 'create', 'edit']
    },
    {
      name: 'certificates',
      label: 'الشهادات',
      permissions: ['view', 'create']
    },
    {
      name: 'reports',
      label: 'التقارير',
      permissions: ['view', 'export']
    }
  ];

  const getPermissionLabel = (permission: string) => {
    const labels = {
      view: 'عرض',
      create: 'إضافة',
      edit: 'تعديل',
      delete: 'حذف',
      export: 'تصدير'
    };
    return labels[permission] || permission;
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
        <h2 className="text-2xl font-bold text-primary">إدارة المستخدمين</h2>
        <button
          onClick={() => setShowAddModal(true)}
          className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary-dark flex items-center gap-2"
        >
          <UserPlus className="h-5 w-5" />
          إضافة مستخدم
        </button>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative">
          {error}
        </div>
      )}

      <div className="relative">
        <input
          type="text"
          placeholder="البحث عن مستخدم..."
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
                  البريد الإلكتروني
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                  الدور
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                  تاريخ الإنشاء
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                  الإجراءات
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredUsers.map(user => (
                <tr key={user.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">{user.email}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-800">
                      {roleOptions.find(r => r.value === user.role)?.label || user.role}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {new Date(user.created_at).toLocaleDateString('ar-SA')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button
                      onClick={() => handleDeleteUser(user.id)}
                      className="text-red-600 hover:text-red-800"
                      title="حذف المستخدم"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-primary">إضافة مستخدم جديد</h3>
              <button
                onClick={() => {
                  setShowAddModal(false);
                  setError(null);
                }}
                className="text-gray-500 hover:text-gray-700"
              >
                <XIcon className="h-6 w-6" />
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-100 border border-red-200 text-red-700 rounded-lg flex items-center gap-2">
                <Shield className="h-5 w-5 flex-shrink-0" />
                <p>{error}</p>
              </div>
            )}

            <form onSubmit={handleAddUser} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    البريد الإلكتروني
                  </label>
                  <input
                    type="email"
                    value={newUser.email}
                    onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                    className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    كلمة المرور
                  </label>
                  <input
                    type="password"
                    value={newUser.password}
                    onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                    className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                    required
                    minLength={6}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    الدور
                  </label>
                  <select
                    value={newUser.role}
                    onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                    className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                  >
                    {roleOptions.map(role => (
                      <option key={role.value} value={role.value}>
                        {role.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="border-t pt-4">
                <h4 className="text-lg font-medium text-gray-900 mb-4 flex items-center gap-2">
                  <Shield className="h-5 w-5 text-primary" />
                  الصلاحيات
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {permissionModules.map(module => (
                    <div key={module.name} className="bg-gray-50 p-4 rounded-lg">
                      <h5 className="font-medium text-gray-700 mb-3">{module.label}</h5>
                      <div className="space-y-2">
                        {module.permissions.map(permission => (
                          <div key={permission} className="flex items-center">
                            <input
                              type="checkbox"
                              id={`${module.name}-${permission}`}
                              checked={newUser.permissions[module.name][permission]}
                              onChange={(e) => handlePermissionChange(module.name, permission, e.target.checked)}
                              className="rounded text-primary focus:ring-primary"
                            />
                            <label
                              htmlFor={`${module.name}-${permission}`}
                              className="mr-2 text-sm text-gray-700"
                            >
                              {getPermissionLabel(permission)}
                            </label>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddModal(false);
                    setError(null);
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
    </div>
  );
};

export default UserManagement;