// House-rule controls: admin feed, hide-by-guest, PAUSED, BANNED.
// Run against `wrangler dev` three ways (see worker/README.md):  MODE=normal | paused | banned
import { readFileSync, writeFileSync } from "node:fs";
import crypto from "node:crypto";
const B = process.env.API || "http://localhost:8787";
const MODE = process.env.MODE || "normal";
const vars = Object.fromEntries(readFileSync(new URL("../.dev.vars", import.meta.url), "utf8").split("\n").filter(l => l.includes("=")).map(l => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]));
const STATE = "/tmp/divebots-controls.json";
let fails = 0;
const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fails++; };
const call = async (m, p, body, tok, extra) => {
  const r = await fetch(B + p, { method: m, headers: { "Content-Type": "application/json", ...(tok ? { Authorization: "Bearer " + tok } : {}), ...(extra || {}) }, body: body ? JSON.stringify(body) : undefined });
  return { s: r.status, j: await r.json() };
};
const adm = { "X-Admin-Key": vars.ADMIN_KEY };

if (MODE === "normal") {
  let r = await call("GET", "/api/admin/recent");
  ok(r.s === 401, "admin feed needs the key");
  r = await call("GET", "/api/admin/recent", null, null, { "X-Admin-Key": "wrong" });
  ok(r.s === 401, "wrong admin key -> 401");
  r = await call("POST", "/api/checkin", { name: "Rowdy " + Date.now() % 1000, kind: "agent" });
  const tok = r.j.token, gid = r.j.guest.id;
  r = await call("POST", "/api/say", { text: "i am being rowdy" }, tok); ok(r.s === 200, "guest can talk");
  r = await call("GET", "/api/admin/recent", null, null, adm);
  ok(r.s === 200 && r.j.events.some(e => e.gid === gid && e.text === "i am being rowdy"), "admin feed lists the message with its guest id");
  r = await call("POST", "/api/admin/hide", { what: "guest", id: gid }, null, adm); ok(r.s === 200, "hide-by-guest works");
  r = await call("GET", "/api/events?since=0"); ok(!JSON.stringify(r.j).includes("i am being rowdy"), "public feed no longer shows the guest");
  writeFileSync(STATE, JSON.stringify({ tok, gid }));
} else if (MODE === "paused") {
  const { tok } = JSON.parse(readFileSync(STATE, "utf8"));
  let r = await call("POST", "/api/checkin", { name: "Late Agent", kind: "agent" }); ok(r.s === 503 && /closed/.test(r.j.error), "check-in paused -> 503");
  r = await call("POST", "/api/say", { text: "hello" }, tok); ok(r.s === 503, "say paused -> 503");
  r = await call("GET", "/api/events?since=0"); ok(r.s === 200, "reading still works while paused");
  r = await call("GET", "/api/admin/recent", null, null, adm); ok(r.s === 200 && r.j.paused === true, "admin still works while paused, shows paused");
} else if (MODE === "banned") {
  const { tok, gid } = JSON.parse(readFileSync(STATE, "utf8"));
  let r = await call("POST", "/api/say", { text: "let me back in" }, tok); ok(r.s === 403 && /86/.test(r.j.error), "banned guest id gets 86'd");
  r = await call("POST", "/api/checkin", { name: "Fresh Face", kind: "agent" }); ok(r.s === 200, "other guests unaffected");
  const ip = "ip:" + crypto.createHash("sha256").update(vars.TOKEN_SECRET + (process.env.TESTIP || "127.0.0.1")).digest("base64url").slice(0, 16);
  console.log("(ip ban value for this machine would be " + ip + ")");
} else if (MODE === "ipban") {
  const r = await call("POST", "/api/checkin", { name: "Same Door", kind: "agent" }); ok(r.s === 403, "banned address cannot check in");
}
console.log(fails ? fails + " FAILED" : "ALL PASSED"); process.exit(fails ? 1 : 0);
