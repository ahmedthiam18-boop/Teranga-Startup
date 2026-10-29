import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { SearchX } from "lucide-react";
import { PageHeader } from "@/components/teranga/PageHeader";
import { SearchBar } from "@/components/teranga/SearchBar";
import { OpportunityCard } from "@/components/teranga/OpportunityCard";
import { EmptyState } from "@/components/teranga/EmptyState";
import { opportunities, type OpportunityType } from "@/lib/demo-data";

const TYPES: (OpportunityType | "Tous")[] = ["Tous", "Financement", "Appel à projets", "Accompagnement", "Incubation", "Concours", "Formation"];

export const Route = createFileRoute("/opportunites/")({
  validateSearch: (s: Record<string, unknown>): { q?: string } => (typeof s["q"] === "string" ? { q: s["q"] } : {}),
  head: () => ({
    meta: [
      { title: "Opportunités — TERANGA STARTUP" },
      { name: "description", content: "Financements, appels à projets, incubation et concours pour entrepreneurs au Sénégal." },
      { property: "og:title", content: "Opportunités — TERANGA STARTUP" },
      { property: "og:description", content: "Trouvez les opportunités qui correspondent à votre projet." },
    ],
  }),
  component: OpportunitiesPage,
});

function OpportunitiesPage() {
  const { q } = Route.useSearch();
  const [type, setType] = useState<(typeof TYPES)[number]>("Tous");
  const list = useMemo(() => {
    const term = (q ?? "").toLowerCase();
    return opportunities.filter((o) =>
      (type === "Tous" || o.type === type) &&
      (!term || [o.title, o.type, o.sector, o.summary, o.region].join(" ").toLowerCase().includes(term)),
    );
  }, [q, type]);

  return (
    <>
      <PageHeader eyebrow="Opportunités" title="Financements, appels à projets et programmes"
        description="Filtrez et trouvez ce qui correspond à votre projet.">
        <SearchBar key={q} defaultValue={q ?? ""} className="max-w-2xl" />
      </PageHeader>
      <section className="container-page py-12">
        <div className="mb-8 flex flex-wrap gap-2">
          {TYPES.map((t) => (
            <button key={t} onClick={() => setType(t)}
              className={`rounded-full border px-4 py-2 text-sm font-medium transition ${type === t ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:border-primary"}`}>
              {t}
            </button>
          ))}
        </div>
        <p className="mb-6 text-sm text-muted-foreground">
          {list.length} résultat(s){q ? ` pour « ${q} »` : ""} — catalogue de démonstration, aucune opportunité réelle n'est encore publiée.
        </p>
        {list.length ? (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{list.map((o) => <OpportunityCard key={o.id} opportunity={o} />)}</div>
        ) : (
          <EmptyState icon={<SearchX className="h-6 w-6" />} title="Aucune opportunité trouvée" description="Essayez un autre mot-clé ou un autre type." />
        )}
      </section>
    </>
  );
}
