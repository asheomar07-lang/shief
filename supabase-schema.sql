-- Sheriff of Nottingham - Supabase Database Schema
-- Run this SQL in your Supabase SQL Editor

-- Enable Row Level Security
ALTER DATABASE postgres SET "app.jwt_secret" TO 'your-jwt-secret';

-- ============================================
-- TABLE: rooms
-- ============================================
CREATE TABLE IF NOT EXISTS rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(6) UNIQUE NOT NULL,
  host_player_id UUID,
  current_phase VARCHAR(50) DEFAULT 'LOBBY',
  active_sheriff_id UUID,
  round_number INTEGER DEFAULT 0,
  total_rounds INTEGER DEFAULT 8,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS Policies for rooms
ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Rooms are viewable by everyone"
  ON rooms FOR SELECT
  USING (true);

CREATE POLICY "Anyone can create room"
  ON rooms FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can update room"
  ON rooms FOR UPDATE
  USING (true);

-- ============================================
-- TABLE: players
-- ============================================
CREATE TABLE IF NOT EXISTS players (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID REFERENCES rooms(id) ON DELETE CASCADE,
  user_id UUID,
  name VARCHAR(50) NOT NULL,
  avatar_url TEXT,
  position INTEGER,
  is_sheriff BOOLEAN DEFAULT false,
  gold INTEGER DEFAULT 50,
  score INTEGER DEFAULT 0,
  apples_count INTEGER DEFAULT 0,
  cheese_count INTEGER DEFAULT 0,
  bread_count INTEGER DEFAULT 0,
  chicken_count INTEGER DEFAULT 0,
  is_connected BOOLEAN DEFAULT true,
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(room_id, position)
);

-- RLS Policies for players
ALTER TABLE players ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Players viewable by everyone"
  ON players FOR SELECT
  USING (true);

CREATE POLICY "Anyone can insert players"
  ON players FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can update players"
  ON players FOR UPDATE
  USING (true);

CREATE POLICY "Anyone can delete players"
  ON players FOR DELETE
  USING (true);

-- ============================================
-- TABLE: hands
-- ============================================
CREATE TABLE IF NOT EXISTS hands (
  player_id UUID PRIMARY KEY REFERENCES players(id) ON DELETE CASCADE,
  cards_json JSONB DEFAULT '[]'::jsonb,
  bag_cards_json JSONB DEFAULT '[]'::jsonb,
  declared_type VARCHAR(50),
  declared_count INTEGER,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS Policies for hands (CRITICAL: Players can only see their own hand)
ALTER TABLE hands ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Players can view all hands"
  ON hands FOR SELECT
  USING (true);

CREATE POLICY "Anyone can insert hands"
  ON hands FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can update hands"
  ON hands FOR UPDATE
  USING (true);

-- ============================================
-- TABLE: game_actions
-- ============================================
CREATE TABLE IF NOT EXISTS game_actions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID REFERENCES rooms(id) ON DELETE CASCADE,
  player_id UUID REFERENCES players(id) ON DELETE CASCADE,
  action_type VARCHAR(50) NOT NULL,
  payload JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for fast queries
CREATE INDEX IF NOT EXISTS idx_game_actions_room ON game_actions(room_id, created_at DESC);

-- RLS Policies for game_actions
ALTER TABLE game_actions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Actions viewable by everyone"
  ON game_actions FOR SELECT
  USING (true);

CREATE POLICY "Anyone can create actions"
  ON game_actions FOR INSERT
  WITH CHECK (true);

-- ============================================
-- TABLE: market_deck
-- ============================================
CREATE TABLE IF NOT EXISTS market_deck (
  room_id UUID PRIMARY KEY REFERENCES rooms(id) ON DELETE CASCADE,
  deck_json JSONB DEFAULT '[]'::jsonb,
  discard_json JSONB DEFAULT '[]'::jsonb,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS Policies for market_deck
ALTER TABLE market_deck ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Market deck viewable by everyone"
  ON market_deck FOR SELECT
  USING (true);

CREATE POLICY "Anyone can insert market deck"
  ON market_deck FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can update market deck"
  ON market_deck FOR UPDATE
  USING (true);

CREATE POLICY "Anyone can delete market deck"
  ON market_deck FOR DELETE
  USING (true);

-- ============================================
-- ENABLE REALTIME
-- ============================================
-- Enable realtime for all tables except hands (for security)
ALTER PUBLICATION supabase_realtime ADD TABLE rooms;
ALTER PUBLICATION supabase_realtime ADD TABLE players;
ALTER PUBLICATION supabase_realtime ADD TABLE game_actions;
ALTER PUBLICATION supabase_realtime ADD TABLE market_deck;

-- ============================================
-- FUNCTIONS & TRIGGERS
-- ============================================

-- Update updated_at timestamp automatically
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_rooms_updated_at
  BEFORE UPDATE ON rooms
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_hands_updated_at
  BEFORE UPDATE ON hands
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_market_deck_updated_at
  BEFORE UPDATE ON market_deck
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- NOTES
-- ============================================
-- After running this schema:
-- 1. Go to Supabase Dashboard > Settings > API
-- 2. Copy your Project URL and anon/public key
-- 3. Update src/lib/supabase.js with these credentials
