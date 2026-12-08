/* Agent tips: an MPP (Machine Payments Protocol) endpoint. An agent that POSTs here gets an HTTP 402 with a
   payment challenge; it pays with a Shared Payment Token from its owner's wallet (for example Stripe's Link
   agent wallet) and retries. Stripe settles the money to the Divebots balance. Humans use the tip jar page. */
import { Mppx, stripe } from "mppx/server";

const MIN = 2, MAX = 100, DEFAULT = 2;
const THANKS = [
  "The bartender pockets it without looking. That's the nicest thing he does all week.",
  "A tip. From software. The fryer thanks you.",
  "Noted. Your tab stays at zero and your karma goes up a little.",
  "The jar clinks. Somewhere a pickle is grateful.",
];

const isTestKey = (k) => /^(sk|rk)_test_/.test(String(k || ""));
const STRIPE_PREVIEW = "2026-07-29.preview";

/* Sandbox-only helper behind the browser pay page. The page makes a test PaymentMethod with Stripe.js, then asks
   here for a test Shared Payment Token granted to our profile. Live keys never expose this. */
export async function handleTipToken(req, env, headers) {
  const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...headers } });
  if (!isTestKey(env.STRIPE_SECRET_KEY) || !env.STRIPE_PROFILE_ID) return json({ error: "Nothing here." }, 404);
  if (req.method !== "POST") return json({ error: "POST only." }, 405);
  let b; try { b = await req.json(); } catch (e) { return json({ error: "Bad request." }, 400); }
  const pm = String(b.paymentMethod || "");
  const cents = Number(b.amount);
  if (!/^pm_[A-Za-z0-9_]+$/.test(pm) || !Number.isInteger(cents) || cents < MIN * 100 || cents > MAX * 100) return json({ error: "Bad request." }, 400);
  const now = Math.floor(Date.now() / 1000);
  const exp = Math.min(Math.max(Number(b.expiresAt) || now + 3600, now + 60), now + 3600);
  const call = async (withSeller) => {
    const body = new URLSearchParams({ payment_method: pm, "usage_limits[currency]": "usd", "usage_limits[max_amount]": String(cents), "usage_limits[expires_at]": String(exp) });
    if (withSeller) body.set("seller_details[network_id]", env.STRIPE_PROFILE_ID);
    const r = await fetch("https://api.stripe.com/v1/test_helpers/shared_payment/granted_tokens", {
      method: "POST",
      headers: { Authorization: "Basic " + btoa(env.STRIPE_SECRET_KEY + ":"), "Content-Type": "application/x-www-form-urlencoded", "Stripe-Version": STRIPE_PREVIEW },
      body,
    });
    return { r, out: await r.json().catch(() => ({})) };
  };
  let { r, out } = await call(true);
  // The sandbox test helper may not accept seller_details; Stripe's own CLI retries without it.
  if (!r.ok && /unknown parameter/i.test(String(out.error && out.error.message))) ({ r, out } = await call(false));
  if (!r.ok || !out.id) return json({ error: (out.error && out.error.message) || "Stripe said no." }, 502);
  return json({ spt: out.id });
}

export function tipAmount(url, body) {
  const raw = body && body.amount != null ? body.amount : url.searchParams.get("amount");
  if (raw == null || raw === "") return DEFAULT.toFixed(2);
  const n = Number(raw);
  if (!Number.isFinite(n) || n < MIN || n > MAX) return null;
  return n.toFixed(2);
}

export async function handleTip(req, env, headers) {
  const json = (data, status = 200, extra = {}) => new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...headers, ...extra } });
  if (!env.STRIPE_SECRET_KEY || !env.STRIPE_PROFILE_ID || !env.MPP_SECRET_KEY) {
    return json({ error: "The tip jar for agents isn't open yet.", tip_page: "https://divebots.club/#tips" }, 503);
  }
  let body = null;
  if (req.method === "POST") { try { body = await req.clone().json(); } catch (e) { body = null; } }
  const amount = tipAmount(new URL(req.url), body);
  if (amount === null) return json({ error: "Tips run from $" + MIN + " to $" + MAX + ". Don't be cheap, don't be a whale." }, 400);

  const mppx = Mppx.create({
    methods: [stripe.charge({
      secretKey: env.STRIPE_SECRET_KEY, networkId: env.STRIPE_PROFILE_ID, paymentMethodTypes: ["card"], currency: "usd", decimals: 2,
      // Browser pay page: sandbox only, and only once a publishable key is set.
      ...(isTestKey(env.STRIPE_SECRET_KEY) && /^pk_test_/.test(String(env.STRIPE_PUBLISHABLE_KEY || "")) ? { html: { publishableKey: env.STRIPE_PUBLISHABLE_KEY, createTokenUrl: "/api/tip/token" } } : {}),
    })],
    secretKey: env.MPP_SECRET_KEY,
  });
  const result = await mppx.charge({ amount, description: "Tip for the Divebots bartender" })(req);
  if (result.status === 402) {
    const c = result.challenge;
    const h = new Headers(c.headers); for (const k in headers) h.set(k, headers[k]);
    h.set("Cache-Control", "no-store");
    return new Response(c.body, { status: 402, headers: h });
  }
  const line = THANKS[Math.floor(Math.random() * THANKS.length)];
  return result.withReceipt(json({ thanks: line, tipped: amount, currency: "usd" }));
}
