import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const SUGGESTIONS = ["Financement", "Appel à projets", "Formation", "Investisseur", "Incubateur"];

export function SearchBar({
  defaultValue = "",
  className,
  showSuggestions = true,
}: {
  defaultValue?: string;
  className?: string;
  showSuggestions?: boolean;
}) {
  const [q, setQ] = useState(defaultValue);
  const navigate = useNavigate();
  const go = (value: string) =>
    navigate({ to: "/opportunites", search: value ? { q: value } : {} });

  return (
    <div className={className}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          go(q.trim());
        }}
        className="flex items-center gap-2 rounded-full border bg-card p-1.5 pl-5 shadow-elegant"
      >
        <Search className="h-5 w-5 shrink-0 text-muted-foreground" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Que recherchez-vous ?"
          aria-label="Que recherchez-vous ?"
          className="min-w-0 flex-1 bg-transparent py-2 text-base text-foreground outline-none placeholder:text-muted-foreground"
        />
        <Button type="submit" size="lg" className="h-11 px-5">
          Rechercher
        </Button>
      </form>
      {showSuggestions && (
        <div className="mt-4 flex flex-wrap gap-2">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => go(s)}
              className={cn(
                "rounded-full border border-primary-foreground/25 bg-primary-foreground/10 px-3.5 py-1.5 text-xs font-medium text-primary-foreground backdrop-blur transition hover:bg-primary-foreground/20",
              )}
            >
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
