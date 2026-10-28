import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, ComingSoon } from "@/components/teranga/PageHeader";

export const Route = createFileRoute("/investisseur")({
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
  return (
    <>
      <PageHeader eyebrow="Espace investisseur" title="Découvrez des startups qualifiées" description="Un espace dédié aux investisseurs pour identifier des projets prometteurs." />
      <section className="container-page py-12">
        <ComingSoon features={["Deal flow filtrable", "Fiches startups détaillées", "Demandes de mise en relation", "Tableau de suivi"]} />
      </section>
    </>
  );
}
