import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, ComingSoon } from "@/components/teranga/PageHeader";

export const Route = createFileRoute("/inscription")({
  head: () => ({
    meta: [
      { title: "Créer un compte — TERANGA STARTUP" },
      { name: "description", content: "Créer un compte sur TERANGA STARTUP." },
      { property: "og:title", content: "Créer un compte — TERANGA STARTUP" },
      { property: "og:description", content: "Créer un compte sur TERANGA STARTUP." },
    ],
  }),
  component: InscriptionPage,
});

function InscriptionPage() {
  return (
    <>
      <PageHeader eyebrow="Compte" title="Créer un compte" description="Les comptes seront activés dès que la base de données sera connectée." />
      <section className="container-page py-12">
        <ComingSoon features={["Email et mot de passe", "Connexion Google", "Mot de passe oublié", "Espace sécurisé"]} />
      </section>
    </>
  );
}
