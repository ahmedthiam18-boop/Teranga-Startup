import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, ComingSoon } from "@/components/teranga/PageHeader";

export const Route = createFileRoute("/a-propos")({
  head: () => ({
    meta: [
      { title: "À propos — TERANGA STARTUP" },
      {
        name: "description",
        content:
          "TERANGA STARTUP rapproche les entrepreneurs sénégalais des opportunités, savoirs et partenaires qui feront grandir leurs projets.",
      },
      { property: "og:title", content: "À propos — TERANGA STARTUP" },
      {
        property: "og:description",
        content:
          "TERANGA STARTUP rapproche les entrepreneurs sénégalais des opportunités, savoirs et partenaires qui feront grandir leurs projets.",
      },
    ],
  }),
  component: AProposPage,
});

function AProposPage() {
  return (
    <>
      <PageHeader
        eyebrow="À propos"
        title="Informer. Former. Orienter. Connecter."
        description="TERANGA STARTUP rapproche les entrepreneurs sénégalais des opportunités, savoirs et partenaires qui feront grandir leurs projets."
      />
      <section className="container-page py-12">
        <ComingSoon
          features={["Notre mission et nos valeurs", "L'équipe", "Partenaires", "Contact"]}
        />
      </section>
    </>
  );
}
