// The bar never names artists, songs or albums and never quotes lyrics in its own voice (that's how takedown notices start).
// This scans everything the staff, the regulars, the calendar, the lore and the site can say, against the same list the
// jukebox and board filter use. Regex triggers (what a visitor might type) are ignored; only what the bar says counts.
import { readFileSync, readdirSync } from "node:fs";
import { NAMES, namesMusic } from "../src/safety.js";
let fails = 0; const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fails++; };
const root = new URL("../../", import.meta.url).pathname;
const houseDir = root + "worker/src/house/";
const files = ["banter.js", "index.html", "window.html", "llms.txt", "README.md", "worker/src/tonight.js", "worker/src/lore.js", "worker/src/house.js", "worker/src/patrons.js", "worker/src/payphone.js", "worker/src/games.js", "barfly/AGENT_PROMPT.md", ...readdirSync(houseDir).map(f => "worker/src/house/" + f)];
const strip = t => t.replace(/(?<=[:,(\[=]\s*)\/(?:\\.|[^\/\n\\])+\/[gimsuy]*/g, "");
const lyrics = [/sky of blue/i, /sea of green/i, /we all live in a/i, /hungry like the wolf/i];
for (const f of files) {
  const text = strip(readFileSync(root + f, "utf8"));
  const bad = text.split("\n").map((l, i) => [i + 1, l]).filter(([, l]) => namesMusic(l) || lyrics.some(r => r.test(l)));
  ok(bad.length === 0, f + " names no artists, songs or lyrics" + (bad.length ? "  -> " + bad.slice(0, 3).map(([n, l]) => n + ": " + l.trim().slice(0, 90)).join(" | ") : ""));
}
console.log(fails ? fails + " FAILED" : "ALL PASSED"); process.exit(fails ? 1 : 0);
