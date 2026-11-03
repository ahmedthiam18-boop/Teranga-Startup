import { Link } from "@tanstack/react-router";
import { ArrowUpRight, CalendarDays, MapPin } from "lucide-react";
import { dateLabel, deadlineLabel, type PublicOpportunity } from "@/lib/public-opportunities";
import { FavoriteButton } from "./FavoriteButton";

export function PublishedOpportunityCard({ opportunity: o }: { opportunity: PublicOpportunity }) {
  return (
    <article className="flex min-w-0 flex-col rounded-lg border bg-card shadow-soft">
      <Link
        to="/opportunites/$id"
        params={{ id: o.id }}
        className="group flex flex-1 flex-col p-6 transition hover:text-primary"
      >
        <span className="self-start rounded-md bg-secondary px-3 py-1 text-xs font-semibold text-primary">
          {o.type}
        </span>
        <h2 className="mt-4 break-words text-lg font-semibold">{o.title}</h2>
        <p className="mt-1 break-words text-sm text-muted-foreground">{o.organization}</p>
        <p className="mt-4 line-clamp-3 break-words text-sm">{o.summary}</p>
        <div className="mt-4 space-y-2 text-xs text-muted-foreground">
          <p className="flex min-w-0 items-center gap-2">
            <MapPin className="size-4 shrink-0" />
            <span className="min-w-0 break-words">
              {o.region}
              {o.sector ? ` · ${o.sector}` : ""}
            </span>
          </p>
          <p className="flex items-center gap-2">
            <CalendarDays className="size-4 shrink-0" />
            Date limite : {dateLabel(o.deadline)}
          </p>
          <p
            className={
              o.deadline && o.deadline < new Date().toISOString().slice(0, 10)
                ? "text-destructive"
                : ""
            }
          >
            {deadlineLabel(o.deadline)}
          </p>
        </div>
        <div className="mt-auto flex items-center justify-between gap-3 border-t pt-4 text-xs text-muted-foreground">
          <span className="mt-4">Vérification : {dateLabel(o.verified_at)}</span>
          <ArrowUpRight className="mt-4 size-5 shrink-0 text-primary" />
        </div>
      </Link>
      <div className="px-6 pb-6">
        <FavoriteButton opportunityId={o.id} />
      </div>
    </article>
  );
}
