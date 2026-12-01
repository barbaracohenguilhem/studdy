import { Link } from "@tanstack/react-router";
import Brand from "@/components/Brand";
import { LEGAL } from "@/lib/legal";

export default function LegalPage({ title, children }) {
  return (
    <div className="min-h-[100dvh] bg-background">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-5 py-4">
          <Link to="/" aria-label="Studdy — página inicial">
            <Brand />
          </Link>
          <Link to="/" className="text-sm font-semibold text-muted-foreground hover:text-foreground">
            Voltar ao site
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-5 py-12">
        <h1 className="font-heading text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">{title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">Última atualização: {LEGAL.updated}</p>

        <div className="mt-9 space-y-8 text-[15px] leading-relaxed text-ink-soft">{children}</div>

        <div className="mt-12 rounded-2xl border border-border bg-card p-5 text-sm leading-relaxed text-muted-foreground">
          Dúvidas sobre este documento? Fale com a gente em{" "}
          <span className="font-semibold text-foreground">{LEGAL.email}</span>.
        </div>

        <nav className="mt-8 flex flex-wrap gap-4 text-sm font-semibold">
          <Link to="/privacidade" className="text-marker-blue hover:underline">
            Política de Privacidade
          </Link>
          <Link to="/termos" className="text-marker-blue hover:underline">
            Termos de uso
          </Link>
          <Link to="/planos" className="text-marker-blue hover:underline">
            Planos
          </Link>
        </nav>
      </main>
    </div>
  );
}

export function LegalSection({ id, title, children }) {
  return (
    <section id={id} className="scroll-mt-24 space-y-2">
      <h2 className="font-heading text-lg font-bold text-foreground">{title}</h2>
      {children}
    </section>
  );
}