import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true
  },
  global: {
    fetch: fetch.bind(globalThis)
  }
});

// Types
export interface User {
  id: string;
  email: string;
  full_name?: string;
  avatar_url?: string;
  role?: string;
  created_at: string;
}

export interface Profile {
  id: string;
  user_id: string;
  full_name: string;
  avatar_url?: string;
  phone?: string;
  address?: string;
  created_at: string;
  updated_at: string;
}

export interface OrganizationSettings {
  name: string;
  logo_url: string | null;
  logo_data?: string | null;
  primary_color: string;
  website_url?: string;
  certificate_background_url?: string | null;
  certificate_background_data?: string | null;
}

// Permission types
export type Permission = 'create' | 'read' | 'update' | 'delete';
export type Resource = 'users' | 'students' | 'courses' | 'payments' | 'attendance' | 'certificates' | 'reports';

export interface Permissions {
  [key: string]: Permission[];
}

// Helper function to convert base64 to Blob
function base64ToBlob(base64: string): Blob {
  const parts = base64.split(';base64,');
  const contentType = parts[0].split(':')[1] || 'image/png';
  const raw = window.atob(parts[1]);
  const rawLength = raw.length;
  const uInt8Array = new Uint8Array(rawLength);

  for (let i = 0; i < rawLength; ++i) {
    uInt8Array[i] = raw.charCodeAt(i);
  }

  return new Blob([uInt8Array], { type: contentType });
}

// Auth functions
export const auth = {
  signIn: async (email: string, password: string) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });
      
      if (error) {
        if (error.message === 'Invalid login credentials') {
          throw new Error('بيانات تسجيل الدخول غير صحيحة. يرجى التحقق من البريد الإلكتروني وكلمة المرور');
        }
        throw error;
      }
      
      return data;
    } catch (error) {
      console.error('Authentication error:', error);
      throw error;
    }
  },

  createUser: async (email: string, password: string, role: string, permissions: Permissions) => {
    try {
      // Create the user in Supabase Auth
      const { data: authData, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`
        }
      });

      if (signUpError) {
        console.error('Error creating auth user:', signUpError);
        throw signUpError;
      }

      if (!authData.user) {
        throw new Error('Failed to create user');
      }

      // Validate and set permissions based on role
      let finalPermissions: Permissions = {};

      if (role === 'admin') {
        finalPermissions = {
          users: ['create', 'read', 'update', 'delete'],
          students: ['create', 'read', 'update', 'delete'],
          courses: ['create', 'read', 'update', 'delete'],
          payments: ['create', 'read', 'update', 'delete'],
          attendance: ['create', 'read', 'update'],
          certificates: ['create', 'read'],
          reports: ['create', 'read']
        };
      } else {
        // For non-admin users, use the provided permissions but validate them
        Object.keys(permissions).forEach(resource => {
          const validPermissions = permissions[resource].filter(p => 
            ['create', 'read', 'update', 'delete'].includes(p)
          );
          if (validPermissions.length > 0) {
            finalPermissions[resource] = validPermissions;
          }
        });
      }

      // Insert the user's role and permissions into auth_users table
      const { error: insertError } = await supabase
        .from('auth_users')
        .insert({
          id: authData.user.id,
          email: email,
          role: role,
          permissions: finalPermissions
        });

      if (insertError) {
        console.error('Error inserting user data:', insertError);
        // If there's an error inserting the user data, delete the auth user
        await supabase.auth.admin.deleteUser(authData.user.id);
        throw insertError;
      }

      // Create initial profile for the user
      const { error: profileError } = await supabase
        .from('profiles')
        .insert({
          user_id: authData.user.id,
          full_name: email.split('@')[0],
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        });

      if (profileError) {
        console.error('Error creating user profile:', profileError);
      }

      return authData.user;
    } catch (error) {
      console.error('Error creating user:', error);
      throw error;
    }
  },

  signOut: async () => {
    localStorage.removeItem('app_user');
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },

  getCurrentUser: async () => {
    const { data: { user } } = await supabase.auth.getUser();
    return user;
  },

  getUserPermissions: async (userId: string): Promise<Permissions> => {
    try {
      const { data, error } = await supabase
        .from('auth_users')
        .select('permissions')
        .eq('id', userId)
        .single();

      if (error) throw error;
      return data?.permissions || {};
    } catch (error) {
      console.error('Error getting user permissions:', error);
      return {};
    }
  },

  hasPermission: async (userId: string, resource: Resource, action: Permission): Promise<boolean> => {
    try {
      const permissions = await auth.getUserPermissions(userId);
      return permissions[resource]?.includes(action) || false;
    } catch (error) {
      console.error('Error checking permission:', error);
      return false;
    }
  },

  updateProfile: async (profile: Partial<Profile>) => {
    try {
      const { error: upsertError } = await supabase
        .from('profiles')
        .upsert({
          ...profile,
          updated_at: new Date().toISOString()
        });
      
      if (upsertError) throw upsertError;

      const { data, error: selectError } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', profile.user_id)
        .single();
      
      if (selectError) throw selectError;
      return data;
    } catch (error) {
      console.error('Error updating profile:', error);
      throw error;
    }
  },

  getProfile: async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();
      
      if (error) throw error;
      
      return data || {
        user_id: userId,
        full_name: '',
        phone: '',
        address: '',
        avatar_url: ''
      };
    } catch (error) {
      console.error('Error getting profile:', error);
      throw error;
    }
  },

  getOrgSettings: async () => {
    try {
      const { data, error } = await supabase
        .from('organization_settings')
        .select('*')
        .eq('id', '00000000-0000-0000-0000-000000000000')
        .single();
      
      if (error && error.code !== 'PGRST116') {
        throw error;
      }
      
      return data || {
        name: 'برنامج خدامتكم للدورات التدريبية',
        logo_url: 'https://munster.website/wp-content/uploads/2024/09/454411935_821696416756070_5490365345686331266_n.jpg',
        primary_color: '#1c5f7a',
        website_url: '',
        certificate_background_url: null,
        certificate_background_data: null
      };
    } catch (error) {
      console.error('Error getting organization settings:', error);
      throw error;
    }
  },

  updateOrgSettings: async (settings: OrganizationSettings) => {
    try {
      // Handle logo upload if we have logo_data
      if (settings.logo_data) {
        const fileName = `org-logo-${Date.now()}.png`;
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('logos')
          .upload(fileName, base64ToBlob(settings.logo_data), {
            contentType: 'image/png',
            upsert: true
          });

        if (uploadError) throw uploadError;

        // Get public URL for the uploaded logo
        const { data: { publicUrl } } = supabase.storage
          .from('logos')
          .getPublicUrl(fileName);

        settings.logo_url = publicUrl;
      }

      // Handle certificate background upload if we have background_data
      if (settings.certificate_background_data) {
        const fileName = `cert-bg-${Date.now()}.png`;
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('logos')
          .upload(fileName, base64ToBlob(settings.certificate_background_data), {
            contentType: 'image/png',
            upsert: true
          });

        if (uploadError) throw uploadError;

        // Get public URL for the uploaded background
        const { data: { publicUrl } } = supabase.storage
          .from('logos')
          .getPublicUrl(fileName);

        settings.certificate_background_url = publicUrl;
      }

      // Update organization settings
      const { error } = await supabase
        .from('organization_settings')
        .update({
          name: settings.name,
          logo_url: settings.logo_url,
          logo_data: null, // Don't store base64 data in the database
          primary_color: settings.primary_color,
          website_url: settings.website_url,
          certificate_background_url: settings.certificate_background_url,
          certificate_background_data: null // Don't store base64 data in the database
        })
        .eq('id', '00000000-0000-0000-0000-000000000000');
      
      if (error) throw error;
      
      return settings;
    } catch (error) {
      console.error('Error updating organization settings:', error);
      throw error;
    }
  }
};

// Permission hook
export const usePermission = () => {
  const checkPermission = async (resource: Resource, action: Permission) => {
    const user = await auth.getCurrentUser();
    if (!user) return false;
    return auth.hasPermission(user.id, resource, action);
  };

  return { checkPermission };
};

// Database functions
export const db = {
  // Profile operations
  profiles: {
    get: async (userId: string) => {
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('user_id', userId)
          .maybeSingle();
        
        if (error) throw error;
        
        return data || {
          user_id: userId,
          full_name: '',
          phone: '',
          address: '',
          avatar_url: ''
        };
      } catch (error) {
        console.error('Error getting profile:', error);
        throw error;
      }
    },
    
    update: async (userId: string, updates: Partial<Profile>) => {
      try {
        const { error: upsertError } = await supabase
          .from('profiles')
          .upsert({
            ...updates,
            user_id: userId,
            updated_at: new Date().toISOString()
          });
        
        if (upsertError) throw upsertError;

        const { data, error: selectError } = await supabase
          .from('profiles')
          .select('*')
          .eq('user_id', userId)
          .single();
        
        if (selectError) throw selectError;
        return data;
      } catch (error) {
        console.error('Error updating profile:', error);
        throw error;
      }
    }
  }
};