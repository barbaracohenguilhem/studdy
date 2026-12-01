import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowRight, BookOpen, GraduationCap, PencilLine, Sparkles } from "lucide-react";
import Brand from "@/components/Brand";
import UserMenu from "@/components/UserMenu";
import Whiteboard from "@/components/lesson/Whiteboard";
import SourcePicker from "@/components/lesson/SourcePicker";
import { SAMPLE_BOARD } from "@/components/lesson/sampleBoard";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { startLesson } from "@/lib/server-fns";
import { getBilling } from "@/lib/billing-fns";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authed/learn")({
  component: Home,
});

const MODES = [
  {
    id: "topic",
    label: "Topic",
    icon: BookOpen,
    placeholder:
      "What topic would you like to learn?\n(e.g. “Teach me photosynthesis” or “Explain quadratic equations”)",
  },
  {
    id: "homework",
    label: "Homework",
    icon: PencilLine,
    placeholder: "Paste your homework problem here, or describe it in your own words.",
  },
  {
    id: "exam",
    label: "Exam prep",
    icon: GraduationCap,
    placeholder: "What are you reviewing for? Paste your topics, notes or study guide.",
  },
];

const SUGGESTIONS = [
  "Solve 2x² − 7x + 3 = 0 step by step",
  "Explain photosynthesis like I'm 15",
  "Quiz me on the causes of World War I",
];

function Home() {
  const { user } = Route.useRouteContext();
  const navigate = useNavigate();
  const startLessonFn = useServerFn(startLesson);
  const billingFn = useServerFn(getBilling);

  const { data: subscription } = useQuery({
    queryKey: ["billing"],
    queryFn: () => billingFn(),
    enabled: Boolean(user),
    retry: false,
  });
  const isPro = subscription?.plan === "pro";
  const outOfLessons = Boolean(subscription) && !isPro && subscription.lessonsLeft === 0;

  const [mode, setMode] = useState("topic");
  const [prompt, setPrompt] = useState("");
  const [sources, setSources] = useState([]);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState("");

  const firstName = (user?.full_name || "").split(" ")[0];
  const activeMode = MODES.find((m) => m.id === mode) ?? MODES[0];
  const canStart = prompt.trim().length > 0 || sources.length > 0;

  const handleStart = async () => {
    if (outOfLessons) return;
    if (!canStart || starting) {
      if (!canStart) setError("Tell your tutor what to teach you, or add a source file first.");
      return;
    }
    setStarting(true);
    setError("");
    try {
      const { lessonId } = await startLessonFn({ data: { prompt: prompt.trim(), mode, sources } });
      navigate({ to: "/lesson/$lessonId", params: { lessonId } });
    } catch {
      setError("The tutor couldn't start the lesson. Please try again.");
      setStarting(false);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-background">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <Brand />
        <div className="flex items-center gap-2">
          {subscription ? (
            isPro ? (
              <span className="rounded-full bg-marker-pink/15 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-marker-pink">
                Pro
              </span>
            ) : (
              <span className="rounded-full border border-border bg-card px-2.5 py-1 text-[11px] font-semibold text-muted-foreground">
                {subscription.lessonsUsed}/{subscription.lessonLimit} free lessons
              </span>
            )
          ) : null}
          <UserMenu />
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 pb-20">
        <div className="grid gap-12 pt-4 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:gap-14 lg:pt-8">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-semibold text-muted-foreground">
              <Sparkles className="h-3.5 w-3.5 text-marker-pink" />
              AI whiteboard tutor
            </span>

            <h1 className="mt-4 font-heading text-4xl font-extrabold leading-[1.08] tracking-tight text-foreground sm:text-5xl">
              What do you want to{" "}
              <span className="relative inline-block text-marker-blue">
                learn
                <svg
                  viewBox="0 0 120 12"
                  className="absolute -bottom-1 left-0 h-2.5 w-full text-marker-pink"
                  fill="none"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    d="M2 8c22-6 44-6 66-2 20 4 34 3 50-3"
                    stroke="currentColor"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              {firstName ? `, ${firstName}` : ""}?
            </h1>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg">
              Built for school and college students. Type a question or paste your homework, and your tutor
              writes every step on the whiteboard while explaining it in the chat, at your pace.
            </p>

            <div className="mt-7 rounded-3xl border border-border bg-card p-2 shadow-xl shadow-ink/[0.06]">
              <Textarea
                value={prompt}
                onChange={(e) => {
                  setPrompt(e.target.value);
                  if (error) setError("");
                }}
                placeholder={activeMode.placeholder}
                rows={4}
                disabled={starting}
                className="resize-none rounded-2xl border-0 bg-transparent px-3 py-3 text-base shadow-none focus-visible:ring-0"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleStart();
                  }
                }}
              />

              <SourcePicker sources={sources} onChange={setSources} disabled={starting} />

              <div className="flex flex-col gap-2 border-t border-border/70 px-1 pb-1 pt-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap gap-1.5">
                  {MODES.map((m) => {
                    const Icon = m.icon;
                    const active = m.id === mode;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setMode(m.id)}
                        className={cn(
                          "flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold transition-colors",
                          active
                            ? "bg-foreground text-background"
                            : "bg-muted text-muted-foreground hover:bg-secondary hover:text-foreground",
                        )}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        {m.label}
                      </button>
                    );
                  })}
                </div>

                <Button
                  onClick={handleStart}
                  disabled={starting || outOfLessons}
                  size="lg"
                  className="rounded-full bg-gradient-to-r from-marker-pink to-marker-blue px-5 text-base font-bold text-white shadow-md hover:opacity-95"
                >
                  {starting ? "Preparing board…" : "Start lesson"}
                  {!starting && <ArrowRight className="ml-1 h-4 w-4" />}
                </Button>
              </div>
            </div>

            {error && <p className="mt-2 pl-2 text-sm font-medium text-destructive">{error}</p>}

            {outOfLessons && (
              <div className="mt-4 rounded-2xl border border-marker-pink/30 bg-marker-pink/[0.06] p-4">
                <p className="text-sm font-bold text-foreground">
                  You've used your {subscription.lessonLimit} free lessons this month.
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Go Pro for unlimited lessons, live voice tutoring and file uploads.
                </p>
                <Button asChild size="sm" className="mt-3 rounded-full font-semibold">
                  <Link to="/planos">See plans</Link>
                </Button>
              </div>
            )}

            <div className="mt-5 flex flex-wrap gap-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setPrompt(s)}
                  className="rounded-full border border-border bg-card px-3.5 py-2 text-left text-sm font-medium text-ink-soft transition-colors hover:border-marker-blue/40 hover:text-foreground"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-4 rounded-[2.25rem] bg-gradient-to-br from-marker-blue/20 via-transparent to-marker-pink/25 blur-2xl" />
            <div className="relative overflow-hidden rounded-[1.75rem] border border-border bg-card shadow-2xl shadow-ink/10">
              <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
                <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                  Sample board
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-marker-pink/60" />
                  <span className="h-2 w-2 rounded-full bg-marker-blue/60" />
                  <span className="h-2 w-2 rounded-full bg-marker-green/60" />
                </span>
              </div>
              <Whiteboard items={SAMPLE_BOARD} className="h-[430px] sm:h-[470px]" />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}