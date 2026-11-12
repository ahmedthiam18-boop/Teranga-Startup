import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/teranga/PageHeader";
import { StartupCard } from "@/components/teranga/StartupCard";
import { startups } from "@/lib/demo-data";

export const Route = createFileRoute("/startups/")({
  head: () => ({
    meta: [
      { title: "Annuaire des startups — TERANGA STARTUP" },
      { name: "description", content: "Découvrez les startups de l'écosystème sénégalais." },
      { property: "og:title", content: "Annuaire des startups — TERANGA STARTUP" },
      {
        property: "og:description",
        content: "Les startups qui construisent le Sénégal de demain.",
      },
    ],
  }),
  component: () => (
    <>
      <PageHeader
        eyebrow="Startups"
        title="L'annuaire des startups sénégalaises"
        description="Profils de démonstration en attendant les premières inscriptions."
      />
      <section className="container-page grid gap-5 py-12 sm:grid-cols-2 lg:grid-cols-4">
        {startups.map((s) => (
          <StartupCard key={s.id} startup={s} />
        ))}
      </section>
    </>
  ),
});
