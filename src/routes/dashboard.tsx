import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, ComingSoon } from "@/components/teranga/PageHeader";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Tableau de bord — TERANGA STARTUP" },
      { name: "description", content: "Suivez vos opportunités, candidatures et recommandations." },
      { property: "og:title", content: "Tableau de bord — TERANGA STARTUP" },
      { property: "og:description", content: "Suivez vos opportunités, candidatures et recommandations." },
    ],
  }),
  component: DashboardPage,
});

function DashboardPage() {
  return (
    <>
      <PageHeader eyebrow="Tableau de bord" title="Votre tableau de bord" description="Suivez vos opportunités, candidatures et recommandations." />
      <section className="container-page py-12">
        <ComingSoon features={["Opportunités recommandées", "Suivi des candidatures", "Progression du diagnostic", "Alertes d'échéances"]} />
      </section>
    </>
  );
}
