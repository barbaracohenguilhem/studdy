import { FileText, LineChart, Mic } from "lucide-react";

const STEPS = [
  {
    n: "1",
    title: "Diga o que está estudando",
    text: "Uma pergunta com suas palavras, a foto da lista de exercícios ou o resumo que o professor passou.",
  },
  {
    n: "2",
    title: "Veja o quadro se completar",
    text: "Os passos aparecem um de cada vez, numerados e em ordem, com as fórmulas destacadas e diagramas quando ajudam.",
  },
  {
    n: "3",
    title: "Pergunte até entender",
    text: "Travou? Escreva ou fale em voz alta. O tutor dá um passo menor ou uma dica, em vez de repetir a mesma frase.",
  },
];

const EXTRAS = [
  { icon: Mic, label: "Converse com o tutor em voz alta" },
  { icon: FileText, label: "Anexe PDFs e fotos do seu material" },
  { icon: LineChart, label: "Gráficos, retas numéricas e diagramas" },
];

export default function LandingHowItWorks() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-16 sm:py-24">
      <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <div>
          <h2 className="font-heading text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            Do travado ao resolvido, em três passos
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            Sem plano de estudo e sem página em branco. Você traz a dúvida, o tutor traz o método.
          </p>
          <ul className="mt-7 space-y-3">
            {EXTRAS.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.label} className="flex items-center gap-3 text-sm font-medium text-ink-soft">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-card">
                    <Icon className="h-4 w-4 text-marker-pink" strokeWidth={2.2} />
                  </span>
                  {item.label}
                </li>
              );
            })}
          </ul>
        </div>

        <ol className="space-y-4">
          {STEPS.map((step) => (
            <li key={step.n} className="flex gap-4 rounded-3xl border border-border bg-card p-5 shadow-sm sm:p-6">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-ink/20 font-display text-2xl font-bold leading-none text-ink">
                {step.n}
              </span>
              <div>
                <h3 className="font-heading text-lg font-bold text-foreground">{step.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}