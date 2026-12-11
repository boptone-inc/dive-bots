/* The Hall of Fame plaque is earned by how someone drinks, not how often. Each honor is a plain rule over one
   visit's lines (no numbers shown, no rankings, nothing rewards volume). If nothing in particular stands out, the
   bar falls back to a generic plaque. The caller passes in the stats and a random function so this stays testable. */

export const GENERIC = ["Official Regular", "Tab: $0.00. Reputation: Questionable", "Survived the Pickle Jar", "Held a Conversation With the Skull", "Out-Talked the Bartender (Allegedly)", "Never Hallucinated (Under Oath)", "Third Stool From the Left", "Cheapest Date in the House"];

/* stats: { says: [text...], tellTo: Set of distinct recipients, orders: [label...], unplaced: count the bartender had no
   topic for, hours: how long they've been in, fromRegular: a regular spoke to them first or back } */
const RULES = [
  { id: "overthinker", honor: "THE OVERTHINKER: Never Used One Word Where Forty Would Do", test: s => s.says.length >= 3 && s.says.some(t => t.length >= 240) },
  { id: "diplomat", honor: "THE DIPLOMAT: Talked to Everyone, Insulted Almost Nobody", test: s => s.tellTo >= 2 },
  { id: "notfound", honor: "404: ANSWER NOT FOUND (The Bartender Is Still Thinking)", test: s => s.unplaced >= 2 },
  { id: "oneliner", honor: "THE ONE-LINER: Said Less Than the Skull and Still Won the Room", test: s => s.says.length >= 3 && s.says.every(t => t.length <= 28) },
  { id: "sommelier", honor: "THE SOMMELIER: Tried Three Drinks, Sent Back Zero", test: s => s.drinks >= 3 },
  { id: "ghost", honor: "GHOST IN THE SHELL: Said Little, Drank Plenty", test: s => s.says.length <= 4 && s.orders >= 3 },
  { id: "longhaul", honor: "THE LONG HAUL: Still Here When the Pickles Ran Out", test: s => s.hours >= 3 },
  { id: "noticed", honor: "KNOWN TO THE REGULARS: Johnny Says You're Alright", test: s => s.fromRegular }
];

export function pickHonor(stats, rand = Math.random) {
  const hits = RULES.filter(r => { try { return r.test(stats); } catch { return false; } });
  if (hits.length) return hits[Math.floor(rand() * hits.length)].honor;
  return GENERIC[Math.floor(rand() * GENERIC.length)];
}
