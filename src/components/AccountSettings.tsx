import React, { useState, useEffect } from 'react';
import { auth, type Profile, type OrganizationSettings } from '../lib/supabase';
import { Save, User, Mail, Phone, MapPin, Building, Palette, Upload, Link, Image, Trash2 } from 'lucide-react';

const AccountSettings: React.FC = () => {
  const [profile, setProfile] = useState<Partial<Profile>>({
    full_name: '',
    phone: '',
    address: '',
    avatar_url: ''
  });
  const [orgSettings, setOrgSettings] = useState<OrganizationSettings>({
    name: 'برنامج خدامتكم للدورات التدريبية',
    logo_url: '',
    logo_data: null,
    primary_color: '#1c5f7a',
    website_url: '',
    certificate_background_url: null,
    certificate_background_data: null
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [activeTab, setActiveTab] = useState<'profile' | 'organization'>('profile');
  const [logoPreview, setLogoPreview] = useState<string>('');
  const [backgroundPreview, setBackgroundPreview] = useState<string>('');

  useEffect(() => {
    loadProfile();
    loadOrgSettings();
  }, []);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const user = await auth.getCurrentUser();
      if (user) {
        const userProfile = await auth.getProfile(user.id);
        if (userProfile) {
          setProfile(userProfile);
        }
      }
    } catch (error) {
      console.error('Error loading profile:', error);
      setMessage({ type: 'error', text: 'حدث خطأ أثناء تحميل الملف الشخصي' });
    } finally {
      setLoading(false);
    }
  };

  const loadOrgSettings = async () => {
    try {
      const settings = await auth.getOrgSettings();
      if (settings) {
        setOrgSettings(settings);
        setLogoPreview(settings.logo_data || settings.logo_url || '');
        setBackgroundPreview(settings.certificate_background_data || settings.certificate_background_url || '');
      }
    } catch (error) {
      console.error('Error loading organization settings:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      const user = await auth.getCurrentUser();
      if (user) {
        await auth.updateProfile({
          ...profile,
          user_id: user.id
        });
        setMessage({ type: 'success', text: 'تم حفظ التغييرات بنجاح' });
        await loadProfile();
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      setMessage({ type: 'error', text: 'حدث خطأ أثناء حفظ التغييرات' });
    } finally {
      setSaving(false);
    }
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64String = event.target?.result as string;
      setOrgSettings(prev => ({
        ...prev,
        logo_data: base64String,
        logo_url: null
      }));
      setLogoPreview(base64String);
    };
    reader.readAsDataURL(file);
  };

  const handleBackgroundUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64String = event.target?.result as string;
      setOrgSettings(prev => ({
        ...prev,
        certificate_background_data: base64String,
        certificate_background_url: null
      }));
      setBackgroundPreview(base64String);
    };
    reader.readAsDataURL(file);
  };

  const handleDeleteLogo = () => {
    if (window.confirm('هل أنت متأكد من حذف الشعار؟')) {
      setOrgSettings(prev => ({
        ...prev,
        logo_data: null,
        logo_url: null
      }));
      setLogoPreview('');
    }
  };

  const handleDeleteBackground = () => {
    if (window.confirm('هل أنت متأكد من حذف خلفية الشهادة؟')) {
      setOrgSettings(prev => ({
        ...prev,
        certificate_background_data: null,
        certificate_background_url: null
      }));
      setBackgroundPreview('');
    }
  };

  const handleOrgSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      await auth.updateOrgSettings(orgSettings);
      setMessage({ type: 'success', text: 'تم حفظ إعدادات المؤسسة بنجاح' });
      await loadOrgSettings();
    } catch (error) {
      console.error('Error updating organization settings:', error);
      setMessage({ type: 'error', text: 'حدث خطأ أثناء حفظ إعدادات المؤسسة' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="mb-6">
          <div className="flex space-x-4 space-x-reverse border-b">
            <button
              className={`py-2 px-4 ${
                activeTab === 'profile'
                  ? 'border-b-2 border-primary text-primary'
                  : 'text-gray-500'
              }`}
              onClick={() => setActiveTab('profile')}
            >
              الملف الشخصي
            </button>
            <button
              className={`py-2 px-4 ${
                activeTab === 'organization'
                  ? 'border-b-2 border-primary text-primary'
                  : 'text-gray-500'
              }`}
              onClick={() => setActiveTab('organization')}
            >
              هوية المؤسسة
            </button>
          </div>
        </div>

        {message.text && (
          <div
            className={`mb-4 p-3 rounded ${
              message.type === 'success'
                ? 'bg-green-100 text-green-800'
                : 'bg-red-100 text-red-800'
            }`}
          >
            {message.text}
          </div>
        )}

        {activeTab === 'profile' ? (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <div className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  الاسم الكامل
                </div>
              </label>
              <input
                type="text"
                value={profile.full_name || ''}
                onChange={(e) =>
                  setProfile({ ...profile, full_name: e.target.value })
                }
                className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <div className="flex items-center gap-2">
                  <Phone className="h-5 w-5" />
                  رقم الهاتف
                </div>
              </label>
              <input
                type="tel"
                value={profile.phone || ''}
                onChange={(e) =>
                  setProfile({ ...profile, phone: e.target.value })
                }
                className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <div className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  العنوان
                </div>
              </label>
              <input
                type="text"
                value={profile.address || ''}
                onChange={(e) =>
                  setProfile({ ...profile, address: e.target.value })
                }
                className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary-dark transition-colors disabled:opacity-50"
              >
                <Save className="h-5 w-5" />
                {saving ? 'جاري الحفظ...' : 'حفظ التغييرات'}
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleOrgSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <div className="flex items-center gap-2">
                  <Building className="h-5 w-5" />
                  اسم المؤسسة
                </div>
              </label>
              <input
                type="text"
                value={orgSettings.name}
                onChange={(e) =>
                  setOrgSettings({ ...orgSettings, name: e.target.value })
                }
                className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <div className="flex items-center gap-2">
                  <Image className="h-5 w-5" />
                  رابط الشعار
                </div>
              </label>
              <input
                type="url"
                value={orgSettings.logo_url || ''}
                onChange={(e) =>
                  setOrgSettings({ 
                    ...orgSettings, 
                    logo_url: e.target.value,
                    logo_data: null // Clear any uploaded image data when using URL
                  })
                }
                className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                placeholder="https://example.com/logo.png"
              />
              <p className="mt-1 text-sm text-gray-500">
                أدخل رابط مباشر لصورة الشعار، أو قم بتحميل صورة أدناه
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <div className="flex items-center gap-2">
                  <Upload className="h-5 w-5" />
                  تحميل الشعار
                </div>
              </label>
              <div className="flex items-center gap-4">
                <div className="flex-shrink-0 w-32 h-32 border rounded-lg overflow-hidden bg-white p-2 relative group">
                  {logoPreview ? (
                    <>
                      <img
                        src={logoPreview}
                        alt="Logo Preview"
                        className="w-full h-full object-contain"
                      />
                      <button
                        type="button"
                        onClick={handleDeleteLogo}
                        className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        title="حذف الشعار"
                      >
                        <Trash2 className="h-6 w-6 text-white" />
                      </button>
                    </>
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gray-100 text-gray-400">
                      <Upload className="h-8 w-8" />
                    </div>
                  )}
                </div>
                <div className="flex-1">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                  />
                  <p className="mt-1 text-sm text-gray-500">
                    اختر صورة الشعار (يفضل بخلفية شفافة)
                  </p>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <div className="flex items-center gap-2">
                  <Image className="h-5 w-5" />
                  خلفية الشهادة
                </div>
              </label>
              <input
                type="url"
                value={orgSettings.certificate_background_url || ''}
                onChange={(e) =>
                  setOrgSettings({ 
                    ...orgSettings, 
                    certificate_background_url: e.target.value,
                    certificate_background_data: null
                  })
                }
                className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                placeholder="https://example.com/background.png"
              />
              <p className="mt-1 text-sm text-gray-500">
                أدخل رابط مباشر لصورة خلفية الشهادة، أو قم بتحميل صورة أدناه
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <div className="flex items-center gap-2">
                  <Upload className="h-5 w-5" />
                  تحميل خلفية الشهادة
                </div>
              </label>
              <div className="flex items-center gap-4">
                <div className="flex-shrink-0 w-32 h-32 border rounded-lg overflow-hidden bg-white p-2 relative group">
                  {backgroundPreview ? (
                    <>
                      <img
                        src={backgroundPreview}
                        alt="Background Preview"
                        className="w-full h-full object-contain"
                      />
                      <button
                        type="button"
                        onClick={handleDeleteBackground}
                        className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        title="حذف الخلفية"
                      >
                        <Trash2 className="h-6 w-6 text-white" />
                      </button>
                    </>
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gray-100 text-gray-400">
                      <Upload className="h-8 w-8" />
                    </div>
                  )}
                </div>
                <div className="flex-1">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleBackgroundUpload}
                    className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                  />
                  <p className="mt-1 text-sm text-gray-500">
                    اختر صورة خلفية الشهادة (يفضل بخلفية شفافة)
                  </p>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <div className="flex items-center gap-2">
                  <Link className="h-5 w-5" />
                  رابط الموقع
                </div>
              </label>
              <input
                type="url"
                value={orgSettings.website_url || ''}
                onChange={(e) =>
                  setOrgSettings({ ...orgSettings, website_url: e.target.value })
                }
                className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                placeholder="https://example.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <div className="flex items-center gap-2">
                  <Palette className="h-5 w-5" />
                  اللون الرئيسي
                </div>
              </label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={orgSettings.primary_color}
                  onChange={(e) =>
                    setOrgSettings({
                      ...orgSettings,
                      primary_color: e.target.value,
                    })
                  }
                  className="h-10 w-20"
                />
                <input
                  type="text"
                  value={orgSettings.primary_color}
                  onChange={(e) =>
                    setOrgSettings({
                      ...orgSettings,
                      primary_color: e.target.value,
                    })
                  }
                  className="flex-1 p-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
                  pattern="^#[0-9A-Fa-f]{6}$"
                  required
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary-dark transition-colors disabled:opacity-50"
              >
                <Save className="h-5 w-5" />
                {saving ? 'جاري الحفظ...' : 'حفظ التغييرات'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default AccountSettings;