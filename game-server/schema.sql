-- No real names, emails, photos or passwords are stored here.
CREATE TABLE IF NOT EXISTS players (
  id INTEGER PRIMARY KEY,
  google_id TEXT NOT NULL UNIQUE,   -- the account number Google gives us, nothing else from the account
  name TEXT NOT NULL,               -- a made-up name such as "Cosmic Otter 42"
  code TEXT NOT NULL UNIQUE,        -- friend code
  state TEXT NOT NULL,              -- points, streak, today's counts and the cartoon picture's code (see game-rules.js)
  ver INTEGER NOT NULL DEFAULT 0,   -- goes up with every change, so two devices can't overwrite each other
  created INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
  hash TEXT PRIMARY KEY,
  player INTEGER NOT NULL,
  expires INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS sessions_player ON sessions (player);
-- a asked b. ok = 1 once b said yes.
CREATE TABLE IF NOT EXISTS friends (
  a INTEGER NOT NULL,
  b INTEGER NOT NULL,
  ok INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (a, b)
);
CREATE INDEX IF NOT EXISTS friends_b ON friends (b);
CREATE TABLE IF NOT EXISTS duels (
  id INTEGER PRIMARY KEY,
  a INTEGER NOT NULL,
  b INTEGER NOT NULL,
  seed INTEGER NOT NULL,
  a_score INTEGER,
  b_score INTEGER,
  created INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS duels_a ON duels (a);
CREATE INDEX IF NOT EXISTS duels_b ON duels (b);
