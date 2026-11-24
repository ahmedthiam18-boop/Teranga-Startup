import { Link } from "@tanstack/react-router";
import { CalendarDays, MapPin, ArrowUpRight } from "lucide-react";
import { getStatus, type Opportunity } from "@/lib/demo-data";
import { StatusBadge } from "./StatusBadge";
import { DemoDataBadge } from "./DemoDataBadge";
import { MatchScore } from "./MatchScore";

const typeStyle: Record<string, string> = {
  Financement: "bg-secondary text-primary",
  "Appel à projets": "bg-gold-soft text-gold-foreground",
  Formation: "bg-accent text-accent-foreground",
  Concours: "bg-sunset-soft text-sunset",
  Incubation: "bg-secondary text-primary-deep",
  Accompagnement: "bg-gold-soft text-gold-foreground",
};

export function OpportunityCard({ opportunity: o }: { opportunity: Opportunity }) {
  return (
    <Link
      // Demo fiches have no detail page (demo data must never pass as real).
      {...(o.isDemo
        ? { to: "/opportunites" as const }
        : { to: "/opportunites/$id" as const, params: { id: o.id } })}
      className="group flex flex-col rounded-3xl border bg-card p-6 shadow-soft transition hover:-translate-y-1 hover:shadow-elegant"
    >
      <div className="flex items-start justify-between gap-3">
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${typeStyle[o.type]}`}>
          {o.type}
        </span>
        {o.isDemo && <DemoDataBadge />}
      </div>
      <h3 className="mt-4 text-lg font-semibold leading-snug">{o.title}</h3>
      <p className="mt-1 text-sm text-muted-foreground">{o.organization}</p>
      <div className="mt-3">
        <StatusBadge status={getStatus(o.deadline)} />
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Condition clé : {o.eligibility[0]}</p>
      <p className="mt-3 line-clamp-2 text-sm text-foreground/80">{o.summary}</p>
      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <MapPin className="h-3.5 w-3.5" />
          {o.region}
        </span>
        <span className="inline-flex items-center gap-1">
          <CalendarDays className="h-3.5 w-3.5" />
          Clôture {new Date(o.deadline).toLocaleDateString("fr-FR")}
        </span>
      </div>
      <div className="mt-5 flex items-center justify-between border-t pt-4">
        <MatchScore score={o.matchScore} />
        <ArrowUpRight className="h-5 w-5 text-primary transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </div>
    </Link>
  );
}
