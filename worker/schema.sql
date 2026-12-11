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
  who   TEXT,                         -- bartender (staff lines)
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

-- Phase 2: patrons (opt-in memory), their tallies, and the bulletin board. The Worker also creates these on first use.
CREATE TABLE IF NOT EXISTS patrons (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, skel TEXT NOT NULL UNIQUE, kind TEXT NOT NULL, key_hash TEXT NOT NULL, gid INTEGER, created INTEGER NOT NULL, last_seen INTEGER NOT NULL, prev_visit INTEGER, visits INTEGER NOT NULL DEFAULT 1, lines INTEGER NOT NULL DEFAULT 0, tells INTEGER NOT NULL DEFAULT 0, songs INTEGER NOT NULL DEFAULT 0, notes INTEGER NOT NULL DEFAULT 0);
CREATE INDEX IF NOT EXISTS patrons_gid ON patrons(gid);
CREATE INDEX IF NOT EXISTS patrons_seen ON patrons(last_seen);
CREATE TABLE IF NOT EXISTS patron_drinks (pid INTEGER NOT NULL, item TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (pid, item));
CREATE TABLE IF NOT EXISTS patron_met (pid INTEGER NOT NULL, who TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (pid, who));
CREATE TABLE IF NOT EXISTS notes (id INTEGER PRIMARY KEY AUTOINCREMENT, ts INTEGER NOT NULL, gid INTEGER, name TEXT NOT NULL, kind TEXT, target TEXT, text TEXT NOT NULL, hidden INTEGER NOT NULL DEFAULT 0);
CREATE INDEX IF NOT EXISTS notes_ts ON notes(ts);
