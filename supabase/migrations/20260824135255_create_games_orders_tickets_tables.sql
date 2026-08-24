/*
# Create core tables for the gaming admin panel

This migration creates three tables for the Persian gaming admin panel ("گیم‌پنل"):
1. `games` — the game catalog with title, cover image, platform, active/pinned status, and account count
2. `orders` — customer orders linked to games
3. `tickets` — support tickets from customers

The app has no sign-in screen, so all policies use `TO anon, authenticated` with `USING (true)` / `WITH CHECK (true)` because the data is intentionally shared/public within this single-tenant admin panel.

## Tables

### games
- `id` (uuid, PK, auto-generated)
- `title` (text, not null) — game title
- `cover` (text) — cover image URL
- `platform` (text, not null) — one of: 'PS4', 'PS5', 'PS4 + PS5'
- `active` (boolean, default true) — whether the game is active
- `pinned` (boolean, default false) — whether the game is pinned
- `account_count` (integer, default 0) — number of accounts available
- `created_at` (timestamptz, default now())

### orders
- `id` (uuid, PK, auto-generated)
- `game_id` (uuid, FK to games, ON DELETE CASCADE)
- `customer_name` (text, not null) — name of the customer
- `customer_phone` (text) — contact phone
- `platform` (text, not null) — platform ordered
- `quantity` (integer, default 1) — number of accounts ordered
- `total_price` (integer, default 0) — total price in toman
- `status` (text, default 'pending') — one of: 'pending', 'processing', 'completed', 'cancelled'
- `created_at` (timestamptz, default now())

### tickets
- `id` (uuid, PK, auto-generated)
- `subject` (text, not null) — ticket subject
- `customer_name` (text, not null) — name of the customer
- `customer_phone` (text) — contact phone
- `priority` (text, default 'normal') — one of: 'low', 'normal', 'high', 'urgent'
- `status` (text, default 'open') — one of: 'open', 'answered', 'closed'
- `message` (text) — ticket body
- `created_at` (timestamptz, default now())

## Security
- RLS enabled on all three tables.
- All CRUD policies scoped to `anon, authenticated` with `USING (true)` / `WITH CHECK (true)` because this is a single-tenant admin panel with no sign-in screen.
*/

-- Games table
CREATE TABLE IF NOT EXISTS games (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  cover text,
  platform text NOT NULL DEFAULT 'PS5',
  active boolean NOT NULL DEFAULT true,
  pinned boolean NOT NULL DEFAULT false,
  account_count integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE games ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_games" ON games;
CREATE POLICY "anon_select_games" ON games FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_games" ON games;
CREATE POLICY "anon_insert_games" ON games FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_games" ON games;
CREATE POLICY "anon_update_games" ON games FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_games" ON games;
CREATE POLICY "anon_delete_games" ON games FOR DELETE
  TO anon, authenticated USING (true);

-- Orders table
CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  game_id uuid REFERENCES games(id) ON DELETE CASCADE,
  customer_name text NOT NULL,
  customer_phone text,
  platform text NOT NULL DEFAULT 'PS5',
  quantity integer NOT NULL DEFAULT 1,
  total_price integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_orders" ON orders;
CREATE POLICY "anon_select_orders" ON orders FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_orders" ON orders;
CREATE POLICY "anon_insert_orders" ON orders FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_orders" ON orders;
CREATE POLICY "anon_update_orders" ON orders FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_orders" ON orders;
CREATE POLICY "anon_delete_orders" ON orders FOR DELETE
  TO anon, authenticated USING (true);

-- Tickets table
CREATE TABLE IF NOT EXISTS tickets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  subject text NOT NULL,
  customer_name text NOT NULL,
  customer_phone text,
  priority text NOT NULL DEFAULT 'normal',
  status text NOT NULL DEFAULT 'open',
  message text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE tickets ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_tickets" ON tickets;
CREATE POLICY "anon_select_tickets" ON tickets FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_tickets" ON tickets;
CREATE POLICY "anon_insert_tickets" ON tickets FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_tickets" ON tickets;
CREATE POLICY "anon_update_tickets" ON tickets FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_tickets" ON tickets;
CREATE POLICY "anon_delete_tickets" ON tickets FOR DELETE
  TO anon, authenticated USING (true);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_orders_game_id ON orders(game_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_tickets_status ON tickets(status);
CREATE INDEX IF NOT EXISTS idx_games_platform ON games(platform);
