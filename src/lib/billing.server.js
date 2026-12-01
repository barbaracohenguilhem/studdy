// Plan rules shared by the app's server functions and the Stripe webhook.
export const FREE_LESSON_LIMIT = 3;

export const PRICE_LOOKUP_KEYS = { month: "studdy_pro_monthly", year: "studdy_pro_yearly" };

export async function getEntitlement(base44, userId) {
  const page = await base44.asServiceRole.entities.Entitlement.filter(
    { user_id: userId },
    { sort: "-created_date", limit: 1 },
  );
  return page.items?.[0] ?? null;
}

export function isPro(entitlement) {
  if (!entitlement) return false;
  if (entitlement.status !== "active" && entitlement.status !== "past_due") return false;
  const ends = entitlement.current_period_end ? Date.parse(entitlement.current_period_end) : NaN;
  return Number.isNaN(ends) ? true : ends > Date.now();
}

export function monthStartIso() {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)).toISOString();
}

export async function lessonsUsedThisMonth(base44, userId) {
  return base44.entities.Lesson.count({ created_by_id: userId, created_date: { $gte: monthStartIso() } });
}

export async function billingSnapshot(base44, userId) {
  const [entitlement, used] = await Promise.all([
    getEntitlement(base44, userId),
    lessonsUsedThisMonth(base44, userId),
  ]);
  const pro = isPro(entitlement);

  return {
    plan: pro ? "pro" : "free",
    status: entitlement?.status ?? null,
    interval: entitlement?.interval ?? null,
    currentPeriodEnd: entitlement?.current_period_end ?? null,
    lessonsUsed: used,
    lessonLimit: FREE_LESSON_LIMIT,
    lessonsLeft: pro ? null : Math.max(0, FREE_LESSON_LIMIT - used),
  };
}