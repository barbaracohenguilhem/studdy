import { useEffect, useState } from "react";
import { createFileRoute, notFound, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, Square } from "lucide-react";
import { toast } from "sonner";
import Brand from "@/components/Brand";
import Whiteboard from "@/components/lesson/Whiteboard";
import ChatPanel from "@/components/lesson/ChatPanel";
import LessonSources from "@/components/lesson/LessonSources";
import VoiceTutor from "@/components/lesson/VoiceTutor";
import { Button } from "@/components/ui/button";
import { base44 } from "@/api/base44Client";
import { addLessonSources, getLesson, replyToLesson } from "@/lib/server-fns";

const MODE_LABELS = { topic: "Topic", homework: "Homework", exam: "Exam prep" };

export const Route = createFileRoute("/_authed/lesson/$lessonId")({
  loader: async ({ params }) => {
    try {
      return await getLesson({ data: { lessonId: params.lessonId } });
    } catch (error) {
      const missing = error?.status === 404 || /not found/i.test(error?.message || "");
      if (missing) throw notFound();
      throw error;
    }
  },
  component: LessonPage,
});

function LessonPage() {
  const { lesson, turns: initialTurns } = Route.useLoaderData();
  const navigate = useNavigate();
  const replyFn = useServerFn(replyToLesson);
  const addSourcesFn = useServerFn(addLessonSources);

  const [turns, setTurns] = useState(initialTurns);
  const [sources, setSources] = useState(lesson.sources || []);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    base44.analytics.track({ eventName: "lesson_started", properties: { mode: lesson.mode || "topic" } });
  }, [lesson.id]);

  useEffect(() => {
    return base44.entities.LessonTurn.subscribe((event) => {
      const turn = event?.data;
      if (event?.type !== "create" || !turn || turn.lesson_id !== lesson.id) return;
      setTurns((prev) => (prev.some((item) => item.id === turn.id) ? prev : [...prev, turn]));
    });
  }, [lesson.id]);

  const boardItems = turns
    .filter((turn) => turn.role === "tutor")
    .flatMap((turn) => (Array.isArray(turn.items) ? turn.items : []));

  const handleAddSources = async (uploaded) => {
    try {
      const { sources: next } = await addSourcesFn({ data: { lessonId: lesson.id, sources: uploaded } });
      setSources(next);
      toast.success("Attached. Your tutor will read it from now on.");
    } catch {
      toast.error("That file couldn't be attached to this lesson.");
    }
  };

  const handleSend = async (message) => {
    if (sending) return;
    setSending(true);
    const optimistic = { id: `local-${Date.now()}`, role: "student", say: message, items: [] };
    setTurns((prev) => [...prev, optimistic]);
    try {
      const { turn } = await replyFn({ data: { lessonId: lesson.id, message } });
      setTurns((prev) => [...prev, turn]);
    } catch {
      toast.error("Your tutor couldn't answer that. Please try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex h-[100dvh] flex-col overflow-hidden bg-background">
      <header className="flex shrink-0 items-center justify-between gap-3 border-b border-border bg-card px-3 py-2.5 sm:px-4">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <Button
            variant="ghost"
            size="icon"
            className="shrink-0 rounded-full"
            onClick={() => navigate({ to: "/learn" })}
            aria-label="Back to my whiteboard"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <Brand className="hidden shrink-0 sm:flex" />
          <div className="min-w-0">
            <p className="truncate text-sm font-bold leading-tight text-foreground">{lesson.title}</p>
            <p className="truncate text-xs text-muted-foreground">
              {MODE_LABELS[lesson.mode] || "Topic"} · live lesson
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="shrink-0 rounded-full"
          onClick={() => navigate({ to: "/learn" })}
        >
          <Square className="mr-1.5 h-3 w-3" />
          End lesson
        </Button>
      </header>

      <LessonSources sources={sources} onAdd={handleAddSources} />

      <main className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <div className="h-[44vh] shrink-0 lg:h-auto lg:min-h-0 lg:flex-1">
          <Whiteboard items={boardItems} emptyHint="Your tutor is warming up the markers…" />
        </div>
        <div className="flex min-h-0 flex-1 flex-col border-t border-border lg:w-[400px] lg:flex-none lg:border-l lg:border-t-0">
          <VoiceTutor lessonId={lesson.id} />
          <ChatPanel turns={turns} sending={sending} onSend={handleSend} className="min-h-0 flex-1" />
        </div>
      </main>
    </div>
  );
}