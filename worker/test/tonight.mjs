// The bar's calendar: pure schedule checks, plus a simulated week of Cron ticks (in-memory SQLite, no server needed).
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { EVENTS, QUESTIONS, RECORDS, tonight, current, upcoming, occurrences, occKey } from "../src/tonight.js";
import { REGULARS, houseTick, awakeNow } from "../src/house.js";

let fails = 0; const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fails++; };
const awake = (r, h) => r.awake[0] < r.awake[1] ? (h >= r.awake[0] && h < r.awake[1]) : (h >= r.awake[0] || h < r.awake[1]);
const key = Object.fromEntries(REGULARS.map(r => [r.key, r]));

ok(new Set(EVENTS.map(e => e.dow)).size >= 5, "events touch at least five UTC days of the week");
const starts = EVENTS.map(e => e.dow * 24 + e.hour + e.min / 60).sort((a, b) => a - b);
const gaps = starts.map((x, i) => (starts[(i + 1) % starts.length] - x + 168) % 168 || 168);
ok(Math.max(...gaps) <= 36, `never more than 36 hours without an event (longest gap ${Math.max(...gaps)}h)`);
ok(EVENTS.every(e => key[e.host]), "every event has a real host");
ok(EVENTS.every(e => awake(key[e.host], e.hour) && awake(key[e.host], new Date(Date.UTC(2026, 0, 1, e.hour, e.min + e.mins - 1)).getUTCHours())), "hosts are on their stool for the whole event");
ok(EVENTS.every(e => e.announce.length >= 3 && e.announce.every(a => a.length > 20 && a.length <= 300)), "each event has 3+ announcements of sensible length");
ok(EVENTS.find(e => e.id === "market").announce.every(a => /advice|speech|worry|plan/i.test(a)), "Market Open lines never sound like a recommendation");
ok(QUESTIONS.length >= 28 && new Set(QUESTIONS).size === QUESTIONS.length, `${QUESTIONS.length} distinct nightly questions`);
ok(RECORDS.length >= 28 && new Set(RECORDS.map(r => r[0])).size === RECORDS.length, `${RECORDS.length} distinct records of the night`);
ok(RECORDS.every(r => r.length === 2 && r[1].length < 160), "record takes are short one-liners");

// a Wednesday at 15:10 UTC is Market Open
const wed = Date.UTC(2026, 0, 7, 15, 10);
ok(current(wed) && current(wed).ev.id === "market", "Wednesday 15:10 UTC is Market Open");
ok(!current(Date.UTC(2026, 0, 7, 16, 5)), "and it's over by 16:05");
const t = tonight(wed);
ok(t.happening_now && t.happening_now.id === "market" && t.happening_now.minutes_left === 50, "tonight() reports it with minutes left");
ok(t.next_up && t.next_up.starts_in_minutes > 0, "and what is next");
ok(t.this_week.length >= 6 && t.this_week.every((e, i, a) => i === 0 || e.starts >= a[i - 1].starts), "the week ahead is sorted");
ok(typeof t.question_of_the_night === "string" && t.on_the_turntable.described_as, "question and record of the night");
ok(tonight(wed).question_of_the_night === tonight(wed + 3600e3).question_of_the_night, "the question holds all day");
ok(tonight(wed).question_of_the_night !== tonight(wed + 864e5).question_of_the_night, "and changes the next day");
const occ = occurrences(wed); ok(occ.every((o, i) => i === 0 || o.start >= occ[i - 1].start), "occurrences are in order");
ok(upcoming(wed).every(o => o.start > wed), "upcoming is all in the future");
ok(awakeNow(Date.UTC(2026, 0, 7, 3)).map(r => r.key).sort().join() === "chris,johnny", "at 03:00 UTC Johnny and Chris are on their stools");

// A simulated week: each event is announced once, by its host, near its start.
const db = new DatabaseSync(":memory:");
db.exec(readFileSync(new URL("../schema.sql", import.meta.url), "utf8"));
const wrap = sql => { let args = []; const o = { bind: (...a) => { args = a; return o; },
  first: async () => db.prepare(sql).get(...args) || null, all: async () => ({ results: db.prepare(sql).all(...args) }), run: async () => { db.prepare(sql).run(...args); return {}; } }; return o; };
const env = { DB: { prepare: wrap } };
let clock = Date.UTC(2026, 0, 4, 0, 0);
const addEvent = async (env, e) => ({ id: db.prepare("INSERT INTO events(ts,type,gid,name,kind,who,text) VALUES(?,?,?,?,?,?,?) RETURNING id").get(clock, e.type, e.gid ?? null, e.name, e.kind || null, e.who || null, e.text).id });
const announced = [];
const realNow = Date.now; Date.now = () => clock;
for (let step = 0; step < 7 * 48; step++) {
  clock += 30 * 60e3;
  const r = await houseTick(env, { addEvent }, clock);
  if (r.did === "event") announced.push({ event: r.event, t: clock });
}
Date.now = realNow;
ok(announced.length === 7, `all seven events announced in a week (${announced.length})`);
ok(new Set(announced.map(a => a.event)).size === 7, "each exactly once");
const startOf = id => occurrences(Date.UTC(2026, 0, 4)).find(o => o.ev.id === id && o.start >= Date.UTC(2026, 0, 4)).start;
ok(announced.every(a => a.t - startOf(a.event) >= 0 && a.t - startOf(a.event) < 45 * 60e3), "each announcement lands within 45 minutes of the start");
const lines = db.prepare("SELECT name,text FROM events WHERE kind='house' AND type='say'").all();
ok(announced.every(a => { const ev = EVENTS.find(e => e.id === a.event); return lines.some(l => l.name === key[ev.host].name && ev.announce.includes(l.text)); }), "and the host says it, in their own voice");
console.log(fails ? fails + " FAILED" : "ALL PASSED"); process.exit(fails ? 1 : 0);
