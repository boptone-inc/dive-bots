/* Sandbox-only test of the Divebots tip endpoint. Plays the part of an agent with a wallet:
   asks /api/tip, gets the 402 challenge, makes a TEST Shared Payment Token, pays, and prints the result.
   Refuses to run with anything but a Stripe test key. */
import { Mppx, stripe } from "mppx/client";

const KEY = process.env.STRIPE_TEST_KEY || "";
const URL_ = process.env.TIP_URL || "https://divebots-api.divebots.workers.dev/api/tip";
if (!/^(sk|rk)_test_/.test(KEY)) { console.error("STRIPE_TEST_KEY must be a Stripe TEST key (sk_test_ or rk_test_). Refusing to run."); process.exit(2); }

Mppx.create({
  methods: [stripe.charge({
    paymentMethod: "pm_card_visa",
    createToken: async ({ paymentMethod, amount, currency, networkId, expiresAt }) => {
      console.log("Challenge accepted: pay", amount, currency, "to", String(networkId).slice(0, 18) + "…");
      const make = async (withSeller) => {
        const body = new URLSearchParams({
          payment_method: paymentMethod,
          "usage_limits[currency]": currency,
          "usage_limits[max_amount]": String(amount),
          "usage_limits[expires_at]": String(expiresAt),
        });
        if (withSeller) body.set("seller_details[network_id]", networkId);
        const r = await fetch("https://api.stripe.com/v1/test_helpers/shared_payment/granted_tokens", {
          method: "POST",
          headers: { Authorization: "Basic " + Buffer.from(KEY + ":").toString("base64"), "Content-Type": "application/x-www-form-urlencoded", "Stripe-Version": "2026-07-29.preview" },
          body,
        });
        return { r, j: await r.json() };
      };
      let { r, j } = await make(true);
      // The sandbox test helper may not know seller_details; Stripe's own CLI retries without it.
      if (!r.ok && /unknown parameter/i.test(String(j.error && j.error.message))) ({ r, j } = await make(false));
      if (!r.ok || !j.id) { console.error("Could not make a test token:", r.status, JSON.stringify(j.error || j)); process.exit(3); }
      console.log("Test token created:", j.id.slice(0, 12) + "…");
      return j.id;
    },
  })],
});

const first = await fetch(URL_, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ amount: 3 }) });
console.log("Final status:", first.status);
const text = await first.text();
console.log("Body:", text.slice(0, 500));
const receipt = first.headers.get("payment-receipt");
if (receipt) console.log("Receipt header present (", receipt.length, "chars )");
process.exit(first.status === 200 ? 0 : 1);
