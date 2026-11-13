import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { PageHeader } from "@/components/teranga/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/teranga/EmptyState";
import { NewsCard } from "@/components/teranga/NewsCard";
import { NewsReadError } from "@/components/teranga/NewsReadError";
import { NEWS_CATEGORIES, NEWS_PAGE_SIZE, parseNewsSearch } from "@/lib/news";
import { publicNewsOptions } from "@/lib/news-public.queries";

export const Route = createFileRoute("/actualites")({
  validateSearch: parseNewsSearch,
  loaderDeps: ({ search }) => search,
  loader: ({ context, deps }) => context.queryClient.ensureQueryData(publicNewsOptions(deps)),
  head: () => ({
    meta: [
      { title: "Actualités — TERANGA STARTUP" },
      {
        name: "description",
        content:
          "Articles et nouvelles sourcées de l’entrepreneuriat et de l’innovation au Sénégal.",
      },
      { property: "og:title", content: "Actualités — TERANGA STARTUP" },
      {
        property: "og:description",
        content:
          "Suivez les actualités publiées et sourcées de l’écosystème entrepreneurial sénégalais.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/actualites" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "/actualites" }],
  }),
  component: NewsPage,
  pendingComponent: () => (
    <p className="container-page py-12" role="status">
      Chargement des actualités…
    </p>
  ),
  errorComponent: NewsReadError,
  notFoundComponent: () => <p className="container-page py-12">Page introuvable.</p>,
});

function NewsPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data } = useSuspenseQuery(publicNewsOptions(search));
  const page = search.page ?? 1;
  const filtered = Boolean(search.q || search.category);
  const featured = page === 1 && !filtered ? data.items[0] : undefined;
  const remaining = featured ? data.items.slice(1) : data.items;
  const categories = [
    ...new Set([
      ...NEWS_CATEGORIES,
      ...data.items.map((item) => item.category),
      ...(search.category ? [search.category] : []),
    ]),
  ];

  return (
    <>
      <PageHeader
        eyebrow="Actualités"
        title="Comprendre l’écosystème, suivre ce qui compte"
        description="Des articles publiés avec leurs sources pour informer les entrepreneurs, sans confondre actualité et opportunité."
      />
      <section className="container-page space-y-8 py-12">
        <form
          key={JSON.stringify(search)}
          className="flex flex-wrap items-end gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            const values = Object.fromEntries(new FormData(event.currentTarget));
            void navigate({ to: "/actualites", search: parseNewsSearch(values) });
          }}
        >
          <label className="w-full min-w-0 space-y-2 text-sm font-medium sm:flex-1">
            Recherche
            <Input name="q" defaultValue={search.q} placeholder="Titre, résumé, auteur…" />
          </label>
          <label className="w-full space-y-2 text-sm font-medium sm:w-auto">
            Catégorie
            <select
              name="category"
              defaultValue={search.category ?? ""}
              className="h-10 w-full rounded-md border bg-background px-3 sm:max-w-72"
            >
              <option value="">Toutes les catégories</option>
              {categories.map((category) => (
                <option key={category}>{category}</option>
              ))}
            </select>
          </label>
          <Button type="submit">Rechercher</Button>
          {filtered && (
            <Button asChild variant="outline">
              <Link to="/actualites" search={{}}>
                Réinitialiser
              </Link>
            </Button>
          )}
        </form>

        {data.items.length ? (
          <>
            <p className="text-sm text-muted-foreground">{data.total} article(s) publié(s)</p>
            {featured && <NewsCard article={featured} featured />}
            {remaining.length > 0 && (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {remaining.map((article) => (
                  <NewsCard key={article.id} article={article} />
                ))}
              </div>
            )}
          </>
        ) : (
          <EmptyState
            title={
              page > 1
                ? "Aucun article sur cette page"
                : filtered
                  ? "Aucun article ne correspond à votre recherche"
                  : "Aucune actualité publiée pour le moment"
            }
            description={
              page > 1
                ? "Revenez à la première page."
                : filtered
                  ? "Essayez un autre mot-clé ou une autre catégorie."
                  : "Les articles apparaîtront ici après vérification et publication par l’équipe éditoriale."
            }
            action={
              page > 1 ? (
                <Button asChild>
                  <Link to="/actualites" search={{ ...search, page: undefined }}>
                    Première page
                  </Link>
                </Button>
              ) : undefined
            }
          />
        )}

        {(page > 1 || page * NEWS_PAGE_SIZE < data.total) && (
          <nav
            aria-label="Pagination des actualités"
            className="flex items-center justify-center gap-4"
          >
            <Button
              variant="outline"
              disabled={page === 1}
              onClick={() =>
                void navigate({
                  to: "/actualites",
                  search: { ...search, page: page > 2 ? page - 1 : undefined },
                })
              }
            >
              Précédent
            </Button>
            <span className="text-sm">Page {page}</span>
            <Button
              variant="outline"
              disabled={page * NEWS_PAGE_SIZE >= data.total}
              onClick={() =>
                void navigate({ to: "/actualites", search: { ...search, page: page + 1 } })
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
