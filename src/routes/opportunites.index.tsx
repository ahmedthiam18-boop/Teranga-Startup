import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { PageHeader } from "@/components/teranga/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/teranga/EmptyState";
import { PublishedOpportunityCard } from "@/components/teranga/PublishedOpportunityCard";
import { OPPORTUNITY_TYPES } from "@/lib/opportunities-admin/schema";
import {
  parsePublicSearch,
  opportunityEmptyTitle,
  PUBLIC_PAGE_SIZE,
} from "@/lib/public-opportunities";
import { publicListOptions } from "@/lib/public-opportunities.queries";
import { OpportunityReadError } from "@/components/teranga/OpportunityReadError";

export const Route = createFileRoute("/opportunites/")({
  validateSearch: parsePublicSearch,
  loaderDeps: ({ search }) => search,
  loader: async ({ context, deps }) => {
    await context.queryClient.ensureQueryData(publicListOptions(deps));
  },
  head: () => ({
    meta: [
      { title: "Opportunités publiées — TERANGA STARTUP" },
      {
        name: "description",
        content:
          "Consultez les financements, formations et programmes publiés avec leurs sources et dates de vérification.",
      },
      { property: "og:title", content: "Opportunités publiées — TERANGA STARTUP" },
      {
        property: "og:description",
        content:
          "Les opportunités de l’écosystème entrepreneurial sénégalais, avec leurs conditions et sources.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: OpportunitiesPage,
  pendingComponent: () => <p className="container-page py-12">Chargement des opportunités…</p>,
  errorComponent: OpportunityReadError,
  notFoundComponent: () => <p className="container-page py-12">Page introuvable.</p>,
});

function OpportunitiesPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data } = useSuspenseQuery(publicListOptions(search));
  const filtered = Boolean(search.q || search.type || search.region);
  const page = search.page ?? 1;
  return (
    <>
      <PageHeader
        eyebrow="Opportunités"
        title="Financements, appels à projets et programmes"
        description="Informer. Former. Orienter. Connecter."
      />
      <section className="container-page space-y-6 py-12">
        <form
          key={JSON.stringify(search)}
          className="flex flex-wrap items-end gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            const values = new FormData(event.currentTarget);
            void navigate({ search: parsePublicSearch(Object.fromEntries(values)) });
          }}
        >
          <label className="w-full min-w-0 space-y-2 text-sm sm:w-auto sm:flex-1">
            Recherche
            <Input name="q" defaultValue={search.q} placeholder="Titre, organisme, secteur…" />
          </label>
          <label className="space-y-2 text-sm">
            Type
            <select
              name="type"
              defaultValue={search.type ?? ""}
              className="h-10 max-w-full rounded-md border bg-background px-3"
            >
              <option value="">Tous les types</option>
              {OPPORTUNITY_TYPES.map((type) => (
                <option key={type}>{type}</option>
              ))}
            </select>
          </label>
          <label className="space-y-2 text-sm">
            Région / pays
            <Input name="region" defaultValue={search.region} placeholder="Sénégal" />
          </label>
          <Button type="submit">Rechercher</Button>
          {filtered && (
            <Button asChild variant="outline">
              <Link to="/opportunites" search={{}}>
                Réinitialiser
              </Link>
            </Button>
          )}
        </form>
        {data.items.length ? (
          <>
            <p className="text-sm text-muted-foreground">{data.total} opportunité(s) publiée(s)</p>
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {data.items.map((o) => (
                <PublishedOpportunityCard key={o.id} opportunity={o} />
              ))}
            </div>
          </>
        ) : (
          <EmptyState
            title={opportunityEmptyTitle(filtered, page)}
            description={
              page > 1
                ? "Revenez à la première page pour consulter les résultats disponibles."
                : filtered
                  ? "Essayez un autre mot-clé, type ou lieu."
                  : "Les opportunités apparaîtront ici après leur publication par l’équipe. Vous pouvez consulter les autres espaces de la plateforme."
            }
            action={
              page > 1 ? (
                <Button asChild>
                  <Link to="/opportunites" search={{ ...search, page: undefined }}>
                    Première page
                  </Link>
                </Button>
              ) : undefined
            }
          />
        )}
        {(page > 1 || page * PUBLIC_PAGE_SIZE < data.total) && (
          <nav aria-label="Pagination" className="flex items-center gap-4">
            <Button
              variant="outline"
              disabled={page === 1}
              onClick={() =>
                void navigate({
                  to: "/opportunites",
                  search: { ...search, page: page > 2 ? page - 1 : undefined },
                })
              }
            >
              Précédent
            </Button>
            <span>Page {page}</span>
            <Button
              variant="outline"
              disabled={page * PUBLIC_PAGE_SIZE >= data.total}
              onClick={() =>
                void navigate({ to: "/opportunites", search: { ...search, page: page + 1 } })
              }
            >
              Suivant
            </Button>
          </nav>
        )}
      </section>
    </>
  );
}
