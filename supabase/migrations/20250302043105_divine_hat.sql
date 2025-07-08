/*
  # Create admin user

  This migration creates a default admin user for the application.
  
  1. Creates a user in the auth schema with email admin@example.com
  2. Sets a default password for the admin user
*/

-- First check if the user already exists
DO $$
DECLARE
  user_exists BOOLEAN;
BEGIN
  SELECT EXISTS (
    SELECT 1 FROM auth.users WHERE email = 'admin@example.com'
  ) INTO user_exists;
  
  IF NOT user_exists THEN
    -- Insert the admin user if it doesn't exist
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
      'admin@example.com',
      crypt('100200300@', gen_salt('bf')),
      now(),
      now(),
      now(),
      '{"provider":"email","providers":["email"]}',
      '{"name":"System Administrator"}',
      now(),
      now(),
      '',
      '',
      '',
      ''
    );
  ELSE
    -- Update the existing user's password
    UPDATE auth.users
    SET 
      encrypted_password = crypt('100200300@', gen_salt('bf')),
      updated_at = now(),
      last_sign_in_at = now()
    WHERE email = 'admin@example.com';
  END IF;
END $$;

-- Also insert into auth_users table for our application
INSERT INTO auth_users (email, role)
VALUES ('admin@example.com', 'admin')
ON CONFLICT (email) DO NOTHING;