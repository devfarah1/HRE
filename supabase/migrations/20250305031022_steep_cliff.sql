-- Add logo_data column to organization_settings
ALTER TABLE organization_settings 
ADD COLUMN logo_data text;

-- Update the logo_url to be nullable since we'll store the actual image data
ALTER TABLE organization_settings 
ALTER COLUMN logo_url DROP NOT NULL;