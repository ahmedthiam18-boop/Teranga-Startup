import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { MapPin } from "lucide-react";
import { PageHeader } from "@/components/teranga/PageHeader";
import { DemoDataBadge } from "@/components/teranga/DemoDataBadge";
import { structures, type Structure } from "@/lib/demo-data";

const KINDS: (Structure["kind"] | "Tous")[] = ["Tous", "Incubateur", "Accélérateur", "Structure publique", "Investisseur", "Réseau de mentors"];

export const Route = createFileRoute("/ecosysteme")({
  head: () => ({
    meta: [
      { title: "Écosystème — TERANGA STARTUP" },
      { name: "description", content: "Annuaire des structures d'accompagnement : incubateurs, investisseurs, structures publiques et mentors." },
      { property: "og:title", content: "Écosystème — TERANGA STARTUP" },
      { property: "og:description", content: "Annuaire des structures d'accompagnement au Sénégal." },
    ],
  }),
  component: EcosystemePage,
});

function EcosystemePage() {
  const [kind, setKind] = useState<(typeof KINDS)[number]>("Tous");
  const list = structures.filter((s) => kind === "Tous" || s.kind === kind);
  return (
    <>
      <PageHeader eyebrow="Écosystème" title="Annuaire des structures d'accompagnement" description="Les structures ci-dessous sont des exemples fictifs, pas des partenaires vérifiés." />
      <section className="container-page py-12">
        <div className="mb-8 flex flex-wrap gap-2">
          {KINDS.map((k) => (
            <button key={k} onClick={() => setKind(k)}
              className={`rounded-full border px-4 py-2 text-sm font-medium transition ${kind === k ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:border-primary"}`}>{k}</button>
          ))}
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((s) => (
            <div key={s.id} className="rounded-3xl border bg-card p-6 shadow-soft">
              <div className="flex items-start justify-between gap-2">
                <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-primary">{s.kind}</span>
                <DemoDataBadge />
              </div>
              <h3 className="mt-4 text-lg font-semibold">{s.name}</h3>
              <p className="mt-1 inline-flex items-center gap-1 text-sm text-muted-foreground"><MapPin className="h-3.5 w-3.5" />{s.city}</p>
              <ul className="mt-3 flex flex-wrap gap-1.5">{s.services.map((x) => <li key={x} className="rounded-full bg-muted px-2.5 py-1 text-xs">{x}</li>)}</ul>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
