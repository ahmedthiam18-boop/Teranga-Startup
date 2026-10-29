import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, CalendarDays, CheckCircle2, MapPin, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DemoDataBadge } from "@/components/teranga/DemoDataBadge";
import { MatchScore } from "@/components/teranga/MatchScore";
import { StatusBadge } from "@/components/teranga/StatusBadge";
import { getOpportunity, getStatus } from "@/lib/demo-data";

export const Route = createFileRoute("/opportunites/$id")({
  loader: ({ params }) => {
    const o = getOpportunity(params.id);
    if (!o) throw notFound();
    return o;
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData ? `${loaderData.title} — TERANGA STARTUP` : "Opportunité introuvable" },
      { name: "description", content: loaderData?.summary ?? "Opportunité" },
      { property: "og:title", content: loaderData?.title ?? "Opportunité" },
      { property: "og:description", content: loaderData?.summary ?? "Opportunité" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: OpportunityDetail,
  errorComponent: () => <p className="container-page py-12">Impossible de charger cette opportunité.</p>,
  notFoundComponent: () => <div className="container-page py-16 text-center"><h1 className="text-2xl font-semibold">Opportunité introuvable</h1><Link to="/opportunites" className="mt-4 inline-block text-primary underline">Voir toutes les opportunités</Link></div>,
});

function OpportunityDetail() {
  const o = Route.useLoaderData();
  return (
    <section className="container-page py-12">
      <Link to="/opportunites" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-primary">
        <ArrowLeft className="h-4 w-4" /> Retour aux opportunités
      </Link>
      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_340px]">
        <div className="rounded-[2rem] border bg-card p-8 shadow-soft md:p-10">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-primary">{o.type}</span>
            <DemoDataBadge />
            <StatusBadge status={getStatus(o.deadline)} />
          </div>
          <h1 className="mt-4 text-3xl font-semibold text-primary-deep md:text-4xl">{o.title}</h1>
          <p className="mt-2 text-muted-foreground">{o.organization}</p>
          <p className="mt-6 text-lg">{o.summary}</p>
          <h2 className="mt-10 text-xl font-semibold">Critères d'éligibilité</h2>
          <ul className="mt-4 space-y-3">
            {o.eligibility.map((e) => (
              <li key={e} className="flex gap-3"><CheckCircle2 className="h-5 w-5 shrink-0 text-primary" />{e}</li>
            ))}
          </ul>
        </div>
        <aside className="space-y-4">
          <div className="rounded-3xl border bg-card p-6 shadow-soft">
            <MatchScore score={o.matchScore} />
            <p className="mt-3 text-xs text-muted-foreground">Score indicatif de démonstration. Le calcul réel sera basé sur votre profil et votre diagnostic.</p>
            <div className="mt-5 space-y-3 text-sm">
              <p className="flex items-center gap-2"><CalendarDays className="h-4 w-4 text-primary" />Clôture : {new Date(o.deadline).toLocaleDateString("fr-FR")}</p>
              <p className="flex items-center gap-2"><MapPin className="h-4 w-4 text-primary" />{o.region}</p>
              {o.amount && <p className="flex items-center gap-2"><Wallet className="h-4 w-4 text-primary" />{o.amount}</p>}
            </div>
            <Button className="mt-6 w-full" disabled>Candidater (bientôt disponible)</Button>
            <Button asChild variant="outline" className="mt-2 w-full"><Link to="/inscription">Créer mon profil pour être alerté</Link></Button>
          </div>
        </aside>
      </div>
    </section>
  );
}
