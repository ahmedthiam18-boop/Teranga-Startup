import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, ComingSoon } from "@/components/teranga/PageHeader";

export const Route = createFileRoute("/_authenticated/favoris")({
  head: () => ({
    meta: [
      { title: "Favoris — TERANGA STARTUP" },
      { name: "description", content: "Retrouvez les opportunités, startups et ressources que vous avez sauvegardées." },
      { property: "og:title", content: "Favoris — TERANGA STARTUP" },
      { property: "og:description", content: "Retrouvez les opportunités, startups et ressources que vous avez sauvegardées." },
    ],
  }),
  component: FavorisPage,
});

function FavorisPage() {
  return (
    <>
      <PageHeader eyebrow="Favoris" title="Mes favoris" description="Retrouvez les opportunités, startups et ressources que vous avez sauvegardées." />
      <section className="container-page py-12">
        <ComingSoon features={["Sauvegarde d'opportunités", "Sauvegarde de startups et ressources", "Rappels d'échéances"]} />
      </section>
    </>
  );
}
