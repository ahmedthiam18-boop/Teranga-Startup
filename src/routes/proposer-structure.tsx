import { useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { PageHeader } from "@/components/teranga/PageHeader";
import { Button } from "@/components/ui/button";
import { LegalNotice } from "@/components/teranga/LegalNotice";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ORG_CATEGORIES, ORG_CATEGORY_LABEL, type OrgCategory } from "@/lib/ecosystem";
import { emptyProposal, proposalSchema, type ProposalForm } from "@/lib/ecosystem-proposals";
import { submitProposal } from "@/lib/ecosystem-proposals.functions";

export const Route = createFileRoute("/proposer-structure")({
  head: () => ({
    meta: [
      { title: "Proposer une structure — TERANGA STARTUP" },
      {
        name: "description",
        content: "Proposez une structure de l’écosystème sénégalais pour examen par l’équipe.",
      },
      { property: "og:title", content: "Proposer une structure — TERANGA STARTUP" },
      {
        property: "og:description",
        content: "Contribuez à l’annuaire, sans publication automatique.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ProposalPage,
});
function ProposalPage() {
  const send = useServerFn(submitProposal);
  const [form, setForm] = useState<ProposalForm>(emptyProposal);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  async function submit(e: FormEvent) {
    e.preventDefault();
    const parsed = proposalSchema.safeParse(form);
    if (!parsed.success) {
      setErrors(Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), i.message])));
      return;
    }
    setErrors({});
    setError("");
    setBusy(true);
    try {
      await send({ data: parsed.data });
      setDone(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Envoi impossible.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <PageHeader
        eyebrow="Écosystème"
        title="Proposer une structure"
        description="L’équipe examine chaque proposition. Une proposition reçue n’est ni vérifiée ni publiée."
      />
      <section className="container-page py-10">
        {done ? (
          <div className="space-y-4" role="status">
            <h2 className="text-2xl">Proposition reçue pour examen</h2>
            <p>
              Une éventuelle inscription à l’annuaire reste soumise à la vérification et à la
              validation de l’équipe.
            </p>
            <Button asChild>
              <Link to="/ecosysteme" search={{}}>
                Retour à l’annuaire
              </Link>
            </Button>
          </div>
        ) : (
          <form
            onSubmit={submit}
            noValidate
            className="mx-auto grid max-w-3xl gap-5 sm:grid-cols-2"
          >
            <p className="text-muted-foreground sm:col-span-2">
              Tous les champs sont requis. Ne saisissez aucune coordonnée privée ni personne de
              contact.
            </p>
            {(
              [
                ["name", "Nom officiel", 120],
                ["city", "Ville", 80],
                ["region", "Région", 80],
                ["website", "Site officiel", 300],
                ["source_url", "URL de source précise", 300],
              ] as const
            ).map(([key, label, max]) => (
              <label key={key} className="space-y-2 text-sm">
                <span>{label}</span>
                <Input
                  required
                  maxLength={max}
                  type={key === "website" || key === "source_url" ? "url" : "text"}
                  value={form[key]}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  aria-invalid={!!errors[key]}
                />
                {errors[key] && <span className="block text-destructive">{errors[key]}</span>}
              </label>
            ))}
            <label className="space-y-2 text-sm">
              <span>Catégorie</span>
              <select
                className="h-10 w-full rounded-md border bg-background px-3"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value as OrgCategory })}
              >
                {ORG_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {ORG_CATEGORY_LABEL[c]}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-2 text-sm sm:col-span-2">
              <span>Description factuelle</span>
              <Textarea
                rows={5}
                maxLength={2000}
                required
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                aria-invalid={!!errors["description"]}
              />
              {errors["description"] && (
                <span className="text-destructive">{errors["description"]}</span>
              )}
            </label>
            {error && (
              <p role="alert" className="text-destructive sm:col-span-2">
                {error}
              </p>
            )}
            <LegalNotice
              docs={["privacy"]}
              intro="Les informations transmises servent uniquement à étudier cette proposition."
              className="sm:col-span-2"
            />
            <div className="flex flex-wrap gap-3 sm:col-span-2">
              <Button disabled={busy} type="submit">
                {busy ? "Envoi en cours…" : "Envoyer la proposition"}
              </Button>
              <Button asChild variant="outline">
                <Link to="/ecosysteme" search={{}}>
                  Retour à l’annuaire
                </Link>
              </Button>
            </div>
          </form>
        )}
      </section>
    </>
  );
}
