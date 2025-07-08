-- First, delete any existing rows
DELETE FROM organization_settings;

-- Then insert a single row with a fixed ID
INSERT INTO organization_settings (
  id,
  name,
  logo_url,
  primary_color
)
VALUES (
  '00000000-0000-0000-0000-000000000000',
  'مركز جنين للتدريب',
  'https://munster.website/wp-content/uploads/2024/09/454411935_821696416756070_5490365345686331266_n.jpg',
  '#1c5f7a'
);

-- Add a constraint to ensure only one row exists
ALTER TABLE organization_settings ADD CONSTRAINT organization_settings_single_row CHECK (id = '00000000-0000-0000-0000-000000000000');