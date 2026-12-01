import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { toast } from "sonner";
import { Paperclip } from "lucide-react";

export default function LessonSources({ sources }) {
  const [opening, setOpening] = useState("");

  if (!Array.isArray(sources) || sources.length === 0) return null;

  const open = async (source) => {
    setOpening(source.file_uri);
    try {
      const { signed_url } = await base44.integrations.Core.CreateFileSignedUrl({
        file_uri: source.file_uri,
      });
      window.open(signed_url, "_blank", "noopener");
    } catch {
      toast.error("That file couldn't be opened.");
    } finally {
      setOpening("");
    }
  };

  return (
    <div className="flex shrink-0 items-center gap-2 overflow-x-auto border-b border-border bg-muted/40 px-3 py-1.5">
      <Paperclip className="h-3 w-3 shrink-0 text-muted-foreground" />
      {sources.map((source) => (
        <button
          key={source.file_uri}
          type="button"
          onClick={() => open(source)}
          className="shrink-0 rounded-full bg-card px-2.5 py-1 text-xs font-medium text-ink-soft transition-colors hover:text-foreground"
        >
          {opening === source.file_uri ? "Opening…" : source.name}
        </button>
      ))}
    </div>
  );
}