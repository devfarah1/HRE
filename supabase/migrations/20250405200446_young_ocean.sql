/*
  # Update Admin User Information

  1. Changes
    - Updates the admin user's credentials and information
    - Ensures the user exists before updating
*/

DO $$
DECLARE
  user_exists BOOLEAN;
BEGIN
  -- First check if the user exists
  SELECT EXISTS (
    SELECT 1 FROM auth.users WHERE email = 'admin@khadamatcom.com'
  ) INTO user_exists;
  
  IF user_exists THEN
    -- Update the existing admin user
    UPDATE auth.users
    SET 
      email = 'admin@khadamatcom.com',
      encrypted_password = crypt('Admin@123', gen_salt('bf')),
      updated_at = now(),
      last_sign_in_at = now(),
      raw_user_meta_data = jsonb_build_object(
        'name', 'مدير النظام',
        'role', 'admin',
        'phone', '0599123456',
        'address', 'غزة - فلسطين'
      )
    WHERE email = 'admin@khadamatcom.com';

    -- Also update in auth_users table
    UPDATE auth_users
    SET 
      role = 'admin'
    WHERE email = 'admin@khadamatcom.com';

    -- Create or update profile
    INSERT INTO profiles (
      user_id,
      full_name,
      phone,
      address,
      updated_at
    )
    SELECT 
      id,
      'مدير النظام',
      '0599123456',
      'غزة - فلسطين',
      now()
    FROM auth.users
    WHERE email = 'admin@khadamatcom.com'
    ON CONFLICT (user_id) 
    DO UPDATE SET
      full_name = 'مدير النظام',
      phone = '0599123456',
      address = 'غزة - فلسطين',
      updated_at = now();

  ELSE
    -- Create new admin user if doesn't exist
    INSERT INTO auth.users (
      instance_id,
      id,
      aud,
      role,
      email,
      encrypted_password,
      email_confirmed_at,
      recovery_sent_at,
      last_sign_in_at,
      raw_app_meta_data,
      raw_user_meta_data,
      created_at,
      updated_at,
      confirmation_token,
      email_change,
      email_change_token_new,
      recovery_token
    )
    VALUES (
      '00000000-0000-0000-0000-000000000000',
      gen_random_uuid(),
      'authenticated',
      'authenticated',
      'admin@khadamatcom.com',
      crypt('Admin@123', gen_salt('bf')),
      now(),
      now(),
      now(),
      '{"provider":"email","providers":["email"]}',
      jsonb_build_object(
        'name', 'مدير النظام',
        'role', 'admin',
        'phone', '0599123456',
        'address', 'غزة - فلسطين'
      ),
      now(),
      now(),
      '',
      '',
      '',
      ''
    );

    -- Insert into auth_users table
    INSERT INTO auth_users (email, role)
    VALUES ('admin@khadamatcom.com', 'admin')
    ON CONFLICT (email) DO NOTHING;

    -- Create profile for new admin
    INSERT INTO profiles (
      user_id,
      full_name,
      phone,
      address
    )
    SELECT 
      id,
      'مدير النظام',
      '0599123456',
      'غزة - فلسطين'
    FROM auth.users
    WHERE email = 'admin@khadamatcom.com'
    ON CONFLICT (user_id) DO NOTHING;
  END IF;
END $$;