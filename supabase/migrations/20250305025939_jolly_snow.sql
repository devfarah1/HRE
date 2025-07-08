-- Create organization settings table
CREATE TABLE IF NOT EXISTS organization_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL DEFAULT 'مركز جنين للتدريب',
  logo_url text NOT NULL DEFAULT 'https://munster.website/wp-content/uploads/2024/09/454411935_821696416756070_5490365345686331266_n.jpg',
  primary_color text NOT NULL DEFAULT '#1c5f7a',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE organization_settings ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Allow all operations for authenticated users on organization_settings"
ON organization_settings FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Allow all operations for anon users on organization_settings"
ON organization_settings FOR ALL TO anon USING (true) WITH CHECK (true);

-- Insert default settings
INSERT INTO organization_settings (name, logo_url, primary_color)
VALUES (
  'مركز جنين للتدريب',
  'https://munster.website/wp-content/uploads/2024/09/454411935_821696416756070_5490365345686331266_n.jpg',
  '#1c5f7a'
)
ON CONFLICT DO NOTHING;