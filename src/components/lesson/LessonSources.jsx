import { useRef, useState } from "react";
import { base44 } from "@/api/base44Client";
import { toast } from "sonner";
import { Paperclip, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

const MAX_SOURCES = 4;

export default function LessonSources({ sources = [], onAdd }) {
  const inputRef = useRef(null);
  const [opening, setOpening] = useState("");
  const [uploading, setUploading] = useState(false);
  const full = sources.length >= MAX_SOURCES;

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

  const handleFiles = async (event) => {
    const files = Array.from(event.target.files || []).slice(0, MAX_SOURCES - sources.length);
    event.target.value = "";
    if (!files.length) return;
    setUploading(true);
    try {
      const uploaded = [];
      for (const file of files) {
        const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
        uploaded.push({ file_uri, name: file.name, mime: file.type });
      }
      await onAdd(uploaded);
    } catch {
      toast.error("That file couldn't be uploaded. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex shrink-0 items-center gap-2 overflow-x-auto border-b border-border bg-muted/40 px-3 py-1.5">
      <input
        ref={inputRef}
        type="file"
        multiple
        accept="image/*,.pdf,.txt,.csv"
        className="hidden"
        onChange={handleFiles}
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={uploading || full}
        className={cn(
          "flex shrink-0 items-center gap-1.5 rounded-full border border-dashed border-border bg-card px-2.5 py-1 text-xs font-semibold text-muted-foreground transition-colors hover:border-marker-blue/50 hover:text-foreground",
          (uploading || full) && "cursor-not-allowed opacity-50",
        )}
      >
        <Plus className="h-3 w-3" />
        {uploading ? "Uploading…" : full ? "4 files max" : "Attach file"}
      </button>

      {sources.length ? <Paperclip className="h-3 w-3 shrink-0 text-muted-foreground" /> : null}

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