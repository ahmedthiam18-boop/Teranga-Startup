import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NewsArticleBody } from "@/components/teranga/NewsArticleBody";
import { NewsReadError } from "@/components/teranga/NewsReadError";
import { newsDateLabel, safeHttpUrl } from "@/lib/news";
import { publicNewsArticleOptions } from "@/lib/news-public.queries";

export const Route = createFileRoute("/actualites_/$slug")({
  loader: async ({ context, params }) => {
    const article = await context.queryClient.ensureQueryData(
      publicNewsArticleOptions(params.slug),
    );
    if (!article) throw notFound();
    return article;
  },
  head: ({ params, loaderData }) => {
    const title = `${loaderData?.title ?? "Actualité introuvable"} — TERANGA STARTUP`;
    const description = loaderData?.summary ?? "Cette actualité n’est pas disponible publiquement.";
    const image = safeHttpUrl(loaderData?.cover_image_url);
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "article" },
        { property: "og:url", content: `/actualites/${params.slug}` },
        { name: "twitter:card", content: image ? "summary_large_image" : "summary" },
        ...(image
          ? [
              { property: "og:image", content: image },
              { name: "twitter:image", content: image },
            ]
          : []),
        ...(loaderData?.published_at
          ? [{ property: "article:published_time", content: loaderData.published_at }]
          : []),
      ],
      links: [{ rel: "canonical", href: `/actualites/${params.slug}` }],
    };
  },
  component: NewsArticlePage,
  pendingComponent: () => (
    <p className="container-page py-12" role="status">
      Chargement de l’article…
    </p>
  ),
  errorComponent: NewsReadError,
  notFoundComponent: () => (
    <div className="container-page py-16">
      <h1 className="text-3xl">Article introuvable ou non publié</h1>
      <p className="mt-3 text-muted-foreground">
        Il peut avoir été archivé ou ne pas encore être publié.
      </p>
      <Button asChild variant="outline" className="mt-6">
        <Link to="/actualites" search={{}}>
          Voir les actualités
        </Link>
      </Button>
    </div>
  ),
});

function NewsArticlePage() {
  const { slug } = Route.useParams();
  const { data: article } = useSuspenseQuery(publicNewsArticleOptions(slug));
  if (!article) return null;
  const updated =
    article.published_at &&
    new Date(article.updated_at).getTime() - new Date(article.published_at).getTime() > 60_000;
  const readingMinutes = Math.max(1, Math.ceil(article.content.split(/\s+/).length / 200));
  return (
    <article className="container-page max-w-5xl py-10 md:py-14">
      <Button asChild variant="ghost" className="-ml-3">
        <Link to="/actualites" search={{}}>
          <ArrowLeft /> Retour aux actualités
        </Link>
      </Button>
      <header className="mt-6">
        <span className="rounded-full bg-secondary px-3 py-1 text-sm font-semibold text-primary">
          {article.category}
        </span>
        <h1 className="mt-5 break-words text-4xl font-semibold leading-tight text-primary-deep md:text-5xl">
          {article.title}
        </h1>
        <p className="mt-5 text-lg leading-8 text-muted-foreground">{article.summary}</p>
        <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 border-y py-4 text-sm text-muted-foreground">
          <span>
            Par <strong className="text-foreground">{article.author_name}</strong>
          </span>
          <span>Publié le {newsDateLabel(article.published_at)}</span>
          <span>{readingMinutes} min de lecture</span>
          {updated && <span>Mis à jour le {newsDateLabel(article.updated_at)}</span>}
        </div>
      </header>
      {article.cover_image_url && (
        <img
          src={article.cover_image_url}
          alt={`Couverture : ${article.title}`}
          className="mt-8 max-h-[34rem] w-full rounded-3xl object-cover"
        />
      )}
      <NewsArticleBody content={article.content} />
      <footer className="mt-12 rounded-2xl border bg-card p-6">
        <h2 className="text-xl font-semibold">Sources et références</h2>
        <ul className="mt-4 space-y-3">
          {article.sources.map((source) => (
            <li key={`${source.label}-${source.url}`}>
              <a
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-start gap-2 break-all text-primary underline underline-offset-4"
              >
                {source.label}
                <ExternalLink className="mt-1 size-4 shrink-0" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-5 text-sm text-muted-foreground">
          Les financements, appels à projets et candidatures sont consultables dans l’espace
          Opportunités, sans être dupliqués dans cet article.
        </p>
      </footer>
    </article>
  );
}
