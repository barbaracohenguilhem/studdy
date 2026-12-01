import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { CreditCard, Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { createBillingPortalSession } from "@/lib/billing-fns";
import { openCheckoutPage } from "@/lib/checkout";

function formatDate(iso) {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString("pt-BR", { timeZone: "UTC", day: "2-digit", month: "long", year: "numeric" });
}

export default function BillingStatus({ subscription, loading }) {
  const portalFn = useServerFn(createBillingPortalSession);
  const [busy, setBusy] = useState(false);

  if (loading) {
    return <p className="mt-6 text-center text-sm text-muted-foreground">Carregando sua assinatura…</p>;
  }
  if (!subscription) return null;

  const isPro = subscription.plan === "pro";
  const renewsOn = formatDate(subscription.currentPeriodEnd);

  const manage = async () => {
    setBusy(true);
    try {
      await openCheckoutPage(() => portalFn());
    } catch (error) {
      toast.error(error?.message || "Não foi possível abrir o gerenciamento da assinatura.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto mt-8 flex max-w-3xl flex-col items-start justify-between gap-4 rounded-3xl border border-border bg-card p-5 shadow-sm sm:flex-row sm:items-center">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-marker-blue/10 text-marker-blue">
          {isPro ? <Sparkles className="h-4 w-4" /> : <CreditCard className="h-4 w-4" />}
        </span>
        <div>
          <p className="text-sm font-bold text-foreground">
            {isPro ? "Você está no Pro" : `Plano grátis · ${subscription.lessonsUsed} de ${subscription.lessonLimit} lições usadas`}
          </p>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {isPro
              ? subscription.status === "canceled"
                ? renewsOn
                  ? `Assinatura encerrada. Você mantém o Pro até ${renewsOn}.`
                  : "Assinatura encerrada."
                : renewsOn
                  ? `Renova automaticamente em ${renewsOn}.`
                  : "Renovação automática ativa."
              : "Assine o Pro para ter lições ilimitadas."}
          </p>
        </div>
      </div>
      {isPro ? (
        <Button variant="outline" onClick={manage} disabled={busy} className="rounded-full font-semibold">
          {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          Gerenciar assinatura
        </Button>
      ) : null}
    </div>
  );
}