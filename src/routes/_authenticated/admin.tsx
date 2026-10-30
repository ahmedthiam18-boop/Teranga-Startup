import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, ComingSoon } from "@/components/teranga/PageHeader";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Administration — TERANGA STARTUP" },
      { name: "description", content: "Gestion des contenus, des opportunités et des utilisateurs." },
      { property: "og:title", content: "Administration — TERANGA STARTUP" },
      { property: "og:description", content: "Gestion des contenus, des opportunités et des utilisateurs." },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  return (
    <>
      <PageHeader eyebrow="Administration" title="Administration de la plateforme" description="Gestion des contenus, des opportunités et des utilisateurs." />
      <section className="container-page py-12">
        <ComingSoon features={["Publication et modération des opportunités", "Gestion des utilisateurs et rôles", "Statistiques", "Gestion des ressources et formations"]} />
      </section>
    </>
  );
}
