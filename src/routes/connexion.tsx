import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, ComingSoon } from "@/components/teranga/PageHeader";

export const Route = createFileRoute("/connexion")({
  head: () => ({
    meta: [
      { title: "Se connecter — TERANGA STARTUP" },
      { name: "description", content: "Se connecter sur TERANGA STARTUP." },
      { property: "og:title", content: "Se connecter — TERANGA STARTUP" },
      { property: "og:description", content: "Se connecter sur TERANGA STARTUP." },
    ],
  }),
  component: ConnexionPage,
});

function ConnexionPage() {
  return (
    <>
      <PageHeader eyebrow="Compte" title="Se connecter" description="Les comptes seront activés dès que la base de données sera connectée." />
      <section className="container-page py-12">
        <ComingSoon features={["Email et mot de passe", "Connexion Google", "Mot de passe oublié", "Espace sécurisé"]} />
      </section>
    </>
  );
}
