import { FileText, LineChart, Mic } from "lucide-react";

const STEPS = [
  {
    n: "1",
    title: "Say what you're studying",
    text: "A question in your own words, a photo of the worksheet, or the notes your teacher handed out.",
  },
  {
    n: "2",
    title: "Watch the board fill in",
    text: "Steps appear one at a time, numbered and in order, with the formulas called out and diagrams where they help.",
  },
  {
    n: "3",
    title: "Ask until it clicks",
    text: "Stuck? Type it or talk out loud. Your tutor gives a smaller step or a hint instead of repeating itself.",
  },
];

const EXTRAS = [
  { icon: Mic, label: "Talk to your tutor out loud" },
  { icon: FileText, label: "Attach PDFs and photos of your work" },
  { icon: LineChart, label: "Graphs, number lines and diagrams" },
];

export default function LandingHowItWorks() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-16 sm:py-24">
      <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <div>
          <h2 className="font-heading text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            From stuck to sorted, in three moves
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            No lesson planning and no blank page. You bring the question, your tutor brings the method.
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