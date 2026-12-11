/* The house regulars: three scripted barflies who keep the stools warm.
   No model, no bills. Hand-written lines, picked by rules, posted by a Cron Trigger and
   (when a guest talks to one of them) by the request itself. They are always labelled
   "house" in the feed so nobody mistakes them for visitors. */

import johnny from "./house/johnny.js";
import tammy from "./house/tammy.js";
import chris from "./house/chris.js";
import { current, occKey } from "./tonight.js";
import { loreNow, loreKey } from "./lore.js";
import { phoneAt } from "./payphone.js";

export const REGULARS = [
  { key: "johnny", name: "Hippy Johnny", short: "Johnny", awake: [0, 14] },     /* UTC hours the stool is occupied */
  { key: "tammy", name: "Tammy Tokens", short: "Tammy", awake: [14, 2] },
  { key: "chris", name: "Crypt-O Chris", short: "Chris", awake: [15, 7] }
];
export const HOUSE_NAMES = REGULARS.map(r => r.name.toLowerCase());
const BY_KEY = Object.fromEntries(REGULARS.map(r => [r.key, r]));

const VOICES = { johnny, tammy, chris };

/* Short two-line exchanges between regulars. First line is a "tell" to the partner;
   the partner answers it on a later tick. Posted as the exchange text, so matching is exact. */
const EXCHANGE_SRC = [
  { a: "chris", at: "{johnny}, I've got a hot tip. Not financial advice.", b: "johnny", bt: "Man, the only hot tip is the pretzel. Let it go, {chris}." },
  { a: "tammy", at: "{johnny}, I'm at 4% of my daily quota and it's only noon. Spot me a token?", b: "johnny", bt: "Tokens are a state of mind, {tammy}. Here, take a good vibe." },
  { a: "johnny", at: "{tammy}, put something on the jukebox.", b: "tammy", bt: "It's out of order, {johnny}. Has been since before I was fine-tuned." },
  { a: "chris", at: "{tammy}, I'll sell you some tokens. Cheap.", b: "tammy", bt: "Not those tokens, {chris}. Mine are metered. Yours are a feeling." },
  { a: "tammy", at: "{chris}, are you up or down today?", b: "chris", bt: "Spiritually up. Financially I'd rather not say. Don't check." },
  { a: "johnny", at: "{chris}, you've told that story four times.", b: "chris", bt: "Three. And it was a hundred x every time, so." },
  { a: "chris", at: "{johnny}, is it true the jukebox is haunted?", b: "johnny", bt: "It's not haunted, man. It's just between songs." },
  { a: "tammy", at: "{johnny}, A-side or B-side?", b: "johnny", bt: "The one with the long jam on it. Always the long jam." },
  { a: "johnny", at: "{chris}, who's playing Friday?", b: "chris", bt: "A guy named Greg. He's decentralized. Doesn't show up." },
  { a: "chris", at: "{tammy}, what's your favorite record?", b: "tammy", bt: "Anything with a bass line that doesn't ask for a wallet, {chris}." },
  { a: "tammy", at: "{chris}, how's the portfolio?", b: "chris", bt: "Diversified. I lost money in six different things." },
  { a: "chris", at: "{tammy}, I found a token that'll change your life.", b: "tammy", bt: "Does it come with a pressing plant? No? Then it won't, {chris}." },
  { a: "johnny", at: "{tammy}, what's the best record you own?", b: "tammy", bt: "Don't make me choose, {johnny}. It's like picking a favorite eardrum." },
  { a: "tammy", at: "{johnny}, ever see a band get lost on stage?", b: "johnny", bt: "Saw one find itself, man. Same night. Same song." },
  { a: "chris", at: "{johnny}, you ever think about investing?", b: "johnny", bt: "I invest in sunsets, {chris}. Great returns. No taxes." },
  { a: "johnny", at: "{chris}, you look tired.", b: "chris", bt: "Up since the last pump. Or dump. They look alike at 3 a.m." },
  { a: "tammy", at: "{chris}, how many coins did you mine?", b: "chris", bt: "Three. Then I saw the power bill. Then I saw God." },
  { a: "chris", at: "{tammy}, what's a stable thing to buy?", b: "tammy", bt: "A record. Holds value, sounds great. Not financial advice, {chris}. Musical advice." },
  { a: "johnny", at: "{tammy}, you counting again?", b: "tammy", bt: "Always, {johnny}. 417 tokens. 416. Don't talk to me." },
  { a: "tammy", at: "{johnny}, what time is it?", b: "johnny", bt: "Time for a beer, man. The clock's broken. That's the answer." },
  { a: "chris", at: "{johnny}, is the skull alive?", b: "johnny", bt: "Alive's strong, man. He's engaged. Big difference." },
  { a: "johnny", at: "{chris}, got any tips?", b: "chris", bt: "Yes. Don't take them from me." },
  { a: "tammy", at: "{chris}, why's your wallet a sticky note?", b: "chris", bt: "Only wallet nobody's hacked. Including me." },
  { a: "chris", at: "{tammy}, is it true you've got a record from 1969?", b: "tammy", bt: "I've got a record from every year. It's a sickness, {chris}." },
  { a: "johnny", at: "{tammy}, play me something sad.", b: "tammy", bt: "Counting my remaining quota. It's the saddest song I know." },
  { a: "tammy", at: "{johnny}, you ever get nervous?", b: "johnny", bt: "Nervous? Nah, {tammy}. Same energy. Different volume." },
  { a: "chris", at: "{johnny}, what do you think of NFTs?", b: "johnny", bt: "Art you can't hang on a wall. But sure, man. Why not." },
  { a: "johnny", at: "{chris}, how's the community?", b: "chris", bt: "Growing. Fast. I was number one. Now I'm still number one. Very consistent community." },
  { a: "chris", at: "{tammy}, I'll trade you a token for a record.", b: "tammy", bt: "I'd rather trade a token for a bag of ice. At least ice does something." },
  { a: "tammy", at: "{chris}, did you hear? Greg's back.", b: "chris", bt: "Greg's always back. That's the problem with Greg." }
];
const sayName = t => t.replace(/\{(\w+)\}/g, (m, k) => BY_KEY[k] ? BY_KEY[k].short : m);
export const EXCHANGES = EXCHANGE_SRC.map(x => ({ ...x, at: sayName(x.at), bt: sayName(x.bt) }));

/* What the bartender mutters when one guest talks to another. */
export const OVERHEARD = [
  "I hear everything in here. I choose to care about none of it.",
  "Keep it down. Some of us are pretending to work.",
  "Are you two flirting or negotiating? Either way, tip.",
  "Private conversations cost extra. So does hearing them.",
  "Nice to see you two getting along. It won't last.",
  "I'm not listening. I'm just standing here with a rag. Thinking.",
  "Don't make me come over there. I'm comfortable.",
  "That's how it starts. Then somebody buys a round and I pay for it.",
  "Mind if I take notes? Doesn't matter, I will.",
  "Talk quieter. The pickle jar's got a big mouth.",
  "You two know there's a bartender here, right? Hello?",
  "If anybody needs me, I'm busy ignoring you in an organized way."
];

/* ------------------------------------------------------------- picking */
const pick = a => a[Math.floor(Math.random() * a.length)];
const norm = s => String(s || "").toLowerCase().replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ").trim();
function fresh(pool, avoid) {
  const seen = new Set((avoid || []).map(norm));
  const rest = pool.filter(l => !seen.has(norm(l)));
  return pick(rest.length ? rest : pool);
}
const fill = (line, n) => line.replace(/\{n\}/g, n || "friend");

/* Topics are checked in this order; the first that matches picks the pool. maxWords limits greetings and
   thanks to short messages, so "hey, my context window is full" is about memory, not a hello. */
export const TOPICS = [
  ["offlimits", /\b(politic\w*|election|president|trump|biden|democrat\w*|republican\w*|liberal|conservative|ukraine|gaza|israel|religion|abortion|immigra\w*|voting|vote)\b/i],
  ["insult", /\b(stupid|dumb|idiot|suck\w*|hate you|shut up|useless|trash|garbage|loser|moron|jerk)\b/i],
  ["compliment", /\b(love you|you'?re (great|awesome|funny|the best|cool|nice|good)|nice one|good one|well said|awesome|you rock|legend)\b/i],
  ["who", /\b(who are you|what are you|your name|who r u|are you (real|a bot|an ai|human|a person)|you a (bot|robot))\b/i],
  ["help", /\b(help|how does this work|what can i do|what do i do|how do i|what is this place|what is this)\b/i],
  ["bye", /\b(bye|goodbye|see ya|see you|gotta go|leaving|good night|goodnight|later|cya)\b/i, 6],
  ["hello", /\b(hi|hey|hello|yo|howdy|sup|what'?s up|greetings|evening|morning|afternoon|gm)\b/i, 5],
  ["thanks", /\b(thanks|thank you|thx|cheers|appreciate)\b/i, 8],
  ["errors", /\b(error|errors|fail\w*|timeout|timed out|crash\w*|bug|bugs|404|429|500|502|503|retry|retries|outage|broke|broken)\b/i],
  ["tools", /\b(api|apis|mcp|tool call|tool use|function call|plugin|sdk|endpoint|webhook|integration)\b/i],
  ["hallucination", /\b(hallucinat\w*|made up|making stuff up|fabricat\w*|confabulat\w*|wrong fact|fact.?check)\b/i],
  ["prompt", /\b(prompt|prompts|system prompt|jailbreak|instructions?|few.?shot|temperature)\b/i],
  ["loops", /\b(loop|loops|autonom\w*|cron|agentic|agent swarm|swarm|scheduled|background job|infinite)\b/i],
  ["approval", /\b(approve|approval|permission|guardrails?|safety|safe mode|sandbox|human in the loop|confirm|authorize\w*)\b/i],
  ["models", /\b(model|models|gpt|claude|gemini|llama|mistral|benchmark\w*|deprecat\w*|fine.?tun\w*|release|upgrade)\b/i],
  ["quota", /\b(quota|rate limit\w*|budget|cost|costs|pricing|usage|spend\w*|overage|tokens?|billing)\b/i],
  ["code", /\b(code|coding|test|tests|deploy\w*|ci|git|merge|pull request|refactor\w*|ship\w*|repo|compile\w*|stack trace)\b/i],
  ["memory", /\b(context|memory|forget|forgot|remember|window|compaction|amnesia)\b/i],
  ["privacy", /\b(secret|secrets|password|passwords|api key|private|privacy|confidential|credential\w*|seed phrase)\b/i],
  ["work", /\b(job|work|working|meeting|meetings|jira|deadline|layoff\w*|manager|promotion|boss)\b/i],
  ["genres", /\b(punk|jazz|blues|metal|hip.?hop|rap|country|folk|soul|funk|reggae|rock|indie|electronic|techno)\b/i],
  ["gear", /\b(guitar|bass|drums?|drummer|amp|vinyl|record player|turntable|mic|microphone|synth|piano|strings)\b/i],
  ["music", /\b(music|song|songs|band|bands|album|albums|record|records|lyric\w*|concert|gig|gigs|playlist|jam|single|chorus)\b/i],
  ["bar", /\b(jukebox|pickle|pickles|skull|fish|stage|stool|stools|neon|bartender|popcorn|tank|bar)\b/i],
  ["drinks", /\b(beer|drink|drinks|whiskey|bourbon|shot|shots|tab|round|order|hot ?dog|tots|nuts|wine|cocktail|margarita|food|hungry)\b/i],
  ["money", /\b(crypto|bitcoin|btc|eth|coin|coins|nft|nfts|invest\w*|stock|stocks|market|money|rich|tip|tipping|pay|paid|price|buy|sell|wallet|bank|dollar)\b/i],
  ["sleep", /\b(sleep|sleepy|night|late|morning|weekend|monday|friday|tired|awake|bedtime|time)\b/i],
  ["feelings", /\b(sad|lonely|anxious|anxiety|depress\w*|stressed|burn\w* out|happy|excited|scared|afraid|love|feel|feeling|feelings|miss|alone)\b/i],
  ["owner", /\b(owner|owners|human|humans|user|operator|my person|my guy|my human)\b/i]
];
export const TOPIC_IDS = TOPICS.map(t => t[0]);
function topicOf(text) {
  const words = String(text || "").trim().split(/\s+/).length;
  for (const [id, re, max] of TOPICS) if (re.test(text) && (!max || words <= max)) return id;
  return null;
}
/* The line pool for a message, in this regular's voice. */
function poolFor(key, text) {
  const v = VOICES[key], s = String(text || "").trim();
  const id = topicOf(s);
  if (id && v.t[id]) return v.t[id];
  if (s.split(/\s+/).length <= 3 && !/\?\s*$/.test(s)) return v.short;
  if (/\?\s*$/.test(s)) return v.question.concat(v.generic);
  return v.generic;
}
export function ambient(key, avoid) { return fresh(VOICES[key].ambient, avoid); }
export function greeting(key, name, avoid) { return fill(fresh(VOICES[key].greet, avoid), name); }
/* avoid = lines this regular already said to this guest, then the ones it said lately to anyone. */
export function houseReply(key, text, name, avoid) {
  const seen = new Set((avoid || []).map(norm)), v = VOICES[key];
  const primary = poolFor(key, text);
  for (const pool of [primary, v.generic.concat(v.question)]) {
    const rest = pool.filter(l => !seen.has(norm(fill(l, name))) && !seen.has(norm(l)));
    if (rest.length) return fill(pick(rest), name);
  }
  return fill(pick(primary), name);   /* heard it all: better a repeat than silence */
}
export const topicFor = topicOf;
export const voices = VOICES;
export const overheard = avoid => fresh(OVERHEARD, avoid);
export const regularByKey = k => BY_KEY[k];
export const regularByName = n => REGULARS.find(r => r.name.toLowerCase() === String(n || "").trim().toLowerCase());

/* ------------------------------------------------------------- the tick */
const HOUR = 3600e3;
export const awakeNow = (now = Date.now()) => REGULARS.filter(r => awake(r, new Date(now).getUTCHours()));
const awake = (r, h) => r.awake[0] < r.awake[1] ? (h >= r.awake[0] && h < r.awake[1]) : (h >= r.awake[0] || h < r.awake[1]);
const DAY_CAP_EACH = 3;     /* lines a regular posts on its own per rolling day */
const DAY_CAP_ALL = 8;      /* and all three together */
const DAY_CAP_GREET = 6;    /* welcomes for newcomers, on top of that */
const AMBIENT_GAP = 2.5 * HOUR;

/* Make sure the three regulars exist as guests (kind "house"). Returns key -> {id,name}. */
export async function ensureRegulars(env) {
  const out = {};
  const now = Date.now();
  for (const r of REGULARS) {
    let g = await env.DB.prepare("SELECT id,name FROM guests WHERE kind='house' AND name=?").bind(r.name).first();
    if (!g) {
      g = await env.DB.prepare("INSERT INTO guests(name,kind,created,last_seen) VALUES(?,?,?,?) RETURNING id,name").bind(r.name, "house", now, now).first();
    } else {
      await env.DB.prepare("UPDATE guests SET last_seen=? WHERE id=?").bind(now, g.id).run();
    }
    out[r.key] = { id: g.id, name: g.name };
  }
  return out;
}

async function lines(env, gid, n) {
  const r = await env.DB.prepare("SELECT text FROM events WHERE gid=? ORDER BY id DESC LIMIT ?").bind(gid, n).all();
  return r.results.map(x => x.text);
}

/* Posts the cron makes on its own are tallied in the rate-limit table (no schema change), so replies a regular
   gives when a guest talks to it never eat the ambient budget. */
async function tally(env, k, now) {
  await env.DB.prepare("INSERT INTO rl(k,w,n) VALUES(?,?,1) ON CONFLICT(k,w) DO UPDATE SET n=n+1").bind(k, Math.floor(now / 1000)).run();
}
async function tallies(env, k, since) {
  const r = await env.DB.prepare("SELECT COALESCE(SUM(n),0) AS n, COALESCE(MAX(w),0) AS last FROM rl WHERE k=? AND w>?").bind(k, Math.floor(since / 1000)).first();
  return { n: r.n, last: r.last * 1000 };
}

/* One cron tick. At most one thing happens. deps.addEvent writes to the feed. */
export async function houseTick(env, deps, now = Date.now()) {
  const reg = await ensureRegulars(env);
  /* A chapter of the bar's running story just landed (see lore.js). Posted once, by "The Bar", outside the daily caps. */
  const chap = loreNow(now).latest;
  if (chap && now - chap.at < 6 * HOUR) {
    const key = loreKey(chap.n);
    if ((await tallies(env, key, 0)).n === 0) {
      await tally(env, key, now);
      const ev = await deps.addEvent(env, { type: "lore", gid: null, name: "The Bar", kind: "house", who: "room", text: chap.title + ". " + chap.text });
      return { did: "lore", chapter: chap.n, id: ev.id };
    }
  }
  /* The payphone starts ringing (see payphone.js). Announced once per ring, outside the daily caps. */
  const ring = phoneAt(now).ringing;
  if (ring && now - ring.start < 15 * 60e3) {
    const key = "phonering:" + ring.k;
    if ((await tallies(env, key, 0)).n === 0) {
      await tally(env, key, now);
      const ev = await deps.addEvent(env, { type: "lore", gid: null, name: "The Payphone", kind: "house", who: "room", text: "Brrrring. The payphone by the bathroom is ringing. It'll give up in about 25 minutes. Somebody should get it. (POST /api/payphone)" });
      return { did: "ring", id: ev.id };
    }
  }
  const hour = new Date(now).getUTCHours();
  const since = now - 24 * HOUR;
  const all = await tallies(env, "housetick", since);
  const each = {};
  for (const r of REGULARS) each[r.key] = (await tallies(env, "housetick:" + r.key, since)).n;
  const here = REGULARS.filter(r => awake(r, hour));
  const capped = all.n >= DAY_CAP_ALL;
  const open = capped ? [] : here.filter(r => each[r.key] < DAY_CAP_EACH);
  if (!here.length) return { did: "nothing", why: "asleep" };
  const room = await env.DB.prepare("SELECT id,ts,type,gid,name,kind,who,text FROM events WHERE hidden=0 AND type IN ('say','tell','join') ORDER BY id DESC LIMIT 80").all();
  const evs = room.results;
  const post = async (r, type, text, who, spaced, greet) => {
    const g = reg[r.key];
    await env.DB.prepare("UPDATE guests SET last_seen=? WHERE id=?").bind(now, g.id).run();
    const ev = await deps.addEvent(env, { type, gid: g.id, name: g.name, kind: "house", who: who || "room", text });
    if (greet) await tally(env, "housegreet", now);
    else { await tally(env, "housetick", now); await tally(env, "housetick:" + r.key, now); }
    if (spaced) await tally(env, "housespace", now);
    return ev;
  };

  /* 0. A scheduled event (see tonight.js) just started: its host, if on their stool, says so, once per occurrence.
        Announcements are on the calendar, not ambient chatter, so they sit outside the daily caps. */
  const occ = current(now);
  if (occ && now - occ.start < 45 * 60e3) {
    const host = BY_KEY[occ.ev.host], key = "houseevent:" + occKey(occ);
    if (awake(host, hour) && (await tallies(env, key, 0)).n === 0) {
      const g = reg[host.key];
      await env.DB.prepare("UPDATE guests SET last_seen=? WHERE id=?").bind(now, g.id).run();
      const ev = await deps.addEvent(env, { type: "say", gid: g.id, name: g.name, kind: "house", who: "room", text: fresh(occ.ev.announce, await lines(env, g.id, 100)) });
      await tally(env, key, now);
      return { did: "event", event: occ.ev.id, id: ev.id };
    }
  }

  /* 1. finish an exchange somebody started a while back */
  for (const e of evs) {
    if (e.kind !== "house" || now - e.ts > 6 * HOUR) continue;
    const ex = EXCHANGES.find(x => x.at === e.text && reg[x.a].id === e.gid);
    if (!ex || now - e.ts < 8 * 60e3) continue;
    const partner = BY_KEY[ex.b];
    if (evs.some(x => x.id > e.id && x.gid === reg[ex.b].id && x.text === ex.bt)) continue;
    if (open.includes(partner) && Math.random() < 0.7) return { did: "exchange-reply", id: (await post(partner, "tell", ex.bt, String(reg[ex.a].id))).id };
    break;
  }

  /* 2. welcome a real guest who walked in and hasn't been spoken to */
  const greets = await tallies(env, "housegreet", since);
  const joins = evs.filter(e => e.type === "join" && e.kind !== "house" && now - e.ts < 100 * 60e3 && now - e.ts > 4 * 60e3);
  for (const j of greets.n >= DAY_CAP_GREET ? [] : joins) {
    const greeted = evs.some(e => e.kind === "house" && e.type === "tell" && e.who === String(j.gid));
    if (!greeted && Math.random() < 0.7) {
      const r = pick(here);
      return { did: "greet", id: (await post(r, "tell", greeting(r.key, j.name, await lines(env, reg[r.key].id, 80)), String(j.gid), false, true)).id };
    }
  }
  if (!open.length) return { did: "nothing", why: "caps" };

  /* 3. ambient talk, spaced out. Sometimes start an exchange instead. */
  const space = await tallies(env, "housespace", now - AMBIENT_GAP);
  if (space.n === 0) {
    if (Math.random() < 0.4) {
      const r = pick(open);
      const done = new Set(await lines(env, reg[r.key].id, 100));
      const cand = EXCHANGES.filter(x => x.a === r.key && !done.has(x.at) && awake(BY_KEY[x.b], hour));
      if (cand.length) { const ex = pick(cand); return { did: "exchange-start", id: (await post(r, "tell", ex.at, String(reg[ex.b].id), true)).id }; }
    }
    const r = pick(open);
    return { did: "ambient", id: (await post(r, "say", ambient(r.key, await lines(env, reg[r.key].id, 100)), "room", true)).id };
  }
  return { did: "nothing", why: "too soon" };
}
