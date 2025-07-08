-- Add certificate_design column to organization_settings
ALTER TABLE organization_settings
ADD COLUMN IF NOT EXISTS certificate_design jsonb DEFAULT jsonb_build_object(
  'border_color', '#154360',
  'accent_color', '#8B0000',
  'font_family', 'Cairo',
  'font_size', '18px',
  'show_watermark', true,
  'show_qr_code', true,
  'show_serial_number', true,
  'footer_text', jsonb_build_object(
    'ar', 'الختم الرسمي',
    'en', 'Official Seal'
  )
);