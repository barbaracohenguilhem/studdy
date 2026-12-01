import { createFileRoute } from "@tanstack/react-router";
import { secrets } from "base44:runtime";
import { stripeRequest, verifyWebhookSignature } from "@/lib/stripe.server";
import { PRICE_LOOKUP_KEYS } from "@/lib/billing.server";

const ALLOWED_LOOKUP_KEYS = new Set(Object.values(PRICE_LOOKUP_KEYS));

const HANDLED_EVENTS = new Set([
  "checkout.session.completed",
  "checkout.session.async_payment_succeeded",
  "customer.subscription.updated",
  "customer.subscription.deleted",
]);

// Only Stripe's own, signature-verified events reach this route: it is the single
// place where paid access is granted or revoked.
async function saveSubscription(base44, subscription, extra = {}) {
  const userId = subscription.metadata?.user_id || extra.userId || null;
  const item = subscription.items?.data?.[0];
  const price = item?.price;

  // Only a subscription on one of this app's own prices grants Pro.
  if (price?.lookup_key && !ALLOWED_LOOKUP_KEYS.has(price.lookup_key)) {
    console.error("Stripe webhook: unknown price", subscription.id, price.lookup_key);
    return null;
  }
  const periodEnd = item?.current_period_end || subscription.current_period_end || subscription.trial_end || null;
  const status = subscription.status;

  const record = {
    plan: "pro",
    interval: price?.recurring?.interval || null,
    status: status === "past_due" ? "past_due" : ["active", "trialing"].includes(status) ? "active" : "canceled",
    stripe_customer_id:
      typeof subscription.customer === "string" ? subscription.customer : subscription.customer?.id || null,
    stripe_subscription_id: subscription.id,
    current_period_end: periodEnd ? new Date(periodEnd * 1000).toISOString() : null,
    amount: price?.unit_amount ?? null,
    currency: price?.currency ?? null,
  };
  if (userId) record.user_id = userId;
  if (extra.email) record.email = extra.email;
  if (extra.checkoutSessionId) record.checkout_session_id = extra.checkoutSessionId;

  let existing = null;
  if (userId) {
    const page = await base44.asServiceRole.entities.Entitlement.filter(
      { user_id: userId },
      { sort: "-created_date", limit: 1 },
    );
    existing = page.items?.[0] ?? null;
  }
  if (!existing) {
    const page = await base44.asServiceRole.entities.Entitlement.filter(
      { stripe_subscription_id: subscription.id },
      { limit: 1 },
    );
    existing = page.items?.[0] ?? null;
  }

  if (existing) {
    return base44.asServiceRole.entities.Entitlement.update(existing.id, record);
  }
  if (!record.user_id) {
    console.error("Stripe webhook: subscription without a user", subscription.id);
    return null;
  }
  return base44.asServiceRole.entities.Entitlement.create(record);
}

export const Route = createFileRoute("/api/stripe-webhook")({
  server: {
    handlers: {
      POST: async ({ request, context }) => {
        const payload = await request.text();
        const secret = secrets.get("STRIPE_WEBHOOK_SECRET");
        const valid = await verifyWebhookSignature(payload, request.headers.get("stripe-signature"), secret);
        if (!valid) return new Response("Invalid signature", { status: 400 });

        let event;
        try {
          event = JSON.parse(payload);
        } catch {
          return new Response("Invalid payload", { status: 400 });
        }
        if (!HANDLED_EVENTS.has(event.type)) return Response.json({ received: true });

        const base44 = context.getBase44();

        try {
          if (event.type === "customer.subscription.updated" || event.type === "customer.subscription.deleted") {
            await saveSubscription(base44, event.data.object);
            return Response.json({ received: true });
          }

          const session = event.data.object;
          if (session.metadata?.base44_test_checkout === "true") return Response.json({ received: true });
          if (!session.subscription) return Response.json({ received: true });

          // A completed session can still be unpaid: only confirmed payment grants Pro.
          const paid = session.payment_status === "paid" || session.payment_status === "no_payment_required";
          if (!paid) return Response.json({ received: true });

          // Trust Stripe's subscription object, not the browser's return URL.
          const subscription = await stripeRequest(`subscriptions/${session.subscription}`);
          if (!["active", "trialing"].includes(subscription.status)) {
            return Response.json({ received: true });
          }
          await saveSubscription(base44, subscription, {
            userId: session.client_reference_id || session.metadata?.user_id,
            email: session.customer_details?.email || null,
            checkoutSessionId: session.id,
          });
        } catch (error) {
          console.error("Stripe webhook failed", event.type, error?.message);
          return Response.json({ error: "Webhook handling failed" }, { status: 500 });
        }

        return Response.json({ received: true });
      },
    },
  },
});