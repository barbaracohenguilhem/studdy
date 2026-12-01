import { AudioLines, Mic, MicOff, PhoneOff, Volume2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import useLiveTutor from "@/hooks/useLiveTutor";

export default function VoiceTutor({ lessonId }) {
  const {
    status,
    error,
    muted,
    studentLine,
    tutorLine,
    needsTap,
    audioRef,
    start,
    hangUp,
    toggleMute,
    resumeAudio,
  } = useLiveTutor({ lessonId });

  const live = status === "live";
  const connecting = status === "connecting";

  return (
    <div className="shrink-0 border-b border-border bg-card px-3 py-3 sm:px-4">
      <audio ref={audioRef} autoPlay playsInline className="hidden" />
      <div className="flex items-center gap-2.5">
        <span
          className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-full",
            live ? "bg-marker-pink/15 text-marker-pink" : "bg-secondary text-muted-foreground",
          )}
        >
          <AudioLines className={cn("h-4 w-4", live && "animate-pulse")} />
        </span>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-foreground">
            {live ? "Sage is listening" : connecting ? "Connecting Sage…" : "Talk to Sage live"}
          </p>
          <p className="truncate text-xs text-muted-foreground">
            {live
              ? tutorLine || "Speak in any language. Ask anything."
              : "Speak out loud in any language. Sage answers and writes the steps."}
          </p>
        </div>

        {live ? (
          <div className="flex shrink-0 items-center gap-1.5">
            <Button
              variant="outline"
              size="icon"
              className="rounded-full"
              onClick={toggleMute}
              aria-label={muted ? "Unmute microphone" : "Mute microphone"}
            >
              {muted ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            </Button>
            <Button size="sm" className="rounded-full" onClick={hangUp}>
              <PhoneOff className="mr-1.5 h-3.5 w-3.5" />
              End
            </Button>
          </div>
        ) : (
          <Button size="sm" className="shrink-0 rounded-full" onClick={start} disabled={connecting}>
            <Mic className="mr-1.5 h-3.5 w-3.5" />
            {connecting ? "Connecting" : "Start"}
          </Button>
        )}
      </div>

      {live && studentLine ? (
        <p className="mt-2 truncate text-xs text-muted-foreground">You: {studentLine}</p>
      ) : null}

      {needsTap ? (
        <button
          type="button"
          onClick={resumeAudio}
          className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-primary"
        >
          <Volume2 className="h-3.5 w-3.5" />
          Tap to turn Sage's sound on
        </button>
      ) : null}

      {error ? <p className="mt-2 text-xs font-medium text-destructive">{error}</p> : null}
    </div>
  );
}