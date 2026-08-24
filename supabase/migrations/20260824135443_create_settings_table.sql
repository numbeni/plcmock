/*
# Create settings table for shop configuration

1. New Tables
- `settings`
- `id` (uuid, primary key, auto-generated)
- `shop_name` (text, default 'گیم‌پنل') — shop display name
- `owner_name` (text, default 'مدیر') — owner name
- `owner_phone` (text) — owner contact phone
- `support_phone` (text) — support contact phone
- `default_platform` (text, default 'PS5') — default platform for new games
- `currency` (text, default 'تومان') — currency label
- `created_at` (timestamptz, default now())
- `updated_at` (timestamptz, default now())

2. Security
- Enable RLS on `settings`.
- Allow anon + authenticated CRUD (single-tenant admin panel, no sign-in).
*/

CREATE TABLE IF NOT EXISTS settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_name text NOT NULL DEFAULT 'گیم‌پنل',
  owner_name text NOT NULL DEFAULT 'مدیر',
  owner_phone text DEFAULT '',
  support_phone text DEFAULT '',
  default_platform text NOT NULL DEFAULT 'PS5',
  currency text NOT NULL DEFAULT 'تومان',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_settings" ON settings;
CREATE POLICY "anon_select_settings" ON settings FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_settings" ON settings;
CREATE POLICY "anon_insert_settings" ON settings FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_settings" ON settings;
CREATE POLICY "anon_update_settings" ON settings FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_settings" ON settings;
CREATE POLICY "anon_delete_settings" ON settings FOR DELETE
  TO anon, authenticated USING (true);
