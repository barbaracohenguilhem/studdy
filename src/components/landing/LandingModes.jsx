import { BookOpen, GraduationCap, PencilLine } from "lucide-react";

const MODES = [
  {
    icon: BookOpen,
    title: "Aprender uma matéria",
    text: "Começa pela ideia que sustenta todo o resto, com um exemplo resolvido e algo pequeno para você tentar.",
  },
  {
    icon: PencilLine,
    title: "Resolver a tarefa",
    text: "Cole o enunciado exato. Cada linha é conferida antes da próxima, e a resposta aparece destacada no fim.",
  },
  {
    icon: GraduationCap,
    title: "Revisar para a prova",
    text: "A regra que costuma cair, uma questão representativa e a pegadinha em que a maioria dos alunos tropeça.",
  },
];

export default function LandingModes() {
  return (
    <section className="border-y border-border bg-card/60">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:py-20">
        <h2 className="max-w-2xl font-heading text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
          Um tutor, três jeitos de usar
        </h2>
        <div className="mt-9 grid gap-5 sm:grid-cols-3">
          {MODES.map((mode) => {
            const Icon = mode.icon;
            return (
              <div key={mode.title} className="rounded-3xl border border-border bg-card p-6 shadow-sm">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-marker-blue/15 to-marker-pink/20">
                  <Icon className="h-5 w-5 text-marker-blue" strokeWidth={2.2} />
                </span>
                <h3 className="mt-4 font-heading text-lg font-bold text-foreground">{mode.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{mode.text}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}