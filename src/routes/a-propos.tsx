import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/teranga/PageHeader";

const DESC =
  "TERANGA STARTUP informe, forme, oriente et connecte les entrepreneurs à l’écosystème entrepreneurial sénégalais.";

export const Route = createFileRoute("/a-propos")({
  head: () => ({
    meta: [
      { title: "À propos — TERANGA STARTUP" },
      { name: "description", content: DESC },
      { property: "og:title", content: "À propos — TERANGA STARTUP" },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AProposPage,
});

const PILLARS = [
  { t: "Informer", d: "Des opportunités vérifiées et des sources officielles pour décider en connaissance de cause.", to: "/opportunites" },
  { t: "Former", d: "TERANGA ACADEMY : des formations concrètes, de l’idée à la formalisation.", to: "/formations" },
  { t: "Orienter", d: "Un diagnostic privé pour savoir où vous en êtes et quelles ressources explorer.", to: "/diagnostic" },
  { t: "Connecter", d: "Un annuaire de structures vérifiées de l’écosystème sénégalais.", to: "/ecosysteme" },
] as const;

const TODO = ["Histoire et date de création", "Équipe et fondateurs", "Statut juridique", "Partenaires confirmés", "Coordonnées (adresse, email, téléphone)"];

function AProposPage() {
  return (
    <>
      <PageHeader eyebrow="À propos" title="Votre projet mérite les bonnes connexions." description={DESC} />
      <section className="container-page py-12">
        <h2 className="text-2xl font-semibold">Informer. Former. Orienter. Connecter.</h2>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Entreprendre au Sénégal, c’est souvent chercher la bonne information, la bonne formation et le bon interlocuteur. TERANGA STARTUP réunit ces repères en un seul endroit, avec une règle simple : ne présenter que ce qui est vérifié.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map((p) => (
            <Link key={p.t} to={p.to} className="rounded-xl border bg-card p-5 hover:bg-muted">
              <h3 className="font-semibold text-primary">{p.t}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{p.d}</p>
            </Link>
          ))}
        </div>
        <div className="mt-10 rounded-xl border border-dashed bg-muted/40 p-6">
          <h2 className="font-semibold">À compléter</h2>
          <p className="mt-1 text-sm text-muted-foreground">Ces informations n’ont pas encore été fournies et seront ajoutées une fois confirmées :</p>
          <ul className="mt-3 list-disc pl-5 text-sm text-muted-foreground">
            {TODO.map((x) => <li key={x}>{x}</li>)}
          </ul>
        </div>
      </section>
    </>
  );
}
