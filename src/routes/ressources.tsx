import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader } from "@/components/teranga/PageHeader";

const DESC =
  "Ressources classées par étape pour les entrepreneurs sénégalais : formations, diagnostic, annuaire, opportunités et sources officielles.";

export const Route = createFileRoute("/ressources")({
  head: () => ({
    meta: [
      { title: "Ressources — TERANGA STARTUP" },
      { name: "description", content: DESC },
      { property: "og:title", content: "Ressources — TERANGA STARTUP" },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: RessourcesPage,
});

type Cat = "creation" | "marche" | "financement" | "gestion" | "marketing" | "developpement";
const CATS: { id: Cat; label: string }[] = [
  { id: "creation", label: "Création et formalisation" },
  { id: "marche", label: "Étude de marché et business plan" },
  { id: "financement", label: "Financement" },
  { id: "gestion", label: "Gestion" },
  { id: "marketing", label: "Marketing et digital" },
  { id: "developpement", label: "Développement" },
];

type Res = {
  cat: Cat;
  title: string;
  text: string;
  kind: "Plateforme" | "Source officielle" | "À compléter";
  to?: string;
  href?: string;
};

const RES: Res[] = [
  { cat: "creation", kind: "Plateforme", title: "Formation : Créer et formaliser son entreprise au Sénégal", text: "Formes juridiques, démarches et identifiants, avec sources officielles datées.", to: "/formations/creer-formaliser-entreprise-senegal" },
  { cat: "creation", kind: "Source officielle", title: "APIX — Bureau de Création d’Entreprise", text: "Présentation officielle du guichet de création d’entreprise.", href: "https://investinsenegal.sn/services/creation-dentreprise/" },
  { cat: "creation", kind: "Source officielle", title: "DGID — NINEA", text: "Fiche officielle sur l’identifiant fiscal.", href: "https://www.dgid.sn/fiches/ninea" },
  { cat: "creation", kind: "Source officielle", title: "OHADA — Sociétés commerciales et GIE", text: "Cadre juridique des sociétés commerciales.", href: "https://www.ohada.org/droit-des-societes-commerciales-et-du-gie/" },
  { cat: "marche", kind: "Plateforme", title: "Formation : De l’idée au projet entrepreneurial", text: "Problème, client, proposition de valeur, fiche projet et plan d’action 30 jours.", to: "/formations/de-lidee-au-projet-entrepreneurial" },
  { cat: "marche", kind: "Plateforme", title: "Diagnostic entrepreneurial", text: "Faites le point sur votre maturité, votre marché et vos besoins.", to: "/diagnostic" },
  { cat: "marche", kind: "À compléter", title: "Modèle de business plan", text: "Emplacement réservé : aucun modèle validé n’est encore disponible." },
  { cat: "financement", kind: "Plateforme", title: "Opportunités publiées", text: "Appels, programmes et financements vérifiés et publiés sur la plateforme.", to: "/opportunites" },
  { cat: "financement", kind: "Source officielle", title: "DER/FJ — informations institutionnelles", text: "Site officiel de la Délégation générale à l’Entrepreneuriat Rapide des Femmes et des Jeunes.", href: "https://www.der.sn/" },
  { cat: "gestion", kind: "Source officielle", title: "DGID — Déclaration d’existence", text: "Fiche officielle sur la déclaration d’existence.", href: "https://www.dgid.sn/fiches/declaration-existence" },
  { cat: "gestion", kind: "À compléter", title: "Outils de gestion et comptabilité", text: "Emplacement réservé : ressource à sélectionner et vérifier." },
  { cat: "marketing", kind: "À compléter", title: "Guide marketing digital", text: "Emplacement réservé : aucune ressource validée pour l’instant." },
  { cat: "developpement", kind: "Plateforme", title: "Annuaire de l’écosystème", text: "Structures d’accompagnement vérifiées et publiées.", to: "/ecosysteme" },
  { cat: "developpement", kind: "Plateforme", title: "Toutes les formations", text: "Le catalogue TERANGA ACADEMY.", to: "/formations" },
];

function RessourcesPage() {
  const [cat, setCat] = useState<Cat | "all">("all");
  const list = cat === "all" ? RES : RES.filter((r) => r.cat === cat);
  const btn = (active: boolean) =>
    `rounded-full border px-4 py-2 text-sm transition-colors ${active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:bg-muted"}`;
  return (
    <>
      <PageHeader eyebrow="Ressources" title="Les bonnes ressources, à chaque étape" description={DESC} />
      <section className="container-page py-12">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrer par catégorie">
          <button type="button" aria-pressed={cat === "all"} className={btn(cat === "all")} onClick={() => setCat("all")}>Toutes</button>
          {CATS.map((c) => (
            <button key={c.id} type="button" aria-pressed={cat === c.id} className={btn(cat === c.id)} onClick={() => setCat(c.id)}>{c.label}</button>
          ))}
        </div>
        <p className="mt-4 text-sm text-muted-foreground">{list.length} ressource(s)</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((r) => (
            <article key={r.title} className={`flex flex-col rounded-xl border p-5 ${r.kind === "À compléter" ? "border-dashed bg-muted/40" : "bg-card"}`}>
              <div className="flex flex-wrap gap-2 text-xs">
                <span className="rounded-full bg-secondary px-2 py-0.5 text-secondary-foreground">{r.kind}</span>
                <span className="text-muted-foreground">{CATS.find((c) => c.id === r.cat)?.label}</span>
              </div>
              <h2 className="mt-3 font-semibold">{r.title}</h2>
              <p className="mt-2 flex-1 text-sm text-muted-foreground">{r.text}</p>
              {r.to && <Link to={r.to} className="mt-4 text-sm font-medium text-primary hover:underline">Ouvrir →</Link>}
              {r.href && <a href={r.href} target="_blank" rel="noopener noreferrer" className="mt-4 text-sm font-medium text-primary hover:underline">Site officiel ↗</a>}
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
