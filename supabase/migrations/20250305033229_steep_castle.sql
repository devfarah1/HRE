/*
  # Update Admin Credentials

  1. Changes
    - Updates the admin user's email and password
    - Updates the admin user's metadata
*/

DO $$
DECLARE
  user_exists BOOLEAN;
BEGIN
  -- First check if the user exists
  SELECT EXISTS (
    SELECT 1 FROM auth.users WHERE email = 'admin@example.com'
  ) INTO user_exists;
  
  IF user_exists THEN
    -- Update the existing admin user
    UPDATE auth.users
    SET 
      email = 'admin@khadamatcom.com',
      encrypted_password = crypt('Admin@123', gen_salt('bf')),
      updated_at = now(),
      last_sign_in_at = now(),
      raw_user_meta_data = '{"name":"مدير النظام"}'
    WHERE email = 'admin@example.com';

    -- Also update in auth_users table
    UPDATE auth_users
    SET email = 'admin@khadamatcom.com'
    WHERE email = 'admin@example.com';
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
      '{"name":"مدير النظام"}',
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
  END IF;
END $$;