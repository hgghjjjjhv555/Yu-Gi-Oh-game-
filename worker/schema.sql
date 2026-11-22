-- D1 database for accounts and online stats (worker/accounts.js).
-- Fresh database: npx wrangler d1 execute ygoduelorigins --remote --file worker/schema.sql
-- Existing database: apply the versioned worker/migrations/ files with `wrangler d1 migrations apply` before deploying code that depends on them.
-- Databases made before the avatar and team columns: ALTER TABLE users ADD COLUMN avatar TEXT; ... ADD COLUMN team TEXT;
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,            -- Discord user id
  name TEXT NOT NULL,
  avatar TEXT,                    -- Discord avatar hash; null: Discord's default picture
  team TEXT,                      -- slifer | ra | obelisk, chosen once on first sign-in
  wins INTEGER NOT NULL DEFAULT 0,
  losses INTEGER NOT NULL DEFAULT 0,
  draws INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);
-- Each player's own word on a finished online duel; a duel counts once both players' reports agree.
CREATE TABLE IF NOT EXISTS reports (
  match TEXT NOT NULL,            -- SHA-256 of the duel's seed: both players know it, nobody else picks it
  user TEXT NOT NULL,
  opponent TEXT NOT NULL,
  result TEXT NOT NULL,           -- win | loss | draw, from the reporter's side
  at INTEGER NOT NULL,
  PRIMARY KEY (match, user)
);
-- Each player's word that an online duel began: a player who then leaves without a result loses it (abandoned()).
CREATE TABLE IF NOT EXISTS starts (
  match TEXT NOT NULL,
  user TEXT NOT NULL,
  opponent TEXT NOT NULL,
  at INTEGER NOT NULL,
  PRIMARY KEY (match, user)
);
-- Counted duels; the primary key stops a duel from counting twice.
CREATE TABLE IF NOT EXISTS matches (
  id TEXT PRIMARY KEY,
  a TEXT NOT NULL,
  b TEXT NOT NULL,
  winner TEXT,                    -- null for a draw
  at INTEGER NOT NULL
);


-- Update the denormalized user counters in the same SQLite transaction as the unique match insert.
-- This prevents a successfully claimed match from remaining permanently uncounted if a later statement fails.
CREATE TRIGGER IF NOT EXISTS matches_update_user_stats
AFTER INSERT ON matches
BEGIN
  UPDATE users SET
    wins = wins + CASE WHEN NEW.winner = NEW.a THEN 1 ELSE 0 END,
    losses = losses + CASE WHEN NEW.winner = NEW.b THEN 1 ELSE 0 END,
    draws = draws + CASE WHEN NEW.winner IS NULL THEN 1 ELSE 0 END
  WHERE id = NEW.a;
  UPDATE users SET
    wins = wins + CASE WHEN NEW.winner = NEW.b THEN 1 ELSE 0 END,
    losses = losses + CASE WHEN NEW.winner = NEW.a THEN 1 ELSE 0 END,
    draws = draws + CASE WHEN NEW.winner IS NULL THEN 1 ELSE 0 END
  WHERE id = NEW.b;
END;
