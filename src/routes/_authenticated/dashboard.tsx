import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarDays } from "lucide-react";
import { PageHeader } from "@/components/teranga/PageHeader";
import { Button } from "@/components/ui/button";
import { OpportunityCard } from "@/components/teranga/OpportunityCard";
import { DemoDataBadge } from "@/components/teranga/DemoDataBadge";
import { Loading, FormError } from "@/components/teranga/AuthUi";
import { useProfile } from "@/lib/auth";
import { ROLE_LABEL } from "@/lib/profiles";
import { opportunities, getStatus } from "@/lib/demo-data";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Tableau de bord — TERANGA STARTUP" },
      { name: "description", content: "Suivez vos opportunités, échéances et recommandations." },
      { property: "og:title", content: "Tableau de bord — TERANGA STARTUP" },
      {
        property: "og:description",
        content: "Suivez vos opportunités, échéances et recommandations.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: DashboardPage,
});

function DashboardPage() {
  const { data: profile, isLoading, error } = useProfile();
  const open = opportunities
    .filter((o) => getStatus(o.deadline) !== "Clôturé")
    .sort((a, b) => b.matchScore - a.matchScore);
  const soon = open.filter((o) => getStatus(o.deadline) === "Clôture proche");
  const first = profile?.full_name.split(" ")[0];

  return (
    <>
      <PageHeader
        eyebrow="Tableau de bord"
        title={first ? `Bonjour ${first}` : "Votre tableau de bord"}
        description="Votre projet mérite les bonnes connexions."
      />
      <section className="container-page py-12">
        <Button asChild variant="outline" className="mb-6">
          <Link to="/mes-candidatures">Mes candidatures</Link>
        </Button>
        {isLoading ? (
          <Loading />
        ) : error ? (
          <FormError message="Impossible de charger votre profil." />
        ) : (
          <div className="grid gap-4 sm:grid-cols-3">
            <Stat label="Profil" value={profile ? ROLE_LABEL[profile.role] : "—"} />
            <Stat label="Email" value={profile?.email ?? "—"} />
            <div className="rounded-3xl border bg-card p-6 shadow-soft">
              <p className="text-xs uppercase tracking-wider text-muted-foreground">
                Compléter mon profil
              </p>
              <Button asChild size="sm" className="mt-3">
                <Link to="/profil">Gérer mon profil</Link>
              </Button>
            </div>
          </div>
        )}
        {profile?.role === "investor" && (
          <div className="mt-6 rounded-3xl border bg-gold-soft p-5 text-sm">
            <Link to="/investisseur" className="font-semibold text-gold-foreground underline">
              Accéder à l'espace investisseur
            </Link>
          </div>
        )}
        <div className="mt-10 rounded-3xl border border-dashed p-6">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-2xl font-semibold text-primary-deep">Exemples d'opportunités</h2>
            <DemoDataBadge />
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            Démo : ces fiches sont fictives et ne correspondent à aucune offre réelle. Les vraies
            opportunités vérifiées arriveront prochainement.
          </p>
          {soon.length > 0 && (
            <ul className="mt-4 space-y-2 text-sm">
              {soon.map((o) => (
                <li key={o.id} className="flex items-center gap-2">
                  <CalendarDays className="h-4 w-4 text-sunset" />
                  Démo — {o.title} — {new Date(o.deadline).toLocaleDateString("fr-FR")}
                </li>
              ))}
            </ul>
          )}
          <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {open.slice(0, 3).map((o) => (
              <OpportunityCard key={o.id} opportunity={o} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-3xl border bg-card p-6 shadow-soft">
      <p className="text-xs uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="mt-2 truncate font-display text-xl font-semibold text-primary-deep">{value}</p>
    </div>
  );
}
