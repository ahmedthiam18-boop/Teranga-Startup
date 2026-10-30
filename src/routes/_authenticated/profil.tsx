import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, ComingSoon } from "@/components/teranga/PageHeader";

export const Route = createFileRoute("/_authenticated/profil")({
  head: () => ({
    meta: [
      { title: "Profil — TERANGA STARTUP" },
      { name: "description", content: "Les informations de votre projet servent à calculer vos recommandations." },
      { property: "og:title", content: "Profil — TERANGA STARTUP" },
      { property: "og:description", content: "Les informations de votre projet servent à calculer vos recommandations." },
    ],
  }),
  component: ProfilPage,
});

function ProfilPage() {
  return (
    <>
      <PageHeader eyebrow="Profil" title="Mon profil entrepreneur" description="Les informations de votre projet servent à calculer vos recommandations." />
      <section className="container-page py-12">
        <ComingSoon features={["Informations personnelles", "Fiche projet (secteur, stade, région)", "Documents (stockage sécurisé)", "Visibilité du profil"]} />
      </section>
    </>
  );
}
