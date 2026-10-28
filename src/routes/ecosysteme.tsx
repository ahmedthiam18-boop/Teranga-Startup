import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, ComingSoon } from "@/components/teranga/PageHeader";

export const Route = createFileRoute("/ecosysteme")({
  head: () => ({
    meta: [
      { title: "Écosystème — TERANGA STARTUP" },
      { name: "description", content: "Incubateurs, investisseurs, structures publiques et mentors du Sénégal." },
      { property: "og:title", content: "Écosystème — TERANGA STARTUP" },
      { property: "og:description", content: "Incubateurs, investisseurs, structures publiques et mentors du Sénégal." },
    ],
  }),
  component: EcosystemePage,
});

function EcosystemePage() {
  return (
    <>
      <PageHeader eyebrow="Écosystème" title="Cartographie de l'écosystème entrepreneurial" description="Incubateurs, investisseurs, structures publiques et mentors du Sénégal." />
      <section className="container-page py-12">
        <ComingSoon features={["Annuaire des acteurs vérifiés", "Filtres par région et secteur", "Fiches détaillées et contacts", "Carte interactive"]} />
      </section>
    </>
  );
}
