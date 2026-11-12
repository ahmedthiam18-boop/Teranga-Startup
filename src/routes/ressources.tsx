import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, ComingSoon } from "@/components/teranga/PageHeader";

export const Route = createFileRoute("/ressources")({
  head: () => ({
    meta: [
      { title: "Ressources — TERANGA STARTUP" },
      {
        name: "description",
        content: "Une boîte à outils pratique pour chaque étape de votre projet.",
      },
      { property: "og:title", content: "Ressources — TERANGA STARTUP" },
      {
        property: "og:description",
        content: "Une boîte à outils pratique pour chaque étape de votre projet.",
      },
    ],
  }),
  component: RessourcesPage,
});

function RessourcesPage() {
  return (
    <>
      <PageHeader
        eyebrow="Ressources"
        title="Guides, modèles et outils"
        description="Une boîte à outils pratique pour chaque étape de votre projet."
      />
      <section className="container-page py-12">
        <ComingSoon
          features={[
            "Bibliothèque de guides téléchargeables",
            "Modèles (pitch deck, business plan)",
            "Stockage sécurisé des fichiers",
            "Recherche par thème",
          ]}
        />
      </section>
    </>
  );
}
