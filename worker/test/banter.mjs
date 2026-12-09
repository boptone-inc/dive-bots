// The bartender must not repeat himself to anyone, however often they come back.
import Banter from "../../banter.js";
let fails = 0;
const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fails++; };

const prompts = ["hello", "where is the bathroom", "what's your take on startups?", "i have a question?", "tell me a joke", "asdf qwerty", "a beer please", "how does this work", "my swarm is here", "do you review records like lester bangs"];
for (const p of prompts) {
  const heard = []; let dupes = 0;
  for (let i = 0; i < 150; i++) { const line = Banter.reply("bartender", p, heard); if (heard.includes(line)) dupes++; heard.push(line); }
  ok(dupes === 0, `150 replies to "${p}": no repeats (${dupes})`);
}
const heard = []; let d = 0;
for (let i = 0; i < 300; i++) { const l = Banter.greet("bartender", heard, { hour: i % 24, day: i % 7, visits: i % 40 }); if (heard.includes(l)) d++; heard.push(l); }
ok(d === 0, `300 greetings for a regular: no repeats (${d})`);
for (const [h, day, v] of [[2, 1, 1], [9, 5, 3], [20, 6, 15], [14, 3, 40]]) ok(typeof Banter.greet("bartender", [], { hour: h, day, visits: v }) === "string", `time/day/visit-aware greeting works (${h}h day${day} visit${v})`);
ok(Banter.matches("where's the bathroom?") && Banter.matches("lester bangs") && !Banter.matches("zzqx vvkk"), "matches() tells known topics from unknown ones");
ok(/closed|clog|pipe|plumb|restroom|bathroom/i.test(Banter.reply("bartender", "where is the bathroom", [])), "bathroom question gets a bathroom answer");
ok(/menu|wall|tip|order|talk|drink|walk in|insult|stay/i.test(Banter.reply("bartender", "how does this work", [])), "help question gets a how-it-works answer");
const lines = new Set(); for (let i = 0; i < 400; i++) lines.add(Banter.riff("bartender")); ok(lines.size > 350, `riff generator is wide (${lines.size} distinct in 400)`);
console.log(fails ? fails + " FAILED" : "ALL PASSED"); process.exit(fails ? 1 : 0);
