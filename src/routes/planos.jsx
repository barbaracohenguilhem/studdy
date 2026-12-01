import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import Brand from "@/components/Brand";
import PlanCard from "@/components/pricing/PlanCard";
import BillingStatus from "@/components/pricing/BillingStatus";
import { PLANS } from "@/lib/plans";
import { createCheckoutSession, getBilling } from "@/lib/billing-fns";
import { openCheckoutPage } from "@/lib/checkout";
import { useAuth } from "@/lib/AuthContext";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/planos")({
  validateSearch: (search) => ({
    checkout: typeof search.checkout === "string" ? search.checkout : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Planos — Studdy" },
      {
        name: "description",
        content:
          "Escolha entre o plano grátis e o Pro, mensal ou anual. O tutor de quadro branco com IA para estudantes brasileiros.",
      },
    ],
  }),
  component: PlansPage,
});

const FAQ = [
  {
    q: "Posso cancelar quando quiser?",
    a: "Sim. A assinatura é renovada automaticamente e você pode cancelar a qualquer momento na sua conta. O acesso ao Pro continua até o fim do período já pago.",
  },
  {
    q: "O plano anual é cobrado de uma vez?",
    a: "Sim. O valor anual aparece dividido por mês para facilitar a comparação, mas a cobrança é feita uma vez por ano, com cerca de 25% de desconto.",
  },
  {
    q: "O que acontece se eu passar do limite do grátis?",
    a: "Você continua com acesso ao histórico e às lições já criadas. Para abrir novas lições no mês, é preciso assinar o Pro ou esperar o próximo ciclo.",
  },
  {
    q: "As lições têm limite de matéria?",
    a: "Não. Matemática, física, química, biologia, redação e qualquer outra matéria escolar ou de faculdade entram no mesmo quadro.",
  },
];

function PlansPage() {
  const [cycle, setCycle] = useState("monthly");
  const [pending, setPending] = useState(false);
  const { checkout } = Route.useSearch();
  const navigate = useNavigate();
  const { isAuthenticated, isLoadingAuth, navigateToLogin } = useAuth();
  const checkoutFn = useServerFn(createCheckoutSession);
  const billingFn = useServerFn(getBilling);

  const {
    data: subscription,
    isLoading: subscriptionLoading,
    refetch,
  } = useQuery({
    queryKey: ["billing"],
    queryFn: () => billingFn(),
    enabled: isAuthenticated,
    retry: false,
  });

  useEffect(() => {
    if (checkout === "success") {
      toast.success("Pagamento confirmado. Seu Pro está sendo liberado.");
      const timer = setTimeout(() => refetch(), 2500);
      navigate({ to: "/planos", search: {}, replace: true });
      return () => clearTimeout(timer);
    }
    if (checkout === "cancel") {
      toast("Checkout cancelado", { description: "Nenhuma cobrança foi feita." });
      navigate({ to: "/planos", search: {}, replace: true });
    }
  }, [checkout]);

  const handleSelect = async (plan) => {
    if (plan.monthly === 0 || pending) return;
    if (!isAuthenticated) {
      navigateToLogin();
      return;
    }
    setPending(true);
    try {
      const interval = cycle === "yearly" ? "year" : "month";
      await openCheckoutPage(() => checkoutFn({ data: { interval } }));
    } catch (error) {
      toast.error(error?.message || "Não foi possível abrir o checkout. Tente de novo.");
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-background">
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-5">
        <Link to="/" aria-label="Studdy — página inicial">
          <Brand />
        </Link>
        <nav className="flex items-center gap-4 text-sm font-semibold">
          <Link to="/" className="text-muted-foreground hover:text-foreground">
            Como funciona
          </Link>
          {isAuthenticated && !isLoadingAuth ? (
            <Link to="/learn" className="text-marker-blue hover:underline">
              Meu quadro
            </Link>
          ) : (
            <Link to="/login" className="text-marker-blue hover:underline">
              Entrar
            </Link>
          )}
        </nav>
      </header>

      <main className="mx-auto max-w-5xl px-5 pb-20 pt-6">
        <div className="text-center">
          <h1 className="font-heading text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
            Escolha seu plano
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">
            Comece de graça e mude para o Pro quando quiser. Sem taxa de adesão, sem contrato de fidelidade.
          </p>

          <div className="mt-7 inline-flex rounded-full border border-border bg-card p-1 shadow-sm">
            <button
              type="button"
              onClick={() => setCycle("monthly")}
              className={cn(
                "rounded-full px-5 py-2 text-sm font-semibold transition-colors",
                cycle === "monthly" ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground",
              )}
            >
              Mensal
            </button>
            <button
              type="button"
              onClick={() => setCycle("yearly")}
              className={cn(
                "flex items-center gap-1.5 rounded-full px-5 py-2 text-sm font-semibold transition-colors",
                cycle === "yearly" ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground",
              )}
            >
              Anual
              <span className="rounded-full bg-marker-green/15 px-2 py-0.5 text-[11px] font-bold text-marker-green">
                −25%
              </span>
            </button>
          </div>
        </div>

        {isAuthenticated ? (
          <BillingStatus subscription={subscription} loading={subscriptionLoading} />
        ) : null}

        <div className="mx-auto mt-10 grid max-w-3xl gap-5 sm:grid-cols-2">
          {PLANS.map((plan) => (
            <PlanCard
              key={plan.id}
              plan={plan}
              billing={cycle}
              onSelect={handleSelect}
              busy={pending && plan.id === "pro"}
              freeTo={isAuthenticated ? "/learn" : "/register"}
            />
          ))}
        </div>

        <section className="mx-auto mt-16 max-w-3xl">
          <h2 className="font-heading text-2xl font-extrabold tracking-tight text-foreground">Perguntas frequentes</h2>
          <div className="mt-5 divide-y divide-border rounded-3xl border border-border bg-card">
            {FAQ.map((item) => (
              <div key={item.q} className="p-5 sm:p-6">
                <h3 className="font-heading text-base font-bold text-foreground">{item.q}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{item.a}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-5 py-7 text-sm text-muted-foreground sm:flex-row">
          <Brand />
          <nav className="flex flex-wrap items-center justify-center gap-4 font-medium">
            <Link to="/privacidade" className="hover:text-foreground">
              Privacidade
            </Link>
            <Link to="/termos" className="hover:text-foreground">
              Termos de uso
            </Link>
            <Link to="/" className="hover:text-foreground">
              Início
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}