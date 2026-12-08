import { handleTip, handleTipToken, tipAmount } from "../src/tip.js";
let bad = 0; const ok = (n, c) => { console.log((c ? "PASS " : "FAIL ") + n); if (!c) bad = 1; };
ok("default amount", tipAmount(new URL("http://x/api/tip"), null) === "2.00");
ok("custom amount", tipAmount(new URL("http://x/api/tip?amount=5"), null) === "5.00");
ok("body amount", tipAmount(new URL("http://x/api/tip"), { amount: 10 }) === "10.00");
ok("too small", tipAmount(new URL("http://x/api/tip?amount=1"), null) === null);
ok("too big", tipAmount(new URL("http://x/api/tip?amount=1000"), null) === null);
ok("junk", tipAmount(new URL("http://x/api/tip?amount=abc"), null) === null);
const req = () => new Request("http://x/api/tip", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
let r = await handleTip(req(), {}, {});
ok("503 when not configured", r.status === 503);
r = await handleTip(req(), { STRIPE_SECRET_KEY: "rk_test_x", STRIPE_PROFILE_ID: "profile_test_61VtqA99MGo4vaK2IA6VtqA88qSQKEydoFutTt0aWPEG", MPP_SECRET_KEY: "x".repeat(44) }, { "Access-Control-Allow-Origin": "https://divebots.club" });
ok("402 challenge", r.status === 402);
const wa = r.headers.get("www-authenticate") || "";
ok("WWW-Authenticate payment challenge", /payment/i.test(wa) && /stripe/i.test(wa));
ok("cors kept on 402", r.headers.get("access-control-allow-origin") === "https://divebots.club");
console.log(wa.slice(0, 160));

// browser pay page appears for browsers once a publishable key is set (sandbox only)
const env = { STRIPE_SECRET_KEY: "rk_test_x", STRIPE_PROFILE_ID: "profile_test_abc", MPP_SECRET_KEY: "x".repeat(44), STRIPE_PUBLISHABLE_KEY: "pk_test_abc123" };
r = await handleTip(new Request("http://x/api/tip", { headers: { Accept: "text/html" } }), env, {});
let html = await r.text();
ok("browser gets a pay page", r.status === 402 && /text\/html/.test(r.headers.get("content-type") || "") && html.includes("pk_test_abc123") && html.includes("/api/tip/token"));
r = await handleTip(new Request("http://x/api/tip", { headers: { Accept: "text/html" } }), { ...env, STRIPE_SECRET_KEY: "rk_live_x" }, {});
html = await r.text();
ok("live key never renders the pay page", !html.includes("pk_test_abc123") && !/text\/html/.test(r.headers.get("content-type") || ""));
// token helper
let seen;
globalThis.fetch = async (u, o) => { seen = { u, o }; return new Response(JSON.stringify({ id: "spt_test_1" }), { status: 200 }); };
const tokReq = (b, key = env) => handleTipToken(new Request("http://x/api/tip/token", { method: "POST", body: JSON.stringify(b) }), key, {});
r = await tokReq({ paymentMethod: "pm_card_visa", amount: "200", currency: "usd", expiresAt: Math.floor(Date.now() / 1000) + 600 });
ok("token helper returns spt", r.status === 200 && (await r.json()).spt === "spt_test_1");
ok("token helper hits the test-helper endpoint with our profile", seen.u.includes("/test_helpers/shared_payment/granted_tokens") && String(seen.o.body).includes("seller_details%5Bnetwork_id%5D=profile_test_abc"));
r = await tokReq({ paymentMethod: "pm_card_visa", amount: "50" }); ok("token helper rejects tiny amount", r.status === 400);
r = await tokReq({ paymentMethod: "evil", amount: "200" }); ok("token helper rejects bad payment method", r.status === 400);
r = await tokReq({ paymentMethod: "pm_x", amount: "200" }, { ...env, STRIPE_SECRET_KEY: "rk_live_x" }); ok("token helper is off with a live key", r.status === 404);
process.exit(bad);
