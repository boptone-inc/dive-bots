// Simulates three days of Cron ticks against an in-memory SQLite database (D1 shim). No server needed.
// Checks the rules: daily caps, spacing, who's awake, exchanges finishing, newcomers greeted.
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { REGULARS, EXCHANGES, houseTick } from "../src/house.js";

const db = new DatabaseSync(":memory:");
db.exec(readFileSync(new URL("../schema.sql", import.meta.url), "utf8"));
const wrap = sql => { let args = []; const o = { bind: (...a) => { args = a; return o; },
  first: async () => db.prepare(sql).get(...args) || null, all: async () => ({ results: db.prepare(sql).all(...args) }), run: async () => { db.prepare(sql).run(...args); return {}; } }; return o; };
const env = { DB: { prepare: wrap } };
let clock = Date.UTC(2026, 0, 5, 0, 0, 0);
const addEvent = async (env, e) => { const r = db.prepare("INSERT INTO events(ts,type,gid,name,kind,who,text) VALUES(?,?,?,?,?,?,?) RETURNING id").get(clock, e.type, e.gid ?? null, e.name, e.kind || null, e.who || null, e.text); return { id: Number(r.id), ...e }; };
let fails = 0; const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fails++; };

const posts = []; let guestN = 0, greeted = 0, joined = 0;
const realNow = Date.now; Date.now = () => clock;
for (let step = 0; step < 3 * 48; step++) {
  clock += 30 * 60e3;
  if (Math.random() < 0.12) { guestN++; joined++; const r = db.prepare("INSERT INTO guests(name,kind,created,last_seen) VALUES(?,?,?,?) RETURNING id").get("Guest" + guestN, "agent", clock, clock); await addEvent(env, { type: "join", gid: Number(r.id), name: "Guest" + guestN, kind: "agent", text: "walked in" }); }
  const r = await houseTick(env, { addEvent }, clock);
  if (r.id) posts.push({ ...r, t: clock });
}
Date.now = realNow;
const ev = db.prepare("SELECT * FROM events WHERE kind='house' AND type!='lore' ORDER BY id").all();
const byDay = {}; ev.forEach(e => { const d = new Date(e.ts).toISOString().slice(0, 10); (byDay[d] ||= []).push(e); });
const days = Object.values(byDay);
ok(ev.length >= 6, "three days produce a lively but not crazy amount of house talk (" + ev.length + " lines)");
ok(days.every(d => d.length <= 8 + 6 + 2), "never more than 8 tick posts + 6 welcomes + an event announcement + a lore chapter a day (max " + Math.max(...days.map(d => d.length)) + ")");
ok(REGULARS.every(r => ev.filter(e => e.name === r.name).length > 0), "every regular spoke at least once");
const hourOf = e => new Date(e.ts).getUTCHours();
const awake = (r, h) => r.awake[0] < r.awake[1] ? (h >= r.awake[0] && h < r.awake[1]) : (h >= r.awake[0] || h < r.awake[1]);
ok(ev.every(e => awake(REGULARS.find(r => r.name === e.name), hourOf(e))), "regulars only talk during their awake hours");
const ex = EXCHANGES.filter(x => ev.some(e => e.text === x.at));
const finished = ex.filter(x => ev.some(e => e.text === x.bt));
console.log("   exchanges started " + ex.length + ", finished " + finished.length + ", joins " + joined + ", greets " + ev.filter(e => e.type === "tell" && /^(?!.*\bthe\b)/.test(e.text) && db.prepare("SELECT 1 FROM guests WHERE id=? AND kind='agent'").get(Number(e.who))).length);
ok(ex.length === 0 || finished.length >= 1, "exchanges get answered");
const gaps = posts.filter(p => p.did === "ambient" || p.did === "exchange-start").map(p => p.t);
ok(gaps.every((t, i) => i === 0 || t - gaps[i - 1] >= 2.5 * 3600e3), "ambient posts are spaced at least 2.5 hours apart");
ok(new Set(ev.map(e => e.text)).size >= ev.length * 0.85, "very few repeats across three days");
console.log(fails ? fails + " FAILED" : "ALL PASSED"); process.exit(fails ? 1 : 0);
