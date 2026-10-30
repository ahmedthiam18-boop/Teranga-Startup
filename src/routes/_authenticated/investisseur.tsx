import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PageHeader } from "@/components/teranga/PageHeader";
import { Button } from "@/components/ui/button";
import { StartupCard } from "@/components/teranga/StartupCard";
import { loadProfile, type InvestorProfile } from "@/lib/profiles";
import { startups } from "@/lib/demo-data";

export const Route = createFileRoute("/_authenticated/investisseur")({
  head: () => ({
    meta: [
      { title: "Espace investisseur — TERANGA STARTUP" },
      { name: "description", content: "Un espace dédié aux investisseurs pour identifier des projets prometteurs." },
      { property: "og:title", content: "Espace investisseur — TERANGA STARTUP" },
      { property: "og:description", content: "Un espace dédié aux investisseurs pour identifier des projets prometteurs." },
    ],
  }),
  component: InvestisseurPage,
});

function InvestisseurPage() {
  const [profile, setProfile] = useState<InvestorProfile | null | undefined>(undefined);
  useEffect(() => setProfile(loadProfile<InvestorProfile>("investor")), []);
  return (
    <>
      <PageHeader eyebrow="Espace investisseur" title={profile ? `Deal flow — ${profile.organization}` : "Découvrez des startups"}
        description="Startups de démonstration, fictives : elles illustrent le futur deal flow." />
      <section className="container-page py-12">
        {profile ? (
          <div className="mb-8 grid gap-4 sm:grid-cols-3">
            {[["Ticket", profile.ticket], ["Secteurs", profile.sectors], ["Région", profile.region]].map(([l, v]) => (
              <div key={l} className="rounded-3xl border bg-card p-6 shadow-soft"><p className="text-xs uppercase tracking-wider text-muted-foreground">{l}</p><p className="mt-2 font-semibold">{v}</p></div>
            ))}
          </div>
        ) : profile === null ? (
          <div className="mb-8 rounded-3xl border bg-gold-soft p-6">
            <p className="font-semibold text-gold-foreground">Créez votre profil investisseur pour personnaliser cet espace.</p>
            <Button asChild className="mt-3"><Link to="/inscription">Créer mon profil investisseur</Link></Button>
          </div>
        ) : null}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{startups.map((s) => <StartupCard key={s.id} startup={s} />)}</div>
      </section>
    </>
  );
}
