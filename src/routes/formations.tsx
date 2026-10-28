import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, ComingSoon } from "@/components/teranga/PageHeader";

export const Route = createFileRoute("/formations")({
  head: () => ({
    meta: [
      { title: "Formations — TERANGA STARTUP" },
      { name: "description", content: "Des parcours courts et concrets pour structurer, financer et développer votre projet." },
      { property: "og:title", content: "Formations — TERANGA STARTUP" },
      { property: "og:description", content: "Des parcours courts et concrets pour structurer, financer et développer votre projet." },
    ],
  }),
  component: FormationsPage,
});

function FormationsPage() {
  return (
    <>
      <PageHeader eyebrow="Formations" title="Teranga Academy : formations pour entrepreneurs" description="Des parcours courts et concrets pour structurer, financer et développer votre projet." />
      <section className="container-page py-12">
        <ComingSoon features={["Catalogue de cours par niveau", "Suivi de progression", "Quiz et attestations", "Contenus en français et langues nationales"]} />
      </section>
    </>
  );
}
