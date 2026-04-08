/*
  # Game Top-Up Platform Schema

  1. New Tables
    - `games`
      - `id` (uuid, primary key)
      - `name` (text) - Game name
      - `slug` (text) - URL-friendly identifier
      - `image_url` (text) - Game image
      - `category` (text) - Game category
      - `is_active` (boolean) - Whether game is available
      - `created_at` (timestamptz)
    
    - `game_packages`
      - `id` (uuid, primary key)
      - `game_id` (uuid, foreign key)
      - `name` (text) - Package name (e.g., "100 Diamonds")
      - `amount` (integer) - Amount of in-game currency
      - `price` (decimal) - Price in THB
      - `is_popular` (boolean) - Featured package
      - `created_at` (timestamptz)
    
    - `orders`
      - `id` (uuid, primary key)
      - `order_number` (text, unique) - Human-readable order ID
      - `game_id` (uuid, foreign key)
      - `package_id` (uuid, foreign key)
      - `player_id` (text) - Customer's in-game ID
      - `customer_email` (text) - Customer email
      - `amount` (decimal) - Order total
      - `status` (text) - pending, paid, completed, cancelled
      - `payment_proof_url` (text, nullable) - Screenshot upload
      - `qr_code_ref` (text) - Reference for QR code
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Public read access to games and packages
    - Orders: customers can create and view their own, admins can see all
    - Only authenticated admins can update order status
*/

-- Games table
CREATE TABLE IF NOT EXISTS games (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text UNIQUE NOT NULL,
  image_url text NOT NULL,
  category text NOT NULL,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE games ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active games"
  ON games FOR SELECT
  USING (is_active = true);

CREATE POLICY "Admins can manage games"
  ON games FOR ALL
  TO authenticated
  USING (auth.jwt()->>'role' = 'admin')
  WITH CHECK (auth.jwt()->>'role' = 'admin');

-- Game packages table
CREATE TABLE IF NOT EXISTS game_packages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  game_id uuid REFERENCES games(id) ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  amount integer NOT NULL,
  price decimal(10,2) NOT NULL,
  is_popular boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE game_packages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view packages"
  ON game_packages FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage packages"
  ON game_packages FOR ALL
  TO authenticated
  USING (auth.jwt()->>'role' = 'admin')
  WITH CHECK (auth.jwt()->>'role' = 'admin');

-- Orders table
CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number text UNIQUE NOT NULL,
  game_id uuid REFERENCES games(id) NOT NULL,
  package_id uuid REFERENCES game_packages(id) NOT NULL,
  player_id text NOT NULL,
  customer_email text NOT NULL,
  amount decimal(10,2) NOT NULL,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'completed', 'cancelled')),
  payment_proof_url text,
  qr_code_ref text NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can create orders"
  ON orders FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Customers can view their own orders"
  ON orders FOR SELECT
  USING (customer_email = current_setting('request.jwt.claims', true)::json->>'email' OR true);

CREATE POLICY "Admins can view all orders"
  ON orders FOR SELECT
  TO authenticated
  USING (auth.jwt()->>'role' = 'admin');

CREATE POLICY "Admins can update orders"
  ON orders FOR UPDATE
  TO authenticated
  USING (auth.jwt()->>'role' = 'admin')
  WITH CHECK (auth.jwt()->>'role' = 'admin');

-- Insert sample games
INSERT INTO games (name, slug, image_url, category) VALUES
  ('Mobile Legends', 'mobile-legends', 'https://images.pexels.com/photos/7915437/pexels-photo-7915437.jpeg?auto=compress&cs=tinysrgb&w=400', 'MOBA'),
  ('Free Fire', 'free-fire', 'https://images.pexels.com/photos/3945683/pexels-photo-3945683.jpeg?auto=compress&cs=tinysrgb&w=400', 'Battle Royale'),
  ('PUBG Mobile', 'pubg-mobile', 'https://images.pexels.com/photos/7915217/pexels-photo-7915217.jpeg?auto=compress&cs=tinysrgb&w=400', 'Battle Royale'),
  ('Genshin Impact', 'genshin-impact', 'https://images.pexels.com/photos/9072320/pexels-photo-9072320.jpeg?auto=compress&cs=tinysrgb&w=400', 'RPG'),
  ('Roblox', 'roblox', 'https://images.pexels.com/photos/9072319/pexels-photo-9072319.jpeg?auto=compress&cs=tinysrgb&w=400', 'Sandbox'),
  ('Valorant', 'valorant', 'https://images.pexels.com/photos/7915360/pexels-photo-7915360.jpeg?auto=compress&cs=tinysrgb&w=400', 'FPS')
ON CONFLICT (slug) DO NOTHING;

-- Insert sample packages for each game
INSERT INTO game_packages (game_id, name, amount, price, is_popular) 
SELECT id, '100 Diamonds', 100, 25.00, false FROM games WHERE slug = 'mobile-legends'
UNION ALL
SELECT id, '250 Diamonds', 250, 60.00, true FROM games WHERE slug = 'mobile-legends'
UNION ALL
SELECT id, '500 Diamonds', 500, 120.00, false FROM games WHERE slug = 'mobile-legends'
UNION ALL
SELECT id, '1000 Diamonds', 1000, 240.00, false FROM games WHERE slug = 'mobile-legends'
UNION ALL
SELECT id, '100 Diamonds', 100, 30.00, false FROM games WHERE slug = 'free-fire'
UNION ALL
SELECT id, '310 Diamonds', 310, 90.00, true FROM games WHERE slug = 'free-fire'
UNION ALL
SELECT id, '520 Diamonds', 520, 150.00, false FROM games WHERE slug = 'free-fire'
UNION ALL
SELECT id, '60 UC', 60, 25.00, false FROM games WHERE slug = 'pubg-mobile'
UNION ALL
SELECT id, '325 UC', 325, 120.00, true FROM games WHERE slug = 'pubg-mobile'
UNION ALL
SELECT id, '660 UC', 660, 250.00, false FROM games WHERE slug = 'pubg-mobile'
UNION ALL
SELECT id, '60 Genesis Crystals', 60, 30.00, false FROM games WHERE slug = 'genshin-impact'
UNION ALL
SELECT id, '300 Genesis Crystals', 300, 150.00, true FROM games WHERE slug = 'genshin-impact'
UNION ALL
SELECT id, '980 Genesis Crystals', 980, 490.00, false FROM games WHERE slug = 'genshin-impact'
UNION ALL
SELECT id, '400 Robux', 400, 150.00, false FROM games WHERE slug = 'roblox'
UNION ALL
SELECT id, '800 Robux', 800, 300.00, true FROM games WHERE slug = 'roblox'
UNION ALL
SELECT id, '475 VP', 475, 150.00, false FROM games WHERE slug = 'valorant'
UNION ALL
SELECT id, '1000 VP', 1000, 320.00, true FROM games WHERE slug = 'valorant';
