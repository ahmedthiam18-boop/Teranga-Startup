import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { CalendarDays } from "lucide-react";
import { PageHeader } from "@/components/teranga/PageHeader";
import { Button } from "@/components/ui/button";
import { OpportunityCard } from "@/components/teranga/OpportunityCard";
import { loadProfile, type EntrepreneurProfile } from "@/lib/profiles";
import { opportunities, getStatus } from "@/lib/demo-data";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Tableau de bord — TERANGA STARTUP" },
      { name: "description", content: "Suivez vos opportunités, échéances et recommandations." },
      { property: "og:title", content: "Tableau de bord — TERANGA STARTUP" },
      { property: "og:description", content: "Suivez vos opportunités, échéances et recommandations." },
    ],
  }),
  component: DashboardPage,
});

function DashboardPage() {
  const [profile, setProfile] = useState<EntrepreneurProfile | null | undefined>(undefined);
  useEffect(() => setProfile(loadProfile<EntrepreneurProfile>("entrepreneur")), []);
  const open = opportunities.filter((o) => getStatus(o.deadline) !== "Clôturé").sort((a, b) => b.matchScore - a.matchScore);
  const soon = open.filter((o) => getStatus(o.deadline) === "Clôture proche");

  return (
    <>
      <PageHeader eyebrow="Tableau de bord" title={profile ? `Bonjour ${profile.fullName.split(" ")[0]}` : "Votre tableau de bord"}
        description="Suggestions d'exemple basées sur des données de démonstration — aucune offre réelle vérifiée." />
      <section className="container-page py-12">
        {profile === null && (
          <div className="mb-8 rounded-3xl border bg-gold-soft p-6">
            <p className="font-semibold text-gold-foreground">Vous n'avez pas encore de profil.</p>
            <Button asChild className="mt-3"><Link to="/inscription">Créer mon profil</Link></Button>
          </div>
        )}
        <div className="grid gap-4 sm:grid-cols-3">
          <Stat label="Projet" value={profile?.projectName ?? "—"} />
          <Stat label="Stade" value={profile?.stage ?? "—"} />
          <Stat label="Opportunités ouvertes (démo)" value={String(open.length)} />
        </div>
        {soon.length > 0 && (
          <div className="mt-8 rounded-3xl border bg-card p-6 shadow-soft">
            <h2 className="text-lg font-semibold">Échéances proches</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {soon.map((o) => <li key={o.id} className="flex items-center gap-2"><CalendarDays className="h-4 w-4 text-sunset" />{o.title} — {new Date(o.deadline).toLocaleDateString("fr-FR")}</li>)}
            </ul>
          </div>
        )}
        <h2 className="mb-5 mt-10 text-2xl font-semibold text-primary-deep">Suggestions (exemples)</h2>
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{open.slice(0, 3).map((o) => <OpportunityCard key={o.id} opportunity={o} />)}</div>
      </section>
    </>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-3xl border bg-card p-6 shadow-soft">
      <p className="text-xs uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="mt-2 font-display text-2xl font-semibold text-primary-deep">{value}</p>
    </div>
  );
}
