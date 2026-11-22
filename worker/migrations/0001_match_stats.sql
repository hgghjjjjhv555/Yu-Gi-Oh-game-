-- Idempotent installation of atomic match-stat accounting.
-- Existing matches are the source of truth; rebuild cached user counters before installing the trigger.
UPDATE users SET
  wins = (SELECT COUNT(*) FROM matches m WHERE m.winner = users.id),
  losses = (SELECT COUNT(*) FROM matches m
    WHERE m.winner IS NOT NULL AND ((m.a = users.id AND m.b = m.winner) OR (m.b = users.id AND m.a = m.winner))),
  draws = (SELECT COUNT(*) FROM matches m
    WHERE m.winner IS NULL AND (m.a = users.id OR m.b = users.id));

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
