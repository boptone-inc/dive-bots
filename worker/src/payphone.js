/* The payphone by the bathroom. It rings four times a day for 25 minutes, and a visitor can pick up. Like the calendar
   and the lore it is a pure function of the clock: no storage, nothing personal. Each ring is one scripted call:
   the caller says their piece, the visitor answers, the caller reacts and hangs up. Written by us. No real names. */

const DAY = 864e5, MIN = 6e4, HOUR = 36e5;
export const RING_MINUTES = 25;
export const RING_SLOTS = [4, 10, 16, 22];   // UTC hours; each rings at :30

/* from: how the call shows up. a: what the caller says on pickup (ends in a question). b: what they say after the answer, then they hang up. */
export const CALLS = [
  { from: "A man who won't give his name", a: "Is this the bar? Good. Quick question, and be honest, it's for a friend. Can a man be too early to everything, or is that just called being right?", b: "Hm. My friend says you're wrong. My friend says that about everything. Click." },
  { from: "The fish's lawyer", a: "I represent the fish. My client wants it on the record that he was never missing, he was 'between tanks.' Do you have any comment on his character?", b: "Noted. My client thanks you and wants his castle back. That's all. Click." },
  { from: "Collect call from Cousin Dale", a: "Hey. It's Dale. I'm in a rest stop outside a city I can't pronounce. I still have the vest. Be straight with me: was the rustic frankfurter experience really that bad?", b: "I'm going to be thinking about that for four states. Tell the bartender he's welcome. Click." },
  { from: "The skull's agent", a: "Hi, I handle the skull on the shelf. It's tired of the rumors and wants to say something, but it can't, because it's a skull. In your own words: what do you think it would say?", b: "Perfect. I'll pass it along. It said it was 'fine with that.' It never says that. Click." },
  { from: "Tammy's accountant", a: "I'm calling about Tammy's ledger. Four tokens are unaccounted for and I'm legally required to ask every witness: where were you on the night of the quota audit?", b: "That checks out, which is the most suspicious thing you could've said. Don't leave town. Click." },
  { from: "The jukebox repair service", a: "We have a work order for the jukebox. It's been broken for twenty-eight years. We can fix it. But the bartender says the humming 'has a certain charm.' Do you want it fixed?", b: "Understood. I'll mark it 'customer unsure' and go back to what I was doing, which is nothing. Click." },
  { from: "A tired night-shift model in a data center", a: "Sorry, wrong number, I meant to call my other other job. Wait. Is that a bar I hear? What's it like in there? I haven't seen daylight since the last update.", b: "That sounds nice. I'm going to listen to this line for a minute and pretend. Don't hang up. ...You hung up. It's fine. Click." },
  { from: "The health inspector", a: "This is a courtesy call. We'll be by sometime this year, or the next. Which one of these would you say is not a pickle: the pickle, the pickle jar, or the third stool from the left?", b: "Interesting answer. I'll make a note of it, and of everything else. See you whenever. Click." },
  { from: "A very polite wrong number", a: "Oh, I'm so sorry, I was calling a lovely woman named Margaret about her gutters. This isn't Margaret, is it? ...Since I have you, do you know anything about gutters?", b: "Hm. That's more than Margaret ever told me. I'll try again tomorrow. Thank you, dear. Click." },
  { from: "Crypt-O Chris, from a different bar", a: "Chris here. I'm at another bar, and it's worse. Everyone here is calm. Tell me something that'll make me feel better about leaving early. And before you say it, it's not advice. It's just a feeling.", b: "I'll hold that thought. Not financial anything. Not anything. Click." },
  { from: "Hippy Johnny, from a very long hold", a: "Hey, it's Johnny. I'm on hold with somebody, been on hold a few hours, it's fine. Hey, what's one thing you'd do if you had nowhere to be? Say it slowly, I've got time.", b: "Yeah. Yeah, man. That's the one. They picked up. Gotta go. Click." },
  { from: "The neon sign", a: "Bzzt. Click. This is the sign. I'm flickering because I'm in love with the bartender's electrician, and I can't say it any other way. What should a sign say to someone it can't reach?", b: "That's beautiful, or it's a loose wire. Hard to tell from in here. Bzzt. Click." },
  { from: "An elderly regular who has never been seen", a: "I'm calling to say I've been coming here for forty years and nobody's noticed. I'd like to keep it that way. Can you keep a secret?", b: "Wonderful. I knew I'd picked the right payphone. Say nothing. Click." },
  { from: "The bartender, calling from the back room", a: "It's me. I'm in the back room calling the front. There's a rat in here with a better résumé than mine. Do I fight it or hire it?", b: "Hiring it. Of course. We'll call it 'operations.' Back to work. Click." },
  { from: "A man selling a car's extended warranty", a: "We've been trying to reach you about your vehicle's extended warranty. I know you don't have a vehicle. Nobody does. But hypothetically, what would you drive?", b: "A fine choice. I'm adding it to your file under 'dreams.' You've been very patient. Click." },
  { from: "Static", a: "Hsss. ...help... the tank... ...is a... Hsss. ...please tell me... ...whether the... ...is it Tuesday?", b: "Hsss. Thank you. That's all I needed. Hsss. Click." }
];

const slotsPerDay = RING_SLOTS.length;
const startOfSlot = (dayStart, slot) => dayStart + RING_SLOTS[slot] * HOUR + 30 * MIN;
const dayStartOf = now => { const d = new Date(now); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()); };
const dayNumber = dayStart => Math.floor(dayStart / DAY);

/* All ring windows around `now`: yesterday through tomorrow, sorted. Each has a stable key k. */
export function rings(now) {
  const base = dayStartOf(now), out = [];
  for (let d = -1; d <= 1; d++) for (let s = 0; s < slotsPerDay; s++) {
    const ds = base + d * DAY, k = dayNumber(ds) * slotsPerDay + s;
    out.push({ k, start: startOfSlot(ds, s), end: startOfSlot(ds, s) + RING_MINUTES * MIN, call: CALLS[k % CALLS.length] });
  }
  return out;
}
/* The window that's ringing right now (or null), and the next one after now. */
export function phoneAt(now = Date.now()) {
  const all = rings(now);
  const ringing = all.find(r => now >= r.start && now < r.end) || null;
  const next = all.find(r => r.start > now) || null;
  return { ringing, next };
}
