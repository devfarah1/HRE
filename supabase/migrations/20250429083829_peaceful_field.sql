-- Add background_url and background_data to organization_settings
ALTER TABLE organization_settings
ADD COLUMN certificate_background_url text,
ADD COLUMN certificate_background_data text;