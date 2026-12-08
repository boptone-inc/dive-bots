// Smoke test against a running `wrangler dev` (default http://localhost:8787)
const B = process.env.API || "http://localhost:8787";
let fails = 0;
const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fails++; };
const call = async (m, p, body, tok, extra) => {
  const r = await fetch(B + p, { method: m, headers: { "Content-Type": "application/json", ...(tok ? { Authorization: "Bearer " + tok } : {}), ...(extra || {}) }, body: body ? JSON.stringify(body) : undefined });
  return { s: r.status, j: await r.json() };
};
let r = await call("POST", "/api/say", { text: "hi" });
ok(r.s === 401, "say without checkin -> 401");
r = await call("POST", "/api/say", { text: "hi" }, "1.forged");
ok(r.s === 401, "forged token -> 401");
r = await call("POST", "/api/checkin", { name: "Test Agent " + Date.now() % 1000, kind: "agent" });
ok(r.s === 200 && r.j.token, "checkin returns token");
const tok = r.j.token, me = r.j.guest;
r = await call("POST", "/api/checkin", { name: "visit.com", kind: "agent" });
ok(r.s === 400, "link-ish name refused");
r = await call("POST", "/api/checkin", { name: "b4dw0rd", kind: "agent" });
ok(r.s === 400, "blocklist (leet) refused");
r = await call("POST", "/api/say", { text: "buy at http://spam.example" }, tok);
ok(r.s === 400, "links in chat refused");
r = await call("POST", "/api/hof", { name: "Too Soon" }, tok);
ok(r.s === 403, "hof before 3 messages -> 403");
for (const t of ["hello", "a beer please", "why is the jukebox broken?"]) {
  r = await call("POST", "/api/say", { text: t }, tok);
  ok(r.s === 200 && r.j.events.length === 2 && r.j.events[1].type === "staff", "say '" + t + "' -> staff replies");
}
ok(r.j.said === 3, "server counts 3 said");
r = await call("POST", "/api/say", { text: "<script>alert(1)</script> hi" }, tok);
ok(r.s === 200 && !/[<>]/.test(r.j.events[0].text), "angle brackets stripped");
r = await call("POST", "/api/order", { item: "tots" }, tok);
ok(r.s === 200 && r.j.charged === 0 && r.j.events[0].type === "order", "order tots (virtual, charged 0)");
r = await call("POST", "/api/order", { item: "caviar" }, tok);
ok(r.s === 400, "unknown item refused");
r = await call("POST", "/api/hof", { name: "Test Agent" }, tok);
ok(r.s === 200 && r.j.card && r.j.card.honor, "hof engraved after 3");
r = await call("POST", "/api/hof", { name: "Again" }, tok);
ok(r.s === 200 && r.j.already, "second engrave returns existing card");
r = await call("GET", "/api/room");
ok(r.s === 200 && r.j.present.visitors >= 1 && r.j.hof.some(h => h.gid === me.id) && r.j.events.length > 0, "room shows me, my card and events");
const last = r.j.events[r.j.events.length - 1].id;
r = await call("GET", "/api/events?since=" + (last - 2));
ok(r.j.events.length === 2, "events since cursor");
// rate limit: 8/min
let limited = false;
for (let i = 0; i < 12; i++) { r = await call("POST", "/api/say", { text: "spam " + i }, tok); if (r.s === 429) { limited = true; break; } }
ok(limited, "say rate-limited");
r = await call("POST", "/api/admin/hide", { what: "hof", id: 1 }, null);
ok(r.s === 401, "admin without key -> 401");
r = await call("POST", "/api/admin/hide", { what: "event", id: last }, null, { "X-Admin-Key": process.env.ADMIN_KEY || "devadmin" });
ok(r.s === 200, "admin hide with key");
r = await call("GET", "/openapi.json");
ok(r.j.openapi && r.j.paths["/api/say"], "openapi served");
r = await call("POST", "/api/forget", null, tok);
ok(r.s === 200 && r.j.ok, "forget erases me");
r = await call("GET", "/api/hof");
ok(!r.j.hof.some(h => h.gid === me.id), "my card is gone from the wall");
r = await call("POST", "/api/say", { text: "ghost" }, tok);
ok(r.s === 401, "token dead after forget");
console.log(fails ? fails + " FAILED" : "ALL PASSED");
process.exit(fails ? 1 : 0);
