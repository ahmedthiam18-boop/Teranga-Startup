import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { dateLabel, deadlineLabel } from "@/lib/public-opportunities";
import { publicDetailOptions } from "@/lib/public-opportunities.queries";
import { isRealOpportunityId } from "@/lib/opportunities";
import { OpportunityReadError } from "@/components/teranga/OpportunityReadError";
import { FavoriteButton } from "@/components/teranga/FavoriteButton";
import { ApplicationButton } from "@/components/teranga/ApplicationButton";
import { useEffect } from "react";
import { useServerFn } from "@tanstack/react-start";
import { recordTraffic } from "@/lib/insights/traffic.functions";

export const Route = createFileRoute("/opportunites/$id")({
  loader: async ({ context, params }) => {
    if (!isRealOpportunityId(params.id)) throw notFound();
    const opportunity = await context.queryClient.ensureQueryData(publicDetailOptions(params.id));
    if (!opportunity) throw notFound();
    return { title: opportunity.title, summary: opportunity.summary };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.title ?? "Opportunité introuvable"} — TERANGA STARTUP` },
      {
        name: "description",
        content: loaderData?.summary ?? "Consultez les opportunités publiées de TERANGA STARTUP.",
      },
      { property: "og:title", content: `${loaderData?.title ?? "Opportunité"} — TERANGA STARTUP` },
      {
        property: "og:description",
        content: loaderData?.summary ?? "Opportunités de l’écosystème entrepreneurial sénégalais.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: OpportunityDetail,
  pendingComponent: () => <p className="container-page py-12">Chargement de l’opportunité…</p>,
  errorComponent: OpportunityReadError,
  notFoundComponent: () => (
    <div className="container-page py-16">
      <h1 className="text-2xl">Opportunité introuvable ou non publiée</h1>
      <Button asChild variant="outline" className="mt-6">
        <Link to="/opportunites">Voir les opportunités</Link>
      </Button>
    </div>
  ),
});

function OpportunityDetail() {
  const { id } = Route.useParams();
  const { data: o } = useSuspenseQuery(publicDetailOptions(id));
  const record = useServerFn(recordTraffic);
  useEffect(() => {
    if (!o) return;
    window.__lovableEvents?.track?.("project.opportunity_viewed", {});
    void record({ data: { metric: "opportunity_views", opportunity: o.id } }).catch(
      () => undefined,
    );
  }, [o?.id, record]);
  if (!o) return null;
  return (
    <section className="container-page py-12">
      <Link to="/opportunites" className="inline-flex items-center gap-2 text-sm text-primary">
        <ArrowLeft className="size-4" />
        Retour aux opportunités
      </Link>
      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_320px]">
        <article className="min-w-0">
          <span className="rounded-md bg-secondary px-3 py-1 text-sm text-primary">{o.type}</span>
          <h1 className="mt-5 break-words text-3xl font-semibold text-primary-deep md:text-4xl">
            {o.title}
          </h1>
          <p className="mt-3 break-words text-lg text-muted-foreground">{o.organization}</p>
          <p className="mt-8 whitespace-pre-wrap break-words text-lg">{o.summary}</p>
          <h2 className="mt-10 text-xl font-semibold">Critères d’éligibilité</h2>
          {o.opportunity_criteria.length ? (
            <ol className="mt-4 list-decimal space-y-3 pl-5">
              {o.opportunity_criteria.map((c) => (
                <li key={c.id} className="break-words">
                  {c.label}
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-4 text-muted-foreground">
              Aucun critère renseigné. Consultez les conditions de l’organisme.
            </p>
          )}
        </article>
        <aside className="space-y-5 border-t pt-6 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
          <ApplicationButton opportunityId={o.id} />
          <FavoriteButton opportunityId={o.id} />
          <dl className="space-y-4 text-sm">
            {[
              ["Organisme", o.organization],
              ["Secteur", o.sector || "Non renseigné"],
              ["Région / pays", o.region],
              ["Montant", o.amount_text || "Non renseigné"],
              ["Date limite", dateLabel(o.deadline)],
              ["Date de vérification", dateLabel(o.verified_at)],
              ["Source", o.source || "Non renseignée"],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="mt-1 break-words font-medium">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="text-sm font-medium">{deadlineLabel(o.deadline)}</p>
          {o.official_url ? (
            <Button asChild className="w-full">
              <a href={o.official_url} target="_blank" rel="noopener noreferrer">
                Consulter le site officiel
                <ExternalLink className="size-4" />
              </a>
            </Button>
          ) : (
            <p className="text-sm text-muted-foreground">Lien officiel non renseigné.</p>
          )}
        </aside>
      </div>
    </section>
  );
}
