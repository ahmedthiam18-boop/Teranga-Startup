import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, CalendarDays, MapPin, Users } from "lucide-react";
import { DemoDataBadge } from "@/components/teranga/DemoDataBadge";
import { getStartup } from "@/lib/demo-data";

export const Route = createFileRoute("/startups/$id")({
  loader: ({ params }) => {
    const s = getStartup(params.id);
    if (!s) throw notFound();
    return s;
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData ? `${loaderData.name} — TERANGA STARTUP` : "Startup introuvable" },
      { name: "description", content: loaderData?.tagline ?? "Startup" },
      { property: "og:title", content: loaderData?.name ?? "Startup" },
      { property: "og:description", content: loaderData?.tagline ?? "Startup" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: StartupDetail,
  errorComponent: () => (
    <p className="container-page py-12">Impossible de charger cette startup.</p>
  ),
  notFoundComponent: () => (
    <div className="container-page py-16 text-center">
      <h1 className="text-2xl font-semibold">Startup introuvable</h1>
      <Link to="/startups" className="mt-4 inline-block text-primary underline">
        Retour à l'annuaire
      </Link>
    </div>
  ),
});

function StartupDetail() {
  const s = Route.useLoaderData();
  return (
    <section className="container-page py-12">
      <Link
        to="/startups"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4" /> Retour à l'annuaire
      </Link>
      <div className="mt-6 rounded-[2rem] border bg-card p-8 shadow-soft md:p-10">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-hero font-display text-3xl font-bold text-primary-foreground">
            {s.name.charAt(0)}
          </div>
          <div>
            <h1 className="text-3xl font-semibold text-primary-deep">{s.name}</h1>
            <p className="text-muted-foreground">{s.tagline}</p>
          </div>
          <DemoDataBadge className="ml-auto" />
        </div>
        <p className="mt-8 max-w-3xl text-lg">{s.description}</p>
        <div className="mt-8 flex flex-wrap gap-6 text-sm text-muted-foreground">
          <span className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-primary" />
            {s.city}
          </span>
          <span className="flex items-center gap-2">
            <Users className="h-4 w-4 text-primary" />
            {s.team} personnes
          </span>
          <span className="flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-primary" />
            Créée en {s.founded}
          </span>
          <span className="rounded-full bg-gold-soft px-3 py-1 font-medium text-gold-foreground">
            {s.stage}
          </span>
        </div>
      </div>
    </section>
  );
}
