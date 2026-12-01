import { secrets } from "base44:runtime";

const API = "https://api.stripe.com/v1";
const STRIPE_VERSION = "2025-10-29.clover";
const APP_ID = secrets.get("BASE44_APP_ID") || import.meta.env.VITE_BASE44_APP_ID || "";

function secretKey() {
  const key = secrets.get("STRIPE_SECRET_KEY");
  if (!key) throw new Error("Stripe is not configured for this app.");
  return key;
}

// Minimal Stripe REST client: form-encoded writes, JSON reads.
export async function stripeRequest(path, { method = "GET", params, idempotencyKey } = {}) {
  const headers = { Authorization: `Bearer ${secretKey()}`, "Stripe-Version": STRIPE_VERSION };
  let url = `${API}/${path}`;
  let body;

  if (method === "GET") {
    if (params) url += `?${params}`;
  } else {
    headers["Content-Type"] = "application/x-www-form-urlencoded";
    headers["Idempotency-Key"] = idempotencyKey || crypto.randomUUID();
    body = (params instanceof URLSearchParams ? params : new URLSearchParams(params || {})).toString();
  }

  const response = await fetch(url, { method, headers, body });
  const json = await response.json().catch(() => ({}));
  if (!response.ok) {
    console.error("Stripe request failed", path, response.status, json?.error?.message);
    throw new Error(json?.error?.message || "Payment provider request failed.");
  }
  return json;
}

export function appMetadata(userId) {
  const metadata = {};
  if (APP_ID) metadata.base44_app_id = APP_ID;
  if (userId) metadata.user_id = userId;
  return metadata;
}

export async function findPriceByLookupKey(lookupKey) {
  const params = new URLSearchParams({ "lookup_keys[]": lookupKey, active: "true", limit: "1" });
  const { data } = await stripeRequest("prices", { params });
  const price = data?.[0];
  if (!price) throw new Error("That plan is not available right now.");
  return price;
}

const encoder = new TextEncoder();

async function hmacHex(secret, payload) {
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, [
    "sign",
  ]);
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(payload));
  return Array.from(new Uint8Array(signature), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

// Verifies a Stripe-Signature header: `t=<timestamp>,v1=<hmac>`.
export async function verifyWebhookSignature(payload, header, secret) {
  if (!header || !secret) return false;

  let timestamp = "";
  const signatures = [];
  for (const part of header.split(",")) {
    const [name, value] = part.split("=");
    if (name === "t") timestamp = value;
    else if (name === "v1" && value) signatures.push(value);
  }
  if (!timestamp || signatures.length === 0) return false;
  if (Math.abs(Date.now() / 1000 - Number(timestamp)) > 300) return false;

  const expected = await hmacHex(secret, `${timestamp}.${payload}`);
  return signatures.some((signature) => {
    if (signature.length !== expected.length) return false;
    let diff = 0;
    for (let index = 0; index < signature.length; index += 1) {
      diff |= signature.charCodeAt(index) ^ expected.charCodeAt(index);
    }
    return diff === 0;
  });
}