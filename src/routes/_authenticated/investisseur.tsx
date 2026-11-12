import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/teranga/PageHeader";
import { StartupCard } from "@/components/teranga/StartupCard";
import { DemoDataBadge } from "@/components/teranga/DemoDataBadge";
import { useProfile } from "@/lib/auth";
import { startups } from "@/lib/demo-data";

export const Route = createFileRoute("/_authenticated/investisseur")({
  head: () => ({
    meta: [
      { title: "Espace investisseur — TERANGA STARTUP" },
      {
        name: "description",
        content: "Un espace dédié aux investisseurs pour identifier des projets prometteurs.",
      },
      { property: "og:title", content: "Espace investisseur — TERANGA STARTUP" },
      {
        property: "og:description",
        content: "Un espace dédié aux investisseurs pour identifier des projets prometteurs.",
      },
    ],
  }),
  component: InvestisseurPage,
});

function InvestisseurPage() {
  const { data: profile } = useProfile();
  return (
    <>
      <PageHeader
        eyebrow="Espace investisseur"
        title={profile ? `Bienvenue ${profile.full_name.split(" ")[0]}` : "Découvrez des startups"}
        description="Le deal flow réel sera alimenté par les startups inscrites et vérifiées."
      />
      <section className="container-page py-12">
        <div className="mb-5 flex flex-wrap items-center gap-3">
          <h2 className="text-2xl font-semibold text-primary-deep">Startups d'exemple</h2>
          <DemoDataBadge />
        </div>
        <p className="mb-6 text-sm text-muted-foreground">
          Démo : startups fictives, à but d'illustration uniquement.
        </p>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {startups.map((s) => (
            <StartupCard key={s.id} startup={s} />
          ))}
        </div>
      </section>
    </>
  );
}
