import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { ArrowLeft, ExternalLink, MapPin, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ORG_CATEGORY_LABEL, type OrgCategory } from "@/lib/ecosystem";
import { getDirectoryEntry } from "@/lib/ecosystem.functions";
import { dateLabel, safeOfficialUrl } from "@/lib/public-opportunities";

const entryOptions = (slug: string) =>
  queryOptions({
    queryKey: ["ecosystem-entry", slug],
    queryFn: () => getDirectoryEntry({ data: { slug } }),
    staleTime: 30_000,
  });

export const Route = createFileRoute("/ecosysteme/$slug")({
  loader: async ({ context, params }) => {
    if (!/^[a-z0-9-]{1,80}$/.test(params.slug)) throw notFound();
    const org = await context.queryClient.ensureQueryData(entryOptions(params.slug));
    if (!org) throw notFound();
    return { name: org.name, description: org.description };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.name ?? "Fiche indisponible"} — Annuaire TERANGA STARTUP` },
      {
        name: "description",
        content:
          loaderData?.description.slice(0, 160) ||
          "Annuaire de l'écosystème entrepreneurial sénégalais.",
      },
      { property: "og:title", content: `${loaderData?.name ?? "Fiche"} — TERANGA STARTUP` },
      {
        property: "og:description",
        content: loaderData?.description.slice(0, 160) || "Annuaire de l'écosystème.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: EntryPage,
  pendingComponent: () => <p className="container-page py-12">Chargement de la fiche…</p>,
  errorComponent: () => (
    <div className="container-page py-12">
      <p role="alert">Impossible de charger cette fiche. Réessayez dans un instant.</p>
      <Button asChild variant="outline" className="mt-4">
        <Link to="/ecosysteme">Retour à l'annuaire</Link>
      </Button>
    </div>
  ),
  notFoundComponent: () => (
    <div className="container-page py-16">
      <h1 className="text-2xl">Fiche introuvable ou non publiée</h1>
      <Button asChild variant="outline" className="mt-6">
        <Link to="/ecosysteme">Retour à l'annuaire</Link>
      </Button>
    </div>
  ),
});

function EntryPage() {
  const { slug } = Route.useParams();
  const { data: o } = useSuspenseQuery(entryOptions(slug));
  if (!o) return null;
  const site = safeOfficialUrl(o.website);
  const logo = o.logo_url?.startsWith("https://") ? safeOfficialUrl(o.logo_url) : null;
  const source = safeOfficialUrl(o.source_url) ?? safeOfficialUrl(o.verification_source);
  return (
    <section className="container-page py-12">
      <Link to="/ecosysteme" className="inline-flex items-center gap-2 text-sm text-primary">
        <ArrowLeft className="size-4" />
        Retour à l'annuaire
      </Link>
      <article className="mt-8 max-w-3xl">
        <div className="flex items-center gap-4">
          {logo && (
            <img
              src={logo}
              alt={`Logo ${o.name}`}
              className="size-16 rounded-2xl border object-contain"
            />
          )}
          <div className="min-w-0">
            <span className="rounded-md bg-secondary px-3 py-1 text-sm text-primary">
              {ORG_CATEGORY_LABEL[o.category as OrgCategory] ?? o.category}
            </span>
            <h1 className="mt-3 break-words text-3xl md:text-4xl">{o.name}</h1>
          </div>
        </div>
        {(o.city || o.region) && (
          <p className="mt-4 inline-flex items-center gap-1 text-muted-foreground">
            <MapPin className="size-4" />
            {[o.city, o.region].filter(Boolean).join(", ")}
          </p>
        )}
        <p className="mt-6 whitespace-pre-line leading-relaxed">{o.description}</p>
        {site && (
          <Button asChild className="mt-6">
            <a href={site} target="_blank" rel="noopener noreferrer nofollow">
              Site officiel <ExternalLink />
            </a>
          </Button>
        )}
        <div className="mt-8 rounded-2xl border bg-card p-5 text-sm">
          <p className="inline-flex items-center gap-2 font-semibold text-primary">
            <ShieldCheck className="size-4" /> Vérifiée le {dateLabel(o.verified_at)}
          </p>
          <p className="mt-2 break-words text-muted-foreground">
            Source :{" "}
            {source ? (
              <a
                href={source}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="underline"
              >
                {o.verification_source}
              </a>
            ) : (
              o.verification_source
            )}
          </p>
        </div>
      </article>
    </section>
  );
}
