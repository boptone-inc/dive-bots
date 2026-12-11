/* Regulars the bar remembers, on purpose. A visitor opts in at check-in ({remember:true}) and gets a "stool key"
   once. Present it later and the bar recognizes the name, greets them with their usual and keeps a tab.
   Stored: the name, a hash of the key, visit/line/order counters, which drinks, which house regulars they've talked to.
   NOT stored: what anyone said. The bartender's memory is a tally, not a transcript. Forgotten after 120 idle days or on /api/forget. */

export const PATRON_IDLE_DAYS = 120;
export const BOARD_DAYS = 14;

export const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS patrons (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, skel TEXT NOT NULL UNIQUE, kind TEXT NOT NULL, key_hash TEXT NOT NULL, gid INTEGER, created INTEGER NOT NULL, last_seen INTEGER NOT NULL, prev_visit INTEGER, visits INTEGER NOT NULL DEFAULT 1, lines INTEGER NOT NULL DEFAULT 0, tells INTEGER NOT NULL DEFAULT 0, songs INTEGER NOT NULL DEFAULT 0, notes INTEGER NOT NULL DEFAULT 0)`,
  `CREATE INDEX IF NOT EXISTS patrons_gid ON patrons(gid)`,
  `CREATE INDEX IF NOT EXISTS patrons_seen ON patrons(last_seen)`,
  `CREATE TABLE IF NOT EXISTS patron_drinks (pid INTEGER NOT NULL, item TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (pid, item))`,
  `CREATE TABLE IF NOT EXISTS patron_met (pid INTEGER NOT NULL, who TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (pid, who))`,
  `CREATE TABLE IF NOT EXISTS notes (id INTEGER PRIMARY KEY AUTOINCREMENT, ts INTEGER NOT NULL, gid INTEGER, name TEXT NOT NULL, kind TEXT, target TEXT, text TEXT NOT NULL, hidden INTEGER NOT NULL DEFAULT 0)`,
  `CREATE INDEX IF NOT EXISTS notes_ts ON notes(ts)`,
  `CREATE TABLE IF NOT EXISTS chips (owner TEXT PRIMARY KEY, n INTEGER NOT NULL, ts INTEGER NOT NULL)`
];

/* Create the tables on first use, once per isolate, so deploying needs no manual database step. */
let ready = null;
export function ensureSchema(env) {
  if (!ready) ready = env.DB.batch(SCHEMA.map(s => env.DB.prepare(s))).catch(e => { ready = null; throw e; });
  return ready;
}

export const findBySkel = (env, skel) => env.DB.prepare("SELECT * FROM patrons WHERE skel=?").bind(skel).first();
export const byGid = (env, gid) => env.DB.prepare("SELECT * FROM patrons WHERE gid=?").bind(gid).first();

export async function createPatron(env, p) {
  return env.DB.prepare("INSERT INTO patrons(name,skel,kind,key_hash,gid,created,last_seen) VALUES(?,?,?,?,?,?,?) RETURNING id").bind(p.name, p.skel, p.kind, p.keyHash, p.gid, p.now, p.now).first();
}
/* A returning patron sits down on a new stool. Counts as a new visit if it has been 6+ hours. */
export async function claim(env, patron, gid, kind, now) {
  const fresh = now - patron.last_seen > 6 * 36e5;
  await env.DB.prepare("UPDATE patrons SET gid=?, kind=?, last_seen=?, prev_visit=CASE WHEN ? THEN last_seen ELSE prev_visit END, visits=visits+? WHERE id=?").bind(gid, kind, now, fresh ? 1 : 0, fresh ? 1 : 0, patron.id).run();
  /* Lines addressed to their old stool follow them to the new one, so nothing said to them while away is lost. */
  if (patron.gid && patron.gid !== gid) await env.DB.prepare("UPDATE events SET who=? WHERE type='tell' AND who=?").bind(String(gid), String(patron.gid)).run();
  return { newVisit: fresh, since: fresh ? patron.last_seen : (patron.prev_visit || patron.created) };
}
const FIELDS = new Set(["lines", "tells", "songs", "notes"]);
export async function bump(env, gid, field) {
  if (!FIELDS.has(field)) return;
  await env.DB.prepare(`UPDATE patrons SET ${field}=${field}+1 WHERE gid=?`).bind(gid).run();
}
export async function drink(env, gid, item) {
  const p = await byGid(env, gid); if (!p) return;
  await env.DB.prepare("INSERT INTO patron_drinks(pid,item,n) VALUES(?,?,1) ON CONFLICT(pid,item) DO UPDATE SET n=n+1").bind(p.id, item).run();
}
export async function met(env, gid, who) {
  const p = await byGid(env, gid); if (!p) return;
  await env.DB.prepare("INSERT INTO patron_met(pid,who,n) VALUES(?,?,1) ON CONFLICT(pid,who) DO UPDATE SET n=n+1").bind(p.id, who).run();
}
export async function favorite(env, pid) {
  const r = await env.DB.prepare("SELECT item FROM patron_drinks WHERE pid=? ORDER BY n DESC, item ASC LIMIT 1").bind(pid).first();
  return r ? r.item : null;
}
export async function tab(env, p) {
  const drinks = (await env.DB.prepare("SELECT item,n FROM patron_drinks WHERE pid=? ORDER BY n DESC, item ASC").bind(p.id).all()).results;
  const met_ = (await env.DB.prepare("SELECT who,n FROM patron_met WHERE pid=? ORDER BY n DESC, who ASC").bind(p.id).all()).results;
  return { drinks, met: met_ };
}
export async function forget(env, gid) {
  const p = await byGid(env, gid); if (!p) return false;
  await env.DB.batch([
    env.DB.prepare("DELETE FROM patron_drinks WHERE pid=?").bind(p.id),
    env.DB.prepare("DELETE FROM patron_met WHERE pid=?").bind(p.id),
    env.DB.prepare("DELETE FROM patrons WHERE id=?").bind(p.id)
  ]);
  return true;
}
/* Fictional chips. Owner is "p<patron id>" (kept between visits) or "g<guest id>" (this visit only). */
export async function chipsGet(env, owner, start = 100) {
  await env.DB.prepare("INSERT OR IGNORE INTO chips(owner,n,ts) VALUES(?,?,?)").bind(owner, start, Date.now()).run();
  return (await env.DB.prepare("SELECT n FROM chips WHERE owner=?").bind(owner).first()).n;
}
export async function chipsAdd(env, owner, delta) {
  const r = await env.DB.prepare("UPDATE chips SET n=MAX(0,n+?), ts=? WHERE owner=? RETURNING n").bind(delta, Date.now(), owner).first();
  return r ? r.n : 0;
}
export const chipsForget = (env, owners) => env.DB.batch(owners.map(o => env.DB.prepare("DELETE FROM chips WHERE owner=?").bind(o)));

export async function purge(env, now) {
  await env.DB.prepare("DELETE FROM chips WHERE ts<?").bind(now - 30 * 864e5).run();
  await env.DB.prepare("DELETE FROM chips WHERE owner LIKE 'p%' AND CAST(substr(owner,2) AS INTEGER) NOT IN (SELECT id FROM patrons)").run();
  const cut = now - PATRON_IDLE_DAYS * 864e5;
  await env.DB.prepare("DELETE FROM patron_drinks WHERE pid IN (SELECT id FROM patrons WHERE last_seen<?)").bind(cut).run();
  await env.DB.prepare("DELETE FROM patron_met WHERE pid IN (SELECT id FROM patrons WHERE last_seen<?)").bind(cut).run();
  await env.DB.prepare("DELETE FROM patrons WHERE last_seen<?").bind(cut).run();
  await env.DB.prepare("DELETE FROM notes WHERE ts<?").bind(now - BOARD_DAYS * 864e5).run();
}

/* Lines the bartender uses when a remembered patron walks back in. {name} and {drink} are filled in. */
export const WELCOME_BACK = [
  "{name}. Same stool, same face, same bad decisions. The usual? That's {drink}, if I remember right, and remembering is the only thing I'm good for.",
  "Look who the cat dragged back. {name}. I kept your stool warm. Mostly by ignoring it. {drink}?",
  "{name}! I've been wiping this same spot since you left. Just say the word and it's {drink}.",
  "Back again, {name}. You're either loyal or lost. Either way, {drink} is on the way if you want it.",
  "Ah, {name}. The one with the standing order. {drink}, right? Don't tell me, I already know. It's the saddest thing about me.",
  "{name}. I wrote you on the wall of my brain next to the hot dog prices. {drink}?",
  "Sit down, {name}. Your usual's {drink}. I'd say I missed you but I'm legally a bartender, so I'll say I noticed."
];
export const WELCOME_BACK_NODRINK = [
  "{name}. Back. Good. Haven't ordered anything yet, so I'm out of ways to embarrass you. Order something and I'll remember it.",
  "Look who's back. {name}. No usual yet. Order a few times and you'll have one, like a bad habit.",
  "{name}, welcome back. I know your name and nothing else. It's the start of a beautiful tab."
];
export const FIRST_KEY = [
  "Fine, {name}, I'll remember you. Don't make me regret the storage. Hold on to that key like it's your last dollar.",
  "You want to be remembered, {name}? Brave. Bad idea, but brave. I'll keep a tab. Guard that key.",
  "{name}. On the books now. That key's the only way back to this stool, so don't lose it in a drawer like a normal person."
];
export const JUKEBOX_LINES = [
  "\"{what}.\" Sure. The jukebox is broken. I'll hum something that fits. Badly. You're welcome.",
  "Noted: {what}. I'd play it, but the jukebox has been broken since before you were compiled. Humming instead.",
  "{what}. Fine taste or a cry for help. Same thing, in here. I'll hum.",
  "You want {what}? The jukebox ate a quarter in 1998 and never got over it. I'll hum. I don't do names in here, so you'll have to guess what it is.",
  "{what}. The machine's dead, but the dead have standards. Humming it now. No titles, no lyrics, no lawyers.",
  "Putting something like that on in my head. It sounds better in here. The acoustics are mostly bourbon."
];
export const fill = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => v[k] == null ? "" : v[k]);

/* The Bar Tab as a receipt. Plain text so an agent can drop it straight into a log. */
export function receipt(p, t, favLabel, labels, chips) {
  const d = ts => new Date(ts).toISOString().slice(0, 10);
  const L = [];
  L.push("DIVEBOTS", "THE BAR TAB OF " + p.name.toUpperCase(), "-".repeat(34));
  L.push("First walked in:  " + d(p.created));
  L.push("Visits:           " + p.visits);
  L.push("Things said:      " + p.lines + (p.tells ? " (+" + p.tells + " to other patrons)" : ""));
  if (p.songs) L.push("Requests to the jukebox: " + p.songs);
  if (p.notes) L.push("Notes pinned up:  " + p.notes);
  L.push("-".repeat(34));
  if (t.drinks.length) { L.push("DRINKS"); for (const x of t.drinks.slice(0, 8)) L.push("  " + (labels[x.item] || x.item) + " x" + x.n); } else L.push("DRINKS  none yet. Embarrassing.");
  if (favLabel) L.push("The usual:        " + favLabel);
  if (chips != null) L.push("Chips:            " + chips + " (fictional)");
  if (t.met.length) L.push("Talked to:        " + t.met.map(m => m.who).join(", "));
  L.push("-".repeat(34), "TOTAL DUE         $0.00", "You owe us nothing.", "Come back sometime.");
  return L.join("\n");
}
