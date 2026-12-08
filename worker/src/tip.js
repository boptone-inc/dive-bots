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
    methods: [stripe.charge({ secretKey: env.STRIPE_SECRET_KEY, networkId: env.STRIPE_PROFILE_ID, paymentMethodTypes: ["card"], currency: "usd", decimals: 2 })],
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
