/*
# Board game score tracker schema

1. New Tables
- `games` — one row per game session being tracked.
  - `id` (uuid, primary key)
  - `name` (text, not null) — display name of the session, e.g. "Friday Monopoly"
  - `game_type` (text, not null, default 'generic') — one of: 'monopoly', 'yahtzee', 'generic'
  - `created_at` (timestamp)
- `players` — players participating in a game session.
  - `id` (uuid, primary key)
  - `game_id` (uuid, not null, references games.id, cascades on delete)
  - `name` (text, not null)
  - `color` (text, not null) — token color used in the UI
  - `position` (integer, not null, default 0) — seat/turn order
  - `created_at` (timestamp)
- `scores` — individual score entries for a player in a game.
  - `id` (uuid, primary key)
  - `game_id` (uuid, not null, references games.id, cascades on delete)
  - `player_id` (uuid, not null, references players.id, cascades on delete)
  - `category` (text, not null, default 'points') — scoring row: e.g. a Yahtzee category, or 'points'/'round' for generic
  - `label` (text, not null, default '') — short human label shown in history, e.g. "Full House" or "Round 3"
  - `value` (integer, not null) — points (can be negative, e.g. Monopoly fines)
  - `created_at` (timestamp)

2. Security
- Enable RLS on all three tables.
- Single-tenant app with no sign-in: grant anon + authenticated full CRUD
  and use `USING (true)` / `WITH CHECK (true)` policies, because the data is
  intentionally shared/public (a family game night tracker).
*/

CREATE TABLE IF NOT EXISTS games (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  game_type text NOT NULL DEFAULT 'generic',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS players (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  game_id uuid NOT NULL REFERENCES games(id) ON DELETE CASCADE,
  name text NOT NULL,
  color text NOT NULL,
  position integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS scores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  game_id uuid NOT NULL REFERENCES games(id) ON DELETE CASCADE,
  player_id uuid NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  category text NOT NULL DEFAULT 'points',
  label text NOT NULL DEFAULT '',
  value integer NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_players_game ON players(game_id);
CREATE INDEX IF NOT EXISTS idx_scores_game ON scores(game_id);
CREATE INDEX IF NOT EXISTS idx_scores_player ON scores(player_id);

ALTER TABLE games ENABLE ROW LEVEL SECURITY;
ALTER TABLE players ENABLE ROW LEVEL SECURITY;
ALTER TABLE scores ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON games TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON players TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON scores TO anon, authenticated;

DROP POLICY IF EXISTS "anon_select_games" ON games;
CREATE POLICY "anon_select_games" ON games FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_games" ON games;
CREATE POLICY "anon_insert_games" ON games FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_games" ON games;
CREATE POLICY "anon_update_games" ON games FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_games" ON games;
CREATE POLICY "anon_delete_games" ON games FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_select_players" ON players;
CREATE POLICY "anon_select_players" ON players FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_players" ON players;
CREATE POLICY "anon_insert_players" ON players FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_players" ON players;
CREATE POLICY "anon_update_players" ON players FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_players" ON players;
CREATE POLICY "anon_delete_players" ON players FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_select_scores" ON scores;
CREATE POLICY "anon_select_scores" ON scores FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_scores" ON scores;
CREATE POLICY "anon_insert_scores" ON scores FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_scores" ON scores;
CREATE POLICY "anon_update_scores" ON scores FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_scores" ON scores;
CREATE POLICY "anon_delete_scores" ON scores FOR DELETE TO anon, authenticated USING (true);