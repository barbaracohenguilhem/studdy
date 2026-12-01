import { useRef, useState } from "react";
import { base44 } from "@/api/base44Client";
import { toast } from "sonner";
import { Paperclip, X } from "lucide-react";
import { cn } from "@/lib/utils";

const MAX_SOURCES = 4;

export default function SourcePicker({ sources, onChange, disabled }) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);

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
      onChange([...sources, ...uploaded]);
    } catch {
      toast.error("That file couldn't be uploaded. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  const remove = (fileUri) => onChange(sources.filter((source) => source.file_uri !== fileUri));
  const busy = disabled || uploading;
  const full = sources.length >= MAX_SOURCES;

  return (
    <div className="flex flex-wrap items-center gap-2 px-2 pb-2 pt-1">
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
        disabled={busy || full}
        className={cn(
          "flex items-center gap-1.5 rounded-full border border-dashed border-border px-3 py-1.5 text-sm font-semibold text-muted-foreground transition-colors hover:border-marker-blue/50 hover:text-foreground",
          (busy || full) && "cursor-not-allowed opacity-50",
        )}
      >
        <Paperclip className="h-3.5 w-3.5" />
        {uploading ? "Uploading…" : "Add sources"}
      </button>

      {sources.map((source) => (
        <span
          key={source.file_uri}
          className="flex max-w-[200px] items-center gap-1 rounded-full bg-muted px-2.5 py-1.5 text-xs font-medium text-ink-soft"
        >
          <span className="truncate">{source.name}</span>
          <button
            type="button"
            onClick={() => remove(source.file_uri)}
            disabled={disabled}
            aria-label={`Remove ${source.name}`}
            className="shrink-0 text-muted-foreground transition-colors hover:text-destructive disabled:opacity-50"
          >
            <X className="h-3 w-3" />
          </button>
        </span>
      ))}
    </div>
  );
}