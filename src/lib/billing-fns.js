import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { PRICE_LOOKUP_KEYS, billingSnapshot, getEntitlement, isPro } from "@/lib/billing.server";
import { appMetadata, findPriceByLookupKey, stripeRequest } from "@/lib/stripe.server";

// Return URLs must come from the platform's public origin, never from the request host.
function appOrigin() {
  const origin = getRequest()?.headers?.get("Base44-Api-Url");
  if (!origin) throw new Error("Checkout is unavailable right now. Please try again in a moment.");
  return origin.replace(/\/+$/, "");
}

export const getBilling = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) =>
    billingSnapshot(context.getBase44(), context.user.id),
  );

export const createCheckoutSession = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ interval: z.enum(["month", "year"]) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const user = context.user;
    const origin = appOrigin();

    const entitlement = await getEntitlement(base44, user.id);
    if (isPro(entitlement)) throw new Error("You're already subscribed to Pro.");

    const price = await findPriceByLookupKey(PRICE_LOOKUP_KEYS[data.interval]);

    const params = new URLSearchParams();
    params.set("mode", "subscription");
    params.set("line_items[0][price]", price.id);
    params.set("line_items[0][quantity]", "1");
    params.set("client_reference_id", user.id);
    params.set("success_url", `${origin}/planos?checkout=success`);
    params.set("cancel_url", `${origin}/planos?checkout=cancel`);
    params.set("allow_promotion_codes", "true");
    if (entitlement?.stripe_customer_id) params.set("customer", entitlement.stripe_customer_id);
    else if (user.email) params.set("customer_email", user.email);

    for (const [key, value] of Object.entries(appMetadata(user.id))) {
      params.set(`metadata[${key}]`, value);
      params.set(`subscription_data[metadata][${key}]`, value);
    }

    const session = await stripeRequest("checkout/sessions", { method: "POST", params });
    if (!session?.url) throw new Error("Checkout could not be started.");
    return { url: session.url };
  });

export const createBillingPortalSession = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const origin = appOrigin();
    const entitlement = await getEntitlement(context.getBase44(), context.user.id);
    if (!entitlement?.stripe_customer_id) throw new Error("You don't have a subscription yet.");

    const session = await stripeRequest("billing_portal/sessions", {
      method: "POST",
      params: new URLSearchParams({
        customer: entitlement.stripe_customer_id,
        return_url: `${origin}/planos`,
      }),
    });
    if (!session?.url) throw new Error("Billing could not be opened.");
    return { url: session.url };
  });