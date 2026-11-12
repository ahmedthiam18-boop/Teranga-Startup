import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, ComingSoon } from "@/components/teranga/PageHeader";

export const Route = createFileRoute("/actualites")({
  head: () => ({
    meta: [
      { title: "Actualités — TERANGA STARTUP" },
      {
        name: "description",
        content: "Événements, analyses et nouvelles de l'entrepreneuriat sénégalais.",
      },
      { property: "og:title", content: "Actualités — TERANGA STARTUP" },
      {
        property: "og:description",
        content: "Événements, analyses et nouvelles de l'entrepreneuriat sénégalais.",
      },
    ],
  }),
  component: ActualitesPage,
});

function ActualitesPage() {
  return (
    <>
      <PageHeader
        eyebrow="Actualités"
        title="Actualités de l'écosystème"
        description="Événements, analyses et nouvelles de l'entrepreneuriat sénégalais."
      />
      <section className="container-page py-12">
        <ComingSoon
          features={[
            "Articles et analyses",
            "Agenda des événements",
            "Newsletter",
            "Partage sur les réseaux",
          ]}
        />
      </section>
    </>
  );
}
