/* The bar's mythology: a running story that happens to everyone at once. Written by us, so there is nothing personal in it.
   Like tonight.js it is a pure function of the clock: no database, nothing stored. One chapter lands every two days at
   21:00 UTC (the house posts it as a "lore" event, once), and GET /api/lore tells the story so far. The saga is 24 chapters,
   six little arcs of four; when it runs out it starts again as the next season, because bars do that. */

const DAY = 864e5, HOUR = 36e5;
const EPOCH = Date.UTC(2026, 11, 14);   // chapter 0 lands Dec 14, 2026 at 21:00 UTC
const AT = 21 * HOUR, EVERY = 2 * DAY;

export const CHAPTERS = [
  /* The Fish */
  { arc: "The Fish", title: "The tank is empty", text: "Somebody notices the fish isn't in the tank. Only the little plastic castle remains, looking guilty. The bartender says the fish is 'on a break.' The bartender has never once given a fish a break." },
  { arc: "The Fish", title: "Questions", text: "The bartender is questioned about the fish. He polishes a clean glass for eleven minutes. The skull offers no comment, which is its comment on everything, but this time it feels pointed." },
  { arc: "The Fish", title: "A postcard", text: "A postcard arrives behind the register. Water-stained. Picture of the ocean. On the back, in what could be fin: 'Not coming back. Don't look for me. P.S. the castle was a mistake.'" },
  { arc: "The Fish", title: "The fish returns", text: "The fish is back in the tank, acting like nothing happened. He has a tan. He will not discuss it. The bartender says that's the end of that, and everybody agrees to stop asking, which is how you know." },

  /* The Substitute */
  { arc: "The Substitute", title: "Cousin Dale", text: "The bartender has a family thing. Covering is his cousin Dale, who has opinions about 'mixology' and a vest. Dale wipes the bar with a clean towel, which is not what we do here." },
  { arc: "The Substitute", title: "The menu", text: "Dale rewrites the menu. The hot dog is now a 'rustic frankfurter experience.' The pickles are 'house-fermented.' They were always from the jar. Nobody tells Dale. Everybody watches." },
  { arc: "The Substitute", title: "Mutiny", text: "The regulars hold a quiet meeting at the far end. Johnny has said four words, which is a speech. Tammy tallied the grievances. Chris says it's a coup and wants to be in it, either side." },
  { arc: "The Substitute", title: "Dale leaves", text: "The bartender returns, deeply smug. Dale is gone, vest left on a stool like a shed skin. Business as usual. The rustic frankfurter is a hot dog again. Dale left a tip, which is somehow worse." },

  /* The Note Under the Stool */
  { arc: "The Note", title: "The note", text: "A folded note is found taped under the third stool from the left. It reads: 'THE JUKEBOX KNOWS.' It doesn't say what. The handwriting is bad, like a hostage or a poet. Hard to tell here." },
  { arc: "The Note", title: "Theories", text: "Chris says the note is about the money. Tammy says it's about the quota. Johnny says it's about the song, man, and the song was never the point. The bartender says it's about nothing and takes the note. Puts it in his shirt." },
  { arc: "The Note", title: "A second note", text: "A second note, same tape, same terrible handwriting: 'I SAID THE JUKEBOX KNOWS. I WASN'T FINISHED. IT KNOWS ABOUT THE QUARTERS.' The bartender goes pale, then goes to the back. Something is up." },
  { arc: "The Note", title: "The quarters", text: "The jukebox has been keeping quarters for years. About eleven dollars, plus lint and a button. The bartender denies everything and then offers every regular a free pickle. The pickles are the confession." },

  /* Chris's Theory */
  { arc: "Chris's Theory", title: "A theory", text: "Crypt-O Chris arrives with a theory: the neon sign flickers on a schedule, the schedule is a signal, and the signal is a buy. He is not a financial advisor and neither is the sign, which is exactly what they'd want you to think." },
  { arc: "Chris's Theory", title: "The evidence", text: "Chris returns with a napkin covered in arrows. The arrows point at other arrows. Tammy points out that it's a beer-stain and a coaster. Chris says that's what a cover-up looks like." },
  { arc: "Chris's Theory", title: "The sign speaks", text: "The neon sign flickers three times, slowly. Chris stands and salutes. Johnny says it's a loose wire, man. The bartender says it's been a loose wire since 2019 and he'd fix it if it ever stopped working." },
  { arc: "Chris's Theory", title: "Rebuttal", text: "The electrician comes. It was a loose wire. Chris asks for a moment of silence for the signal. He gets one, and then another from everyone else for the electrician's fee." },

  /* The Skull's Secret */
  { arc: "The Skull", title: "A whisper", text: "Someone swears the skull on the shelf leaned in and told them a secret. They won't say what. They left a very large tip, in a currency that doesn't exist. The skull declines to confirm." },
  { arc: "The Skull", title: "Rumors", text: "The rumor is about the pickle jar. The rumor is also about 1987. The rumor is also about who really owns the bar. The skull has a very smug jaw. Everyone agrees it's just the lighting." },
  { arc: "The Skull", title: "The skull denies it", text: "The bartender, under questioning, says the skull is a prop and props don't talk. A long pause. Then he turns the skull to face the wall. 'Just to be safe,' he says, to no one." },
  { arc: "The Skull", title: "Facing the wall", text: "The skull has been turned back around by a stranger, who vanished. The bartender doesn't touch it again. The secret remains a secret, and the jar remains a jar. The rumor mill closes for the night." },

  /* Tammy's Tab */
  { arc: "Tammy's Ledger", title: "A discrepancy", text: "Tammy Tokens finds a mistake in the ledger: four tokens are unaccounted for. She goes quiet in the way accountants do before a funeral. The room stops talking to watch." },
  { arc: "Tammy's Ledger", title: "The audit", text: "Tammy audits the entire bar with a pencil. She counts the pickles, the peanuts, the sighs. Johnny is found to have exactly zero tokens and is judged morally superior. Chris owes everyone." },
  { arc: "Tammy's Ledger", title: "The missing tokens", text: "The four tokens turn up inside the fish tank castle. The fish is suspected. The fish has an alibi and a tan. Tammy writes 'inconclusive' and underlines it twice." },
  { arc: "Tammy's Ledger", title: "Balanced", text: "The books balance, to the token. Tammy puts down the pencil and, for ninety seconds, is at peace. Then the bartender pours a round and the books are wrong again. Such is life." }
];

const startOf = k => EPOCH + k * EVERY + AT;

/* The index of the newest chapter that has landed by `now`, or -1 before the story starts. */
export function chapterIndex(now) { return Math.floor((now - EPOCH - AT) / EVERY); }

function shape(k) {
  const c = CHAPTERS[((k % CHAPTERS.length) + CHAPTERS.length) % CHAPTERS.length];
  return { n: k + 1, season: Math.floor(k / CHAPTERS.length) + 1, arc: c.arc, title: c.title, text: c.text, at: startOf(k) };
}

export function chapterAt(k) { return k < 0 ? null : shape(k); }

/* The newest chapter, the one after it, and a tally of how far through the arc we are. */
export function loreNow(now = Date.now()) {
  const k = chapterIndex(now);
  return { latest: chapterAt(k), next_at: startOf(k + 1) };
}

/* The story so far: the newest `count` chapters, oldest first. */
export function loreHistory(now = Date.now(), count = 12) {
  const k = chapterIndex(now), out = [];
  for (let i = Math.max(0, k - count + 1); i <= k; i++) out.push(shape(i));
  return out;
}

/* A short list for the homepage and window: just the newest chapter. */
export const loreKey = k => "lore:" + k;
