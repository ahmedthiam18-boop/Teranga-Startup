import { FlaskConical } from "lucide-react";
import { cn } from "@/lib/utils";

export function DemoDataBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border border-sunset/30 bg-sunset-soft px-2.5 py-0.5 text-[11px] font-semibold text-sunset",
        className,
      )}
      title="Contenu fictif à but d'illustration"
    >
      <FlaskConical className="h-3 w-3" /> Donnée de démonstration
    </span>
  );
}
