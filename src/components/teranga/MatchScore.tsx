import { cn } from "@/lib/utils";

export function MatchScore({ score, className }: { score: number; className?: string }) {
  const tone = score >= 80 ? "text-primary" : score >= 65 ? "text-gold-foreground" : "text-sunset";
  const stroke = score >= 80 ? "var(--primary)" : score >= 65 ? "var(--gold)" : "var(--sunset)";
  const c = 2 * Math.PI * 18;
  return (
    <div
      className={cn("flex items-center gap-2", className)}
      aria-label={`Compatibilité ${score}%`}
    >
      <svg viewBox="0 0 44 44" className="h-11 w-11 -rotate-90">
        <circle cx="22" cy="22" r="18" fill="none" stroke="var(--muted)" strokeWidth="5" />
        <circle
          cx="22"
          cy="22"
          r="18"
          fill="none"
          stroke={stroke}
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - score / 100)}
        />
      </svg>
      <div className="leading-tight">
        <div className={cn("text-sm font-bold", tone)}>{score}%</div>
        <div className="text-[11px] text-muted-foreground">compatibilité</div>
      </div>
    </div>
  );
}
