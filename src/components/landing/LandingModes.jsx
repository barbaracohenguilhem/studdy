import { BookOpen, GraduationCap, PencilLine } from "lucide-react";

const MODES = [
  {
    icon: BookOpen,
    title: "Learn a topic",
    text: "Start from the one idea everything else hangs on, then build up with a worked example and something small to try.",
  },
  {
    icon: PencilLine,
    title: "Work your homework",
    text: "Paste the exact problem. Every line is checked before the next one, and the answer lands highlighted at the end.",
  },
  {
    icon: GraduationCap,
    title: "Prep for an exam",
    text: "Get the rule that actually gets tested, one representative question, and the trap students usually fall into.",
  },
];

export default function LandingModes() {
  return (
    <section className="border-y border-border bg-card/60">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:py-20">
        <h2 className="max-w-2xl font-heading text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
          One tutor, three ways to use it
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