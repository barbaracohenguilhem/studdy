import { cn } from "@/lib/utils";
import { PenLine } from "lucide-react";

export default function Brand({ className }) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-marker-pink to-marker-blue text-white shadow-sm">
        <PenLine className="h-4 w-4" strokeWidth={2.4} />
      </span>
      <span className="font-heading text-lg font-extrabold tracking-tight text-foreground">Tutorly</span>
    </div>
  );
}