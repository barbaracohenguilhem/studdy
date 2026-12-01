import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import Brand from "@/components/Brand";
import LandingHero from "@/components/landing/LandingHero";
import LandingModes from "@/components/landing/LandingModes";
import LandingHowItWorks from "@/components/landing/LandingHowItWorks";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/AuthContext";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Studdy — tutor de quadro branco com IA" },
      {
        name: "description",
        content:
          "Digite uma dúvida, cole a tarefa de casa ou anexe seu material: o tutor escreve cada passo no quadro e explica em português, no seu ritmo.",
      },
    ],
  }),
  component: LandingPage,
});

function LandingPage() {
  const { isAuthenticated, isLoadingAuth } = useAuth();
  const signedIn = !isLoadingAuth && isAuthenticated;

  return (
    <div className="min-h-[100dvh] bg-background">
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-5">
        <Link to="/" aria-label="Studdy — página inicial">
          <Brand />
        </Link>
        <nav className="flex items-center gap-2">
          <Link
            to="/planos"
            className="hidden px-2 text-sm font-semibold text-muted-foreground hover:text-foreground sm:block"
          >
            Planos
          </Link>
          {signedIn ? (
            <Button asChild size="sm" className="rounded-full font-semibold">
              <Link to="/learn">
                Meu quadro
                <ArrowRight className="ml-1 h-3.5 w-3.5" />
              </Link>
            </Button>
          ) : (
            <>
              <Button asChild size="sm" variant="ghost" className="rounded-full font-semibold">
                <Link to="/login">Entrar</Link>
              </Button>
              <Button asChild size="sm" className="rounded-full font-semibold">
                <Link to="/register">Começar grátis</Link>
              </Button>
            </>
          )}
        </nav>
      </header>

      <LandingHero signedIn={signedIn} />
      <LandingModes />
      <LandingHowItWorks />

      <section className="border-t border-border bg-card/60">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-5 py-16 text-center">
          <h2 className="max-w-xl font-heading text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            Traga a dúvida mais difícil para o quadro
          </h2>
          <p className="max-w-lg text-base leading-relaxed text-muted-foreground">
            Comece de graça. Toda matéria recebe o mesmo tratamento paciente, passo a passo, em português.
          </p>
          <Button
            asChild
            size="lg"
            className="mt-2 rounded-full bg-gradient-to-r from-marker-pink to-marker-blue px-6 text-base font-bold text-white shadow-md hover:opacity-95"
          >
            <Link to={signedIn ? "/learn" : "/register"}>
              {signedIn ? "Abrir meu quadro" : "Começar grátis"}
              <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
          <Link to="/planos" className="text-sm font-semibold text-marker-blue hover:underline">
            Ver os planos e preços
          </Link>
        </div>
      </section>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 py-8 sm:flex-row">
          <Brand />
          <nav className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm font-medium text-muted-foreground">
            <Link to="/planos" className="hover:text-foreground">
              Planos
            </Link>
            <Link to="/privacidade" className="hover:text-foreground">
              Privacidade
            </Link>
            <Link to="/termos" className="hover:text-foreground">
              Termos de uso
            </Link>
            <Link to="/login" className="hover:text-foreground">
              Entrar
            </Link>
          </nav>
        </div>
        <p className="mx-auto max-w-6xl px-5 pb-8 text-center text-xs text-muted-foreground sm:text-left">
          © 2026 Studdy. Feito para estudantes do ensino médio e da faculdade.
        </p>
      </footer>
    </div>
  );
}