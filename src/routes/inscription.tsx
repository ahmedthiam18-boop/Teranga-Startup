import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Rocket, Landmark } from "lucide-react";
import { PageHeader } from "@/components/teranga/PageHeader";
import { EntrepreneurForm, InvestorForm } from "@/components/teranga/ProfileForms";

export const Route = createFileRoute("/inscription")({
  head: () => ({
    meta: [
      { title: "Créer mon profil — TERANGA STARTUP" },
      { name: "description", content: "Créez votre profil entrepreneur, startup ou investisseur sur TERANGA STARTUP." },
      { property: "og:title", content: "Créer mon profil — TERANGA STARTUP" },
      { property: "og:description", content: "Profil entrepreneur, startup ou investisseur." },
    ],
  }),
  component: InscriptionPage,
});

function InscriptionPage() {
  const [kind, setKind] = useState<"entrepreneur" | "investor">("entrepreneur");
  const tab = (k: typeof kind) => `flex flex-1 items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition ${kind === k ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-primary"}`;
  return (
    <>
      <PageHeader eyebrow="Profil" title="Créer mon profil" description="Version de démonstration : votre profil est gardé sur cet appareil. Les comptes en ligne arrivent à la prochaine étape." />
      <section className="container-page max-w-4xl py-12">
        <div className="mb-6 flex gap-1 rounded-full border bg-card p-1" role="tablist">
          <button role="tab" aria-selected={kind === "entrepreneur"} className={tab("entrepreneur")} onClick={() => setKind("entrepreneur")}><Rocket className="h-4 w-4" />Entrepreneur / Startup</button>
          <button role="tab" aria-selected={kind === "investor"} className={tab("investor")} onClick={() => setKind("investor")}><Landmark className="h-4 w-4" />Investisseur</button>
        </div>
        {kind === "entrepreneur" ? <EntrepreneurForm /> : <InvestorForm />}
      </section>
    </>
  );
}
