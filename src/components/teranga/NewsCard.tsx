import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Newspaper } from "lucide-react";
import type { PublicNewsListItem } from "@/lib/news";
import { newsDateLabel } from "@/lib/news";

export function NewsCard({
  article,
  featured = false,
}: {
  article: PublicNewsListItem;
  featured?: boolean;
}) {
  return (
    <article
      className={`group overflow-hidden rounded-3xl border bg-card shadow-soft ${featured ? "grid lg:grid-cols-2" : "flex h-full flex-col"}`}
    >
      {article.cover_image_url ? (
        <img
          src={article.cover_image_url}
          alt={`Couverture : ${article.title}`}
          className={`w-full object-cover ${featured ? "h-64 lg:h-full" : "aspect-[16/9]"}`}
          loading={featured ? "eager" : "lazy"}
        />
      ) : (
        <div
          className={`flex items-center justify-center bg-secondary text-primary ${featured ? "h-64 lg:h-full" : "aspect-[16/9]"}`}
        >
          <Newspaper className="size-10" aria-hidden="true" />
          <span className="sr-only">Aucune image de couverture</span>
        </div>
      )}
      <div className={`flex flex-1 flex-col ${featured ? "p-7 md:p-10" : "p-6"}`}>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {featured && (
            <span className="rounded-full bg-gold-soft px-3 py-1 font-semibold text-gold-foreground">
              À la une
            </span>
          )}
          <span className="rounded-full bg-secondary px-3 py-1 font-semibold text-primary">
            {article.category}
          </span>
        </div>
        <h2
          className={`mt-4 font-semibold leading-tight text-primary-deep ${featured ? "text-3xl md:text-4xl" : "text-xl"}`}
        >
          <Link
            to="/actualites/$slug"
            params={{ slug: article.slug }}
            className="rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {article.title}
          </Link>
        </h2>
        <p className="mt-3 line-clamp-4 text-sm leading-6 text-muted-foreground">
          {article.summary}
        </p>
        <div className="mt-auto pt-5 text-xs text-muted-foreground">
          <p>{article.author_name}</p>
          <p className="mt-1">
            Publié le {newsDateLabel(article.published_at)} · Lecture à l’écran
          </p>
        </div>
        <Link
          to="/actualites/$slug"
          params={{ slug: article.slug }}
          className="mt-4 inline-flex items-center gap-2 self-start rounded-sm text-sm font-semibold text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Lire l’article <ArrowUpRight className="size-4 transition group-hover:translate-x-0.5" />
        </Link>
      </div>
    </article>
  );
}
