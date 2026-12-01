import { Link } from "@tanstack/react-router";
import { Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatBRL } from "@/lib/plans";
import { cn } from "@/lib/utils";

export default function PlanCard({ plan, billing, onSelect, busy = false, freeTo = "/register" }) {
  const price = billing === "yearly" ? plan.yearly : plan.monthly;
  const isFree = plan.monthly === 0;

  return (
    <div
      className={cn(
        "flex flex-col rounded-3xl border bg-card p-7",
        plan.highlight ? "border-marker-blue/40 shadow-xl shadow-ink/[0.07]" : "border-border shadow-sm",
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-heading text-xl font-extrabold text-foreground">{plan.name}</h3>
        {plan.highlight ? (
          <span className="rounded-full bg-marker-pink/15 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-marker-pink">
            Mais escolhido
          </span>
        ) : null}
      </div>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{plan.tagline}</p>

      <div className="mt-5 flex items-baseline gap-1.5">
        <span className="font-heading text-4xl font-extrabold tracking-tight text-foreground">{formatBRL(price)}</span>
        {!isFree ? <span className="text-sm font-semibold text-muted-foreground">/mês</span> : null}
      </div>
      <p className="mt-1 h-5 text-xs text-muted-foreground">
        {isFree
          ? "Para sempre"
          : billing === "yearly"
            ? `Cobrado ${formatBRL(price * 12)} por ano`
            : "Cobrado mês a mês"}
      </p>

      <ul className="mt-6 flex-1 space-y-2.5">
        {plan.features.map((feature) => (
          <li key={feature} className="flex items-start gap-2 text-sm leading-relaxed text-ink-soft">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-marker-green" strokeWidth={2.6} />
            {feature}
          </li>
        ))}
      </ul>

      {isFree ? (
        <Button asChild variant="outline" size="lg" className="mt-7 rounded-full font-semibold">
          <Link to={freeTo}>{plan.cta}</Link>
        </Button>
      ) : (
        <Button
          size="lg"
          onClick={() => onSelect(plan)}
          disabled={busy}
          className="mt-7 rounded-full bg-gradient-to-r from-marker-pink to-marker-blue text-base font-bold text-white shadow-md hover:opacity-95"
        >
          {busy ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Abrindo o checkout…
            </>
          ) : (
            plan.cta
          )}
        </Button>
      )}
    </div>
  );
}