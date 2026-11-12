import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { queryOptions, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { MapPin, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/teranga/PageHeader";
import { EmptyState } from "@/components/teranga/EmptyState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DIRECTORY_PAGE_SIZE,
  ORG_CATEGORIES,
  ORG_CATEGORY_LABEL,
  parseDirectorySearch,
  type DirectorySearch,
  type OrgCategory,
} from "@/lib/ecosystem";
import { listDirectory } from "@/lib/ecosystem.functions";
import { dateLabel } from "@/lib/public-opportunities";

const directoryOptions = (search: DirectorySearch) =>
  queryOptions({
    queryKey: ["ecosystem-directory", search],
    queryFn: () => listDirectory({ data: search }),
    staleTime: 30_000,
  });

export const Route = createFileRoute("/ecosysteme/")({
  validateSearch: parseDirectorySearch,
  loaderDeps: ({ search }) => search,
  loader: ({ context, deps }) => context.queryClient.ensureQueryData(directoryOptions(deps)),
  head: () => ({
    meta: [
      { title: "Annuaire de l'écosystème — TERANGA STARTUP" },
      {
        name: "description",
        content:
          "Incubateurs, accélérateurs, investisseurs, financeurs, partenaires et startups du Sénégal, vérifiés par l'équipe.",
      },
      { property: "og:title", content: "Annuaire de l'écosystème — TERANGA STARTUP" },
      {
        property: "og:description",
        content:
          "Les structures de l'écosystème entrepreneurial sénégalais, avec leur source de vérification.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: DirectoryPage,
  pendingComponent: () => <p className="container-page py-12">Chargement de l'annuaire…</p>,
  errorComponent: DirectoryError,
  notFoundComponent: () => <p className="container-page py-12">Page introuvable.</p>,
});

function DirectoryError() {
  const router = useRouter();
  const qc = useQueryClient();
  return (
    <div className="container-page space-y-4 py-12">
      <p role="alert">Impossible de charger l'annuaire. Réessayez dans un instant.</p>
      <Button
        onClick={async () => {
          qc.removeQueries({ queryKey: ["ecosystem-directory"] });
          await router.invalidate();
        }}
      >
        Réessayer
      </Button>
    </div>
  );
}

function DirectoryPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data } = useSuspenseQuery(directoryOptions(search));
  const filtered = Boolean(search.q || search.category || search.region);
  const page = search.page ?? 1;
  return (
    <>
      <PageHeader
        eyebrow="Écosystème"
        title="Annuaire de l'écosystème entrepreneurial"
        description="Seules les fiches vérifiées et publiées par l'équipe TERANGA STARTUP apparaissent ici, avec leur source."
      />
      <section className="container-page space-y-6 py-12">
        <Button asChild variant="outline">
          <Link to="/proposer-structure">Proposer une structure</Link>
        </Button>
        <form
          key={JSON.stringify(search)}
          className="flex flex-wrap items-end gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            void navigate({
              search: parseDirectorySearch(Object.fromEntries(new FormData(e.currentTarget))),
            });
          }}
        >
          <label className="w-full min-w-0 space-y-2 text-sm sm:w-auto sm:flex-1">
            Recherche
            <Input name="q" defaultValue={search.q} placeholder="Nom, mot-clé, ville…" />
          </label>
          <label className="space-y-2 text-sm">
            Catégorie
            <select
              name="category"
              defaultValue={search.category ?? ""}
              className="h-10 max-w-full rounded-md border bg-background px-3"
            >
              <option value="">Toutes les catégories</option>
              {ORG_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {ORG_CATEGORY_LABEL[c]}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-2 text-sm">
            Région
            <Input name="region" defaultValue={search.region} placeholder="Dakar" />
          </label>
          <Button type="submit">Rechercher</Button>
          {filtered && (
            <Button asChild variant="outline">
              <Link to="/ecosysteme" search={{}}>
                Réinitialiser
              </Link>
            </Button>
          )}
        </form>
        {data.items.length ? (
          <>
            <p className="text-sm text-muted-foreground">{data.total} fiche(s) publiée(s)</p>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {data.items.map((o) => (
                <Link
                  key={o.id}
                  to="/ecosysteme/$slug"
                  params={{ slug: o.slug }}
                  className="rounded-3xl border bg-card p-6 shadow-soft transition hover:border-primary"
                >
                  <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-primary">
                    {ORG_CATEGORY_LABEL[o.category as OrgCategory] ?? o.category}
                  </span>
                  <h2 className="mt-4 text-lg font-semibold">{o.name}</h2>
                  {(o.city || o.region) && (
                    <p className="mt-1 inline-flex items-center gap-1 text-sm text-muted-foreground">
                      <MapPin className="size-3.5" />
                      {[o.city, o.region].filter(Boolean).join(", ")}
                    </p>
                  )}
                  <p className="mt-3 line-clamp-3 text-sm text-muted-foreground">{o.description}</p>
                  <p className="mt-4 inline-flex items-center gap-1 text-xs text-primary">
                    <ShieldCheck className="size-3.5" />
                    Vérifiée le {dateLabel(o.verified_at)}
                  </p>
                </Link>
              ))}
            </div>
          </>
        ) : (
          <EmptyState
            title={
              filtered || page > 1
                ? "Aucune fiche ne correspond"
                : "L'annuaire est en cours de constitution"
            }
            description={
              filtered || page > 1
                ? "Essayez un autre mot-clé, une autre catégorie ou région."
                : "Aucune structure n'est encore publiée. Les fiches apparaîtront après vérification par l'équipe."
            }
          />
        )}
        {(page > 1 || page * DIRECTORY_PAGE_SIZE < data.total) && (
          <nav aria-label="Pagination" className="flex items-center gap-4">
            <Button
              variant="outline"
              disabled={page === 1}
              onClick={() =>
                void navigate({ search: { ...search, page: page > 2 ? page - 1 : undefined } })
              }
            >
              Précédent
            </Button>
            <span className="text-sm">Page {page}</span>
            <Button
              variant="outline"
              disabled={page * DIRECTORY_PAGE_SIZE >= data.total}
              onClick={() => void navigate({ search: { ...search, page: page + 1 } })}
            >
              Suivant
            </Button>
          </nav>
        )}
      </section>
    </>
  );
}
