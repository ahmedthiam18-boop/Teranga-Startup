import { Link } from "@tanstack/react-router";
import { MapPin, Users } from "lucide-react";
import type { Startup } from "@/lib/demo-data";
import { DemoDataBadge } from "./DemoDataBadge";

export function StartupCard({ startup: s }: { startup: Startup }) {
  return (
    <Link
      to="/startups/$id"
      params={{ id: s.id }}
      className="group flex flex-col rounded-3xl border bg-card p-6 shadow-soft transition hover:-translate-y-1 hover:shadow-elegant"
    >
      <div className="flex items-start justify-between">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-hero font-display text-xl font-bold text-primary-foreground">
          {s.name.charAt(0)}
        </div>
        {s.isDemo && <DemoDataBadge />}
      </div>
      <h3 className="mt-4 text-lg font-semibold">{s.name}</h3>
      <p className="text-sm text-muted-foreground">{s.tagline}</p>
      <div className="mt-4 flex flex-wrap gap-2 text-xs">
        <span className="rounded-full bg-secondary px-2.5 py-1 font-medium text-primary">
          {s.sector}
        </span>
        <span className="rounded-full bg-gold-soft px-2.5 py-1 font-medium text-gold-foreground">
          {s.stage}
        </span>
      </div>
      <div className="mt-4 flex gap-4 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <MapPin className="h-3.5 w-3.5" />
          {s.city}
        </span>
        <span className="inline-flex items-center gap-1">
          <Users className="h-3.5 w-3.5" />
          {s.team} pers.
        </span>
      </div>
    </Link>
  );
}
