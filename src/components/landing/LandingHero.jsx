import { Link } from "@tanstack/react-router";
import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import Whiteboard from "@/components/lesson/Whiteboard";
import { SAMPLE_BOARD } from "@/components/lesson/sampleBoard";

export default function LandingHero({ signedIn }) {
  return (
    <section className="mx-auto grid max-w-6xl gap-12 px-5 pb-16 pt-6 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:gap-14 lg:pb-24 lg:pt-10">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-semibold text-muted-foreground">
          <Sparkles className="h-3.5 w-3.5 text-marker-pink" />
          Tutor de quadro branco com IA, em português
        </span>

        <h1 className="mt-5 font-heading text-4xl font-extrabold leading-[1.06] tracking-tight text-foreground sm:text-5xl lg:text-6xl">
          Cada passo{" "}
          <span className="relative inline-block text-marker-blue">
            escrito no quadro
            <svg
              viewBox="0 0 260 12"
              className="absolute -bottom-1.5 left-0 h-3 w-full text-marker-pink"
              fill="none"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M2 8c50-6 100-6 148-2 48 4 78 3 108-3"
                stroke="currentColor"
                strokeWidth="4"
                strokeLinecap="round"
              />
            </svg>
          </span>
          , não só a resposta.
        </h1>

        <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          Digite uma dúvida, cole a tarefa de casa ou anexe a foto do exercício. O tutor resolve no quadro, explica
          cada passagem em linguagem simples e desenha o gráfico quando a imagem explica mais rápido que o texto.
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          {signedIn ? (
            <Button
              asChild
              size="lg"
              className="rounded-full bg-gradient-to-r from-marker-pink to-marker-blue px-6 text-base font-bold text-white shadow-md hover:opacity-95"
            >
              <Link to="/learn">
                Abrir meu quadro
                <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          ) : (
            <>
              <Button
                asChild
                size="lg"
                className="rounded-full bg-gradient-to-r from-marker-pink to-marker-blue px-6 text-base font-bold text-white shadow-md hover:opacity-95"
              >
                <Link to="/register">
                  Começar grátis
                  <ArrowRight className="ml-1 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="rounded-full px-6 text-base font-semibold">
                <Link to="/login">Já tenho conta</Link>
              </Button>
            </>
          )}
        </div>

        <p className="mt-4 text-sm text-muted-foreground">
          Matéria nova, tarefa de casa e revisão de prova. Primeiro quadro em segundos, sem instalar nada.
        </p>
      </div>

      <div className="relative">
        <div className="absolute -inset-4 rounded-[2.25rem] bg-gradient-to-br from-marker-blue/20 via-transparent to-marker-pink/25 blur-2xl" />
        <div className="relative overflow-hidden rounded-[1.75rem] border border-border bg-card shadow-2xl shadow-ink/10">
          <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
              Quadro de exemplo
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-marker-pink/60" />
              <span className="h-2 w-2 rounded-full bg-marker-blue/60" />
              <span className="h-2 w-2 rounded-full bg-marker-green/60" />
            </span>
          </div>
          <Whiteboard items={SAMPLE_BOARD} className="h-[430px] sm:h-[480px]" />
        </div>
      </div>
    </section>
  );
}