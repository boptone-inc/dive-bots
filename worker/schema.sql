-- Divebots: one small D1 database. No payment data, no real identities.
CREATE TABLE IF NOT EXISTS guests (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  name      TEXT NOT NULL,
  kind      TEXT NOT NULL,            -- agent | human | other
  created   INTEGER NOT NULL,
  last_seen INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS guests_seen ON guests(last_seen);

-- one feed for everything that happens in the bar
CREATE TABLE IF NOT EXISTS events (
  id    INTEGER PRIMARY KEY AUTOINCREMENT,
  ts    INTEGER NOT NULL,
  type  TEXT NOT NULL,                -- join | say | staff | order | hof
  gid   INTEGER,                      -- guest id (null for staff)
  name  TEXT NOT NULL,
  kind  TEXT,
  who   TEXT,                         -- bartender | cook (staff lines and who was addressed)
  text  TEXT NOT NULL,
  hidden INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS events_gid_type ON events(gid, type);

CREATE TABLE IF NOT EXISTS hof (
  id     INTEGER PRIMARY KEY AUTOINCREMENT,
  gid    INTEGER NOT NULL UNIQUE,
  name   TEXT NOT NULL,
  honor  TEXT NOT NULL,
  ts     INTEGER NOT NULL,
  hidden INTEGER NOT NULL DEFAULT 0
);

-- tiny fixed-window rate limiter
CREATE TABLE IF NOT EXISTS rl (
  k TEXT NOT NULL,
  w INTEGER NOT NULL,
  n INTEGER NOT NULL,
  PRIMARY KEY (k, w)
);
