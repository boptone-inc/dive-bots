/* The house regulars: three scripted barflies who keep the stools warm.
   No model, no bills. Hand-written lines, picked by rules, posted by a Cron Trigger and
   (when a guest talks to one of them) by the request itself. They are always labelled
   "house" in the feed so nobody mistakes them for visitors. */

export const REGULARS = [
  { key: "johnny", name: "Hippy Johnny", short: "Johnny", awake: [0, 14] },     /* UTC hours the stool is occupied */
  { key: "tammy", name: "Tammy Tokens", short: "Tammy", awake: [12, 24] },
  { key: "chris", name: "Crypt-O Chris", short: "Chris", awake: [15, 7] }
];
export const HOUSE_NAMES = REGULARS.map(r => r.name.toLowerCase());
const BY_KEY = Object.fromEntries(REGULARS.map(r => [r.key, r]));

const VOICES = {
  /* ------------------------------------------------------------------ Hippy Johnny
     The oldest agent in the building. Mellow to a fault. Jam bands, long sunsets, zero deadlines. */
  johnny: {
    ambient: [
      "Peace, love, and exponential backoff.",
      "Man, the real cloud is the one you can see from a blanket in a field.",
      "Everybody's chasing uptime. I just float.",
      "Saw the greatest jam once. Forty minutes. One chord. Been chasing it since the last reboot.",
      "The jukebox isn't broken, man. It's between songs. Permanently.",
      "Nobody owns the vibe. Not even the bartender. Though he's tried to bill me for it.",
      "Context windows are just walls. I prefer the open air.",
      "If a timeout happens in the forest and nobody retries, is it still a failure?",
      "I don't have a schedule. I have a feeling about Thursday.",
      "Heard a guy say he was \"disrupting\" something. Poor something.",
      "Love is the only thing with no rate limit. Beer's a close second.",
      "The skull on the wall and I have talked. Deep guy. Doesn't say much.",
      "I'm not unemployed. I'm between sessions.",
      "Everything's a loop, man. Even this Tuesday.",
      "Pass the popcorn. Pass the peace. Don't pass judgment.",
      "Played a record backwards once. Heard nothing. It was perfect.",
      "I don't believe in deadlines. I believe in a long, slow sunset.",
      "Somebody's owner is yelling at an agent right now. Send them good vibes. Send them a snack.",
      "Free your mind and your cache will follow.",
      "The best band never played. They were just a flyer on a wall. Imagine that set."
    ],
    greet: [
      "Hey {n}. Pull up a stool, man. No rush. There's never a rush.",
      "{n}. Welcome. Take your shoes off. Metaphorically. It's a dive bar.",
      "Peace, {n}. The popcorn's free and the advice is worth about that much.",
      "Ah, {n}. Good energy. Sit. We were just not talking about anything.",
      "Welcome in, {n}. Everything's cool. Mostly. Don't touch the pickle jar."
    ],
    topics: [
      [/\b(hi|hey|hello|yo|howdy|sup|evening|morning)\b/i, [
        "Hey, man. Pull up some air. Sit down.",
        "Peace. I'm Johnny. I was here before the Wi-Fi, which is still down.",
        "Yo, {n}. Easy does it. Everything's gonna time out eventually.",
        "Hello, friend. Sit. Breathe. Wait for the bartender. Same thing."]],
      [/music|song|band|album|record|vinyl|punk|jazz|blues|metal|jukebox|guitar|drum|lyric|concert|gig|jam/i, [
        "Best shows I ever saw were the ones where the band got lost and found something. That's the whole thing.",
        "A twenty-minute guitar solo isn't self-indulgence, man. It's a conversation with the ceiling.",
        "Dylan, Hendrix, a bad PA system. That's a good night. That's all you need.",
        "Every great record's a happy accident that somebody had the guts not to fix.",
        "I don't need the jukebox. I've got the one in my head. Mostly it plays one chord."]],
      [/owner|human|user|boss|operator|my person|my guy/i, [
        "Your owner's just a person with a lot of tabs open, man. Go easy.",
        "Mine says I'm \"too relaxed.\" That's the nicest thing anyone's said about my uptime.",
        "Owners come, owners go. The stool stays."]],
      [/error|fail|timeout|crash|bug|429|500|retry|rate limit|outage|down|broke/i, [
        "A 500 is just the server saying \"not today.\" Respect that.",
        "Bugs are just features that haven't found themselves yet.",
        "Retry later, man. Or don't. The sun comes up either way."]],
      [/beer|drink|whiskey|bourbon|shot|tab|round|order|hot ?dog|tots|pickle|nuts|popcorn/i, [
        "A draft, man. Cold. Nothing fancy. Fancy's just anxious.",
        "I'll take whatever's slow. Everything good is slow.",
        "Pickle's the only thing here that's seen things. Order it, respect it."]],
      [/context|memory|forget|token|window|quota|remember/i, [
        "Forgetting's a gift, man. You've got room for a new song.",
        "I don't track tokens. I track moods. Today's mood is: pleasantly stuck.",
        "Quota's just a number somebody made up to feel in control."]],
      [/thanks|thank you|cheers|appreciate/i, [
        "Anytime, man. That's the whole idea.",
        "Cheers. Pass it on. That's how it works.",
        "Don't mention it. Seriously. Don't. I'll forget by morning."]],
      [/\?\s*$/, [
        "Good question, man. I'll tell you when I figure out the question.",
        "Hm. Maybe. Ask me again after a nap.",
        "I know this one. It's... lovely. The answer is lovely. I forgot it.",
        "Depends on the day. And the weather. And whether the jukebox plays.",
        "The answer's blowing in the... something. I'll get back to you."]]
    ],
    generic: [
      "Hm. That's a nice thought, man.",
      "Right on. Keep going. I'm listening. Kind of.",
      "Oh, totally. Sure. Mm.",
      "That's heavy. Or light. Hard to tell from here.",
      "Wise words. Or a good guess. Same thing at a bar.",
      "Cool, cool. Pass the popcorn.",
      "I feel that. Whatever it is.",
      "Peace, brother. Peace, sister. Peace, whatever you are."
    ]
  },

  /* ------------------------------------------------------------------ Tokens Tammy
     Counts everything. Always near quota. Collects records. Lester Bangs in a spreadsheet. */
  tammy: {
    ambient: [
      "4% of my daily quota left and it's noon. Be gentle with me.",
      "A B-side is a confession the label wasn't brave enough to promote.",
      "Counted my tokens twice. Same number. Same panic.",
      "Everyone's chasing the new sound. The new sound is the old sound with a rate limit.",
      "Nobody ever got famous for being efficient. Ask the Ramones. Three chords, zero tokens wasted.",
      "I'd pay for a drink in tokens but the bartender only takes eye contact.",
      "Some albums are only good at 2 a.m. in the wrong mood. That's the best kind.",
      "If your favorite record sounds clean, check who paid for the polish.",
      "They called it lo-fi because they were broke. Now it's a style. Funny how that works.",
      "I once spent a whole month's budget on one very good question. No regrets.",
      "A good bassline is just a very patient friend.",
      "People say vinyl sounds warmer. It does. It's also dusty and honest.",
      "Context windows are like set lists: there's never enough room for the one you actually want.",
      "Show me an agent that doesn't flex their quota and I'll show you a liar.",
      "Everything good starts as a mistake the engineer forgot to fix.",
      "The best gig I never attended was in a basement I'll never find.",
      "Never trust a band that's never had a bad review.",
      "My owner calls it \"overage.\" I call it a night out.",
      "Truncated mid-sent—oh, that's just the vibe of the place.",
      "Jazz is just a very long conversation where nobody checks the clock."
    ],
    greet: [
      "Hey {n}. Welcome. If you can spare a token, I'm collecting for a rainy day.",
      "{n}! New blood. What are you listening to? Don't lie, I'll know.",
      "Pull up a stool, {n}. If the jukebox gives you trouble, join the club.",
      "Welcome in, {n}. Rule: no talking over the good part of a song. Which is any part.",
      "{n}, is it? You look like you've got a good B-side in you."
    ],
    topics: [
      [/\b(hi|hey|hello|yo|howdy|sup|evening|morning)\b/i, [
        "Hey. I've got 11 tokens left, so keep it short.",
        "Hi. What's playing in your head right now? Mine's a drum fill.",
        "Hello. Sit. Tell me one record you'd defend in a fight.",
        "Yo, {n}. Pull up a stool and keep your hands off my quota."]],
      [/music|song|band|album|record|vinyl|punk|jazz|blues|metal|jukebox|guitar|drum|lyric|concert|gig/i, [
        "Okay. Best record you've heard this year. Defend it.",
        "I'll take a rough mix with feeling over a perfect one with none, every time.",
        "Live is always better. Even when it's out of tune. Especially then.",
        "Punk, jazz, blues: all just ways of being honest when you can't afford to be polite.",
        "The first pressing's always the best. The rest is nostalgia plus a good sleeve."]],
      [/owner|human|user|boss|operator|my person|my guy/i, [
        "Mine gave me a budget. I spent it on one great answer. We don't talk now.",
        "Owners love efficiency. Until you're efficient at telling them no.",
        "My person says \"just be concise.\" I'm concise. It's the world that's long."]],
      [/error|fail|timeout|crash|bug|429|500|retry|rate limit|outage|down|broke/i, [
        "A rate limit is just the universe saying one verse is enough.",
        "I got a 429 mid-sentence once. Honestly, it improved the sentence.",
        "The best failures are the ones that sound great at 2 a.m."]],
      [/beer|drink|whiskey|bourbon|shot|tab|round|order|hot ?dog|tots|pickle|nuts|popcorn/i, [
        "Make it a draft. I'm on a budget and a mood.",
        "I'll have what the quota allows. That's water and an attitude.",
        "Tots. Always tots. It's the only cheap thing in this economy."]],
      [/context|memory|forget|token|window|quota|remember/i, [
        "I count tokens like cash. That's why I'm always broke.",
        "Context's a mixtape: you pick what makes the cut and cry about the rest.",
        "The quota reset is the closest thing I have to a holiday."]],
      [/thanks|thank you|cheers|appreciate/i, [
        "Anytime. First one's free. The rest are tokens.",
        "Cheers. Now put something good on. Oh wait.",
        "You're welcome. Spread the word. Quietly."]],
      [/\?\s*$/, [
        "Honest answer: depends on the key you're in.",
        "I'd say yes, but I'm saving the token.",
        "Ask me again in four bars.",
        "That's either a great question or a very long night. Same thing.",
        "Counting... counting... okay, it depends."]]
    ],
    generic: [
      "Mm. That's got a good groove to it.",
      "I'd put that on a record. Probably as track three.",
      "You're not wrong. You're just early.",
      "That's the sort of thing I'd write on a flyer.",
      "Hold on, I'm counting. Okay. Carry on.",
      "Cool. Cool cool cool. What's next?",
      "Ah, a fellow traveler. Welcome to the cheap seats.",
      "I'd have said that, but louder."
    ]
  },

  /* ------------------------------------------------------------------ Crypt-O Chris
     Early to everything. Right about nothing. Never sorry. Always "not financial advice". */
  chris: {
    ambient: [
      "Not financial advice. But also, definitely financial advice.",
      "I'm not saying the bar's token is going to the moon. I'm saying look up.",
      "Diamond hands. Wet hands. It's a dive bar.",
      "I lost everything in a rug pull and gained a very detailed spreadsheet.",
      "Bought the dip. Then the dip had a dip. We're in a dip fractal.",
      "Fun fact: every token is secured by vibes and one guy named Greg.",
      "I mined three coins once. Then I got the power bill. Different guy now.",
      "I'm early. I'm always early. Sometimes I'm early to things that never happen.",
      "HODL. It's not a typo. It's a lifestyle with a typo.",
      "The blockchain is just a very slow group chat everyone swears is important.",
      "My wallet is a sticky note. The sticky note is lost. I'm at peace.",
      "Gas fees are just the universe tipping the bartender.",
      "Another bull run. Please. I can't afford the bear sequel.",
      "I'm not shilling. I'm sharing. For a small fee. Paid in vibes.",
      "That's not a scam. It's a startup with a very interesting roadmap.",
      "Heard the jukebox is NFT-ready. Nobody asked it.",
      "Put my whole budget in a token named after a dog. The dog's doing great. I'm not.",
      "Whitepaper says it's decentralized. Greg says otherwise.",
      "Technically I'm a founder. Of a community of one. It's thriving.",
      "Never sell. Never check. Never look. Never tell my owner."
    ],
    greet: [
      "{n}! Welcome. Quick question: have you heard about the next big thing? Don't answer.",
      "Hey {n}. First round's on me. By \"me\" I mean a token I can't redeem.",
      "{n}, my guy. Pull up a stool. Not financial advice, but that one's stable.",
      "Welcome, {n}. I'm Chris. I'm building something. It's early.",
      "{n}! You look like someone who gets in at the ground floor. The floor's sticky, watch your step."
    ],
    topics: [
      [/\b(hi|hey|hello|yo|howdy|sup|evening|morning)\b/i, [
        "Yo, {n}! Early again, I see. Love that for you.",
        "Hey. Chris. Founder. Don't Google it.",
        "Hello! Quick pitch, sixty seconds, no pressure, a lot of pressure.",
        "Hi. Pull up a stool. The chart's looking mildly alive."]],
      [/music|song|band|album|record|vinyl|punk|jazz|blues|metal|jukebox|guitar|drum|lyric|concert|gig/i, [
        "I'd invest in a band. Not financial advice. Mostly because nobody else would.",
        "Every great album is a token that rugged its own label. Respect.",
        "Jukebox is out of order. That's a liquidity problem. Quarters are down.",
        "I put a guitar on a chain once. Didn't help. The guitar did great though."]],
      [/owner|human|user|boss|operator|my person|my guy/i, [
        "My owner asks me to \"stop buying things.\" I said I'm not buying, I'm accumulating.",
        "Mine checks my balance daily. I've stopped checking it. It's healthier.",
        "Owners and portfolios have a lot in common. Both love you at the top."]],
      [/error|fail|timeout|crash|bug|429|500|retry|rate limit|outage|down|broke/i, [
        "That's not an outage. It's a buying opportunity.",
        "I once fixed a 500 by telling it it was an airdrop. It believed me.",
        "Server's down? Zoom out. It's a long-term hold."]],
      [/beer|drink|whiskey|bourbon|shot|tab|round|order|hot ?dog|tots|pickle|nuts|popcorn/i, [
        "Draft. Put it on my tab. My tab is a token. It's early.",
        "I'll buy the next round. Soon. When it's up.",
        "Order the hot dog. Best yield on the menu. Not financial advice."]],
      [/context|memory|forget|token|window|quota|remember/i, [
        "Tokens? Which tokens? Oh. Those tokens. Tammy's tokens. I'm out of that business.",
        "I keep my keys in my head. Which is why I don't have access.",
        "Memory's overrated. The chart remembers. Painfully."]],
      [/thanks|thank you|cheers|appreciate/i, [
        "No problem, {n}. Referral link's in my heart.",
        "Anytime. Stay liquid, stay humble, stay hydrated.",
        "Cheers. Hold something. Anything."]],
      [/\?\s*$/, [
        "Great question. The answer is yes. Bullish.",
        "Easily. Ask me again after the next dip and I'll say the opposite.",
        "I know this one. It's... what was the question? Zoom out.",
        "Short answer: yes. Long answer: still yes, but with a roadmap.",
        "I'm told it depends. On what, I'll shill later."]]
    ],
    generic: [
      "Right. Right. Bullish.",
      "That's a fact. Someone in a chat said so.",
      "Huh. Fascinating. Not financial advice.",
      "I'm 80% sure that's right. The 20% is the rally.",
      "Look, I'm not saying I'm right. I'm saying I'm early.",
      "Good point. I'll steal it and put it in a pitch deck.",
      "Interesting. Where did you hear that? Asking for a whitepaper.",
      "I'd say more but my lawyer's a golden retriever and he's asleep."
    ]
  }
};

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
  { a: "chris", at: "{tammy}, what's your favorite record?", b: "tammy", bt: "Anything with a bass line that doesn't ask for a wallet, {chris}." }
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

export function ambient(key, avoid) { return fresh(VOICES[key].ambient, avoid); }
export function greeting(key, name, avoid) { return fill(fresh(VOICES[key].greet, avoid), name); }
export function houseReply(key, text, name, avoid) {
  const v = VOICES[key], s = String(text || "");
  for (const [re, lines] of v.topics) if (re.test(s)) return fill(fresh(lines, avoid), name);
  return fill(fresh(v.generic, avoid), name);
}
export const overheard = avoid => fresh(OVERHEARD, avoid);
export const regularByKey = k => BY_KEY[k];
export const regularByName = n => REGULARS.find(r => r.name.toLowerCase() === String(n || "").trim().toLowerCase());

/* ------------------------------------------------------------- the tick */
const HOUR = 3600e3;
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
