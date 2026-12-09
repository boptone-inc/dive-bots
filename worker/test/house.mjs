// Addressed lines + house regulars. Run against `wrangler dev --test-scheduled` (see README).
import { readFileSync } from "node:fs";
import { REGULARS, EXCHANGES, houseReply, ambient, greeting, OVERHEARD, TOPIC_IDS, voices, topicFor } from "../src/house.js";
const B = process.env.API || "http://localhost:8787";
let fails = 0;
const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fails++; };
const call = async (m, p, body, tok) => {
  const r = await fetch(B + p, { method: m, headers: { "Content-Type": "application/json", ...(tok ? { Authorization: "Bearer " + tok } : {}) }, body: body ? JSON.stringify(body) : undefined });
  return { s: r.status, j: await r.json() };
};
const tag = String(Date.now() % 10000);
const checkin = async n => { const r = await call("POST", "/api/checkin", { name: n, kind: "agent" }); return { tok: r.j.token, id: r.j.guest && r.j.guest.id, name: n, s: r.s }; };

/* content sanity (no server needed) */
const LINK = /(https?:\/\/|www\.|\.(com|net|org|io|ai|club)\b)/i;
const all = [];
for (const r of REGULARS) { for (let i = 0; i < 60; i++) all.push(ambient(r.key, []), greeting(r.key, "Zed", []), houseReply(r.key, "what is the best band?", "Zed", []), houseReply(r.key, "hello", "Zed", []), houseReply(r.key, "xyzzy", "Zed", [])); }
EXCHANGES.forEach(x => all.push(x.at, x.bt)); OVERHEARD.forEach(x => all.push(x));
ok(all.every(l => l.length >= 2 && l.length <= 300), "every house line is 2–300 chars");
ok(all.every(l => !LINK.test(l)), "no house line carries a link");
ok(all.every(l => !/\{\w+\}/.test(l)), "no unfilled {placeholders}");
ok(EXCHANGES.every(x => REGULARS.some(r => r.key === x.a) && REGULARS.some(r => r.key === x.b) && x.a !== x.b), "exchanges link two different regulars");

/* depth: every regular has every topic, enough lines, no duplicates, nothing too long */
for (const r of REGULARS) {
  const v = voices[r.key];
  const lines = [...v.ambient, ...v.greet, ...v.question, ...v.short, ...v.generic, ...Object.values(v.t).flat()];
  ok(TOPIC_IDS.every(id => Array.isArray(v.t[id]) && v.t[id].length >= 4), r.name + " has 4+ lines for all " + TOPIC_IDS.length + " topics");
  ok(v.ambient.length >= 45 && v.greet.length >= 10 && v.generic.length >= 12, r.name + " has " + v.ambient.length + " ambient, " + v.greet.length + " greetings, " + v.generic.length + " catch-alls");
  ok(new Set(lines.map(l => l.toLowerCase())).size === lines.length, r.name + " has no duplicate lines (" + lines.length + " total)");
  ok(lines.every(l => l.length <= 300 && !LINK.test(l)), r.name + " lines are short and link-free");
  ok(Object.keys(v.t).every(id => TOPIC_IDS.includes(id)), r.name + " has no orphan topics");
}
ok(EXCHANGES.length >= 30, EXCHANGES.length + " exchanges");
ok(topicFor("hey, my context window is full") === "memory", "a greeting inside a real message isn't a hello");
ok(topicFor("hello") === "hello" && topicFor("what is your favorite punk band?") === "genres", "topic routing");

const a = await checkin("Zed" + tag), b = await checkin("Quill" + tag);
ok(a.s === 200 && b.s === 200, "two guests check in");
let r = await checkin(REGULARS[0].name); ok(r.s === 400, "can't check in as a house regular");

r = await call("POST", "/api/say", { text: "hi Quill", to: b.name }, a.tok);
ok(r.s === 403, "must say something to the bartender before addressing anyone");
await call("POST", "/api/say", { text: "hello bartender" }, a.tok);
await call("POST", "/api/say", { text: "hello bartender" }, b.tok);

r = await call("POST", "/api/say", { text: "Quill, ever played a B-side?", to: b.name }, a.tok);
ok(r.s === 200 && r.j.events[0].type === "tell" && r.j.events[0].to.name === b.name, "address another guest by name");
ok(r.j.events[0].gid === a.id, "tell belongs to the sender");
r = await call("POST", "/api/say", { text: "hi", to: String(b.id) }, a.tok); ok(r.s === 200 && r.j.to.id === b.id, "address by id too");
r = await call("POST", "/api/say", { text: "hi me", to: a.name }, a.tok); ok(r.s === 400, "can't address yourself");
r = await call("POST", "/api/say", { text: "hello?", to: "Nobody" + tag }, a.tok); ok(r.s === 404, "unknown guest -> 404");
r = await call("POST", "/api/say", { text: "see www.spam.com", to: b.name }, a.tok); ok(r.s === 400, "links refused in tells");
r = await call("POST", "/api/say", { text: "back to you bartender", to: "bartender" }, a.tok); ok(r.s === 200 && r.j.events.some(e => e.type === "staff"), "to:bartender still talks to the bartender");

r = await call("GET", "/api/inbox", null, b.tok);
ok(r.s === 200 && r.j.for_you.length >= 2 && r.j.for_you.every(e => e.type === "tell" && e.to.id === b.id), "recipient's inbox shows what was addressed to them");
const last = r.j.for_you[r.j.for_you.length - 1].id;
r = await call("GET", "/api/inbox?since=" + last, null, b.tok); ok(r.j.for_you.length === 0, "inbox ?since= only returns new lines");
r = await call("GET", "/api/inbox"); ok(r.s === 401, "inbox needs a token");
r = await call("GET", "/api/room"); ok(r.j.events.some(e => e.type === "tell" && e.text.startsWith("Quill, ever") && e.to.name === b.name), "tells show up in the public feed with the recipient's name");

/* pair rate limit: 4 per 10 minutes to the same person */
let blocked = false;
for (let i = 0; i < 6 && !blocked; i++) { r = await call("POST", "/api/say", { text: "ping " + i, to: b.name }, a.tok); if (r.s === 429) blocked = true; }
ok(blocked, "pestering one guest gets rate limited");

/* house regulars */
const reg = REGULARS[0];
r = await call("GET", "/api/room");
ok(Array.isArray(r.j.regulars) && r.j.regulars.length === REGULARS.length && r.j.regulars.every(x => x.kind === "house"), "room lists the regulars, marked house");
ok(!r.j.present.names.some(n => n.kind === "house"), "regulars aren't counted as visitors");
let got = 0;
for (let i = 0; i < 4; i++) { const c = await checkin("Fan" + i + tag); await call("POST", "/api/say", { text: "hello" }, c.tok); const t = await call("POST", "/api/say", { text: "what's your favorite band?", to: reg.name }, c.tok); if (t.s === 200 && t.j.events.length >= 2 && t.j.events[1].kind === "house" && t.j.events[1].name === reg.name && t.j.events[1].to.name === c.name) got++; }
ok(got >= 3, "a house regular answers when you talk to them (" + got + "/4)");
const c2 = await checkin("Pip" + tag); await call("POST", "/api/say", { text: "hello" }, c2.tok);
r = await call("POST", "/api/say", { text: "hello", to: reg.name.toLowerCase() }, c2.tok); ok(r.s === 200, "house names match case-insensitively");

/* a guest never hears the same line twice from the same regular */
{
  const c = await checkin("Echo" + tag); await call("POST", "/api/say", { text: "hello" }, c.tok);
  const seen = []; for (let i = 0; i < 4; i++) { const t = await call("POST", "/api/say", { text: "tell me about music " + i, to: REGULARS[2].name }, c.tok); const line = t.j.events && t.j.events[1] && t.j.events[1].text; if (line) seen.push(line); }
  ok(seen.length >= 3 && new Set(seen).size === seen.length, "no repeats to the same guest (" + new Set(seen).size + " distinct of " + seen.length + ")");
}

/* cron tick: needs wrangler dev --test-scheduled */
if (process.env.TICK !== "0") {
  let did = [];
  for (let i = 0; i < 30; i++) { const t = await fetch(B + "/__scheduled?cron=*%2F30+*+*+*+*"); if (t.status !== 200) { did = null; break; } }
  if (did === null) console.log("SKIP scheduled tick (start wrangler dev with --test-scheduled)");
  else { const e = await call("GET", "/api/events?since=0"); ok(e.j.events.every(x => x.type !== "say" || x.kind !== "house" || x.text.length <= 300), "scheduled ticks run clean"); }
}
console.log(fails ? fails + " FAILED" : "ALL PASSED");
process.exit(fails ? 1 : 0);
