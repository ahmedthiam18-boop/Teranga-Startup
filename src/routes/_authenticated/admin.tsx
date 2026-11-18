import { useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Loader2, Plus, ShieldCheck, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/teranga/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useIsAdmin } from "@/lib/auth";
import {
  listAdminOpportunities,
  saveOpportunity,
  setOpportunityStatus,
} from "@/lib/opportunities-admin/functions";
import {
  OPPORTUNITY_STATUS_LABEL,
  OPPORTUNITY_TYPES,
  canChangeStatus,
  emptyOpportunityForm,
  opportunityFormSchema,
  type OpportunityForm,
  type OpportunityStatus,
} from "@/lib/opportunities-admin/schema";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Administration des opportunités — TERANGA STARTUP" },
      {
        name: "description",
        content: "Créer, vérifier, publier et archiver les opportunités de la plateforme.",
      },
      { property: "og:title", content: "Administration des opportunités — TERANGA STARTUP" },
      {
        property: "og:description",
        content: "Gestion des opportunités vérifiées de TERANGA STARTUP.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminPage,
});

type Row = Awaited<ReturnType<typeof listAdminOpportunities>>[number];
const field = "space-y-1.5 text-sm font-medium";
const selectCls = "h-10 w-full rounded-md border bg-background px-3 text-sm";

function AdminPage() {
  const admin = useIsAdmin();
  const list = useServerFn(listAdminOpportunities);
  const changeStatus = useServerFn(setOpportunityStatus);
  const qc = useQueryClient();
  const query = useQuery({
    queryKey: ["admin-opportunities"],
    queryFn: () => list(),
    enabled: admin.data === true,
    retry: false,
  });
  const [editing, setEditing] = useState<Row | "new" | null>(null);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<"all" | OpportunityStatus>("all");

  if (admin.isPending)
    return (
      <div className="container-page flex min-h-60 items-center gap-2">
        <Loader2 className="animate-spin text-primary" />
        Vérification des droits…
      </div>
    );
  if (admin.isError)
    return (
      <div className="container-page space-y-4 py-12">
        <p role="alert">Impossible de vérifier vos permissions.</p>
        <Button onClick={() => void admin.refetch()}>Réessayer</Button>
      </div>
    );
  if (!admin.data)
    return (
      <div className="container-page py-20">
        <ShieldCheck className="mb-4 size-10 text-primary" />
        <h1 className="text-3xl">Accès réservé aux administrateurs</h1>
      </div>
    );

  async function act(row: Row, to: OpportunityStatus) {
    const verb =
      to === "published"
        ? "Publier (visible par tous les visiteurs)"
        : to === "archived"
          ? "Archiver (retirée du site public)"
          : "Repasser en brouillon";
    if (!window.confirm(`${verb} : « ${row.title} » ?`)) return;
    try {
      await changeStatus({ data: { id: row.id, status: to } });
      await qc.invalidateQueries({ queryKey: ["admin-opportunities"] });
      await qc.invalidateQueries({ queryKey: ["public-opportunities"] });
      await qc.invalidateQueries({ queryKey: ["public-opportunity", row.id] });
      toast.success(`Statut : ${OPPORTUNITY_STATUS_LABEL[to]}`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Action impossible.");
    }
  }

  const rows = (query.data ?? []).filter(
    (r) =>
      (status === "all" || r.status === status) &&
      `${r.title} ${r.organization}`.toLowerCase().includes(q.toLowerCase()),
  );
  return (
    <>
      <PageHeader
        eyebrow="Administration"
        title="Opportunités"
        description="Seules les opportunités publiées sont visibles par les visiteurs."
      />
      <section className="container-page space-y-6 py-10">
        <div className="flex flex-wrap items-center gap-3">
          <Input
            className="max-w-xs"
            placeholder="Rechercher un titre, un organisme"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label="Rechercher"
          />
          <select
            className={`${selectCls} max-w-48`}
            value={status}
            onChange={(e) => setStatus(e.target.value as typeof status)}
            aria-label="Filtrer par statut"
          >
            <option value="all">Tous les statuts</option>
            {Object.entries(OPPORTUNITY_STATUS_LABEL).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
          <Button onClick={() => setEditing("new")}>
            <Plus />
            Nouvelle opportunité
          </Button>
          <Button asChild variant="outline">
            <Link to="/admin-candidatures">Candidatures</Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/admin-annuaire">Gestion de l’annuaire</Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/admin-actualites">Actualités</Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/admin-insights">TERANGA INSIGHTS</Link>
          </Button>
          <Button asChild variant="ghost">
            <Link to="/growth" search={{ view: "overview" }}>
              TERANGA GROWTH AI
            </Link>
          </Button>
        </div>
        {editing && (
          <OpportunityEditor
            key={editing === "new" ? "new" : editing.id}
            row={editing === "new" ? undefined : editing}
            onDone={() => setEditing(null)}
          />
        )}
        {query.isPending ? (
          <p className="flex items-center gap-2">
            <Loader2 className="animate-spin" />
            Chargement…
          </p>
        ) : query.error ? (
          <div className="space-y-3">
            <p role="alert" className="text-destructive">
              Impossible de charger les opportunités.
            </p>
            <Button variant="outline" onClick={() => void query.refetch()}>
              Réessayer
            </Button>
          </div>
        ) : rows.length === 0 ? (
          <p className="rounded-xl border border-dashed p-8 text-center text-muted-foreground">
            {query.data?.length
              ? "Aucun résultat pour ces filtres."
              : "Aucune opportunité pour l'instant. Ajoutez la première opportunité vérifiée."}
          </p>
        ) : (
          <ul className="divide-y rounded-xl border bg-card">
            {rows.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center gap-3 p-4">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-primary-deep">{r.title}</p>
                  <p className="text-sm text-muted-foreground">
                    {r.organization} · {r.type}
                    {r.deadline
                      ? ` · clôture ${new Date(r.deadline).toLocaleDateString("fr-FR")}`
                      : ""}
                  </p>
                </div>
                <span
                  className={`rounded-md px-2 py-1 text-xs font-semibold ${r.status === "published" ? "bg-secondary text-primary" : r.status === "archived" ? "bg-muted text-muted-foreground" : "bg-gold-soft text-gold-foreground"}`}
                >
                  {OPPORTUNITY_STATUS_LABEL[r.status as OpportunityStatus]}
                </span>
                {r.status !== "published" ? (
                  <Button size="sm" variant="outline" onClick={() => setEditing(r)}>
                    Modifier
                  </Button>
                ) : (
                  <span className="text-xs text-muted-foreground">
                    Repasser en brouillon pour modifier
                  </span>
                )}
                {canChangeStatus(r.status as OpportunityStatus, "published") && (
                  <Button size="sm" onClick={() => act(r, "published")}>
                    Publier
                  </Button>
                )}
                {canChangeStatus(r.status as OpportunityStatus, "archived") && (
                  <Button size="sm" variant="ghost" onClick={() => act(r, "archived")}>
                    Archiver
                  </Button>
                )}
                {canChangeStatus(r.status as OpportunityStatus, "draft") && (
                  <Button size="sm" variant="ghost" onClick={() => act(r, "draft")}>
                    Brouillon
                  </Button>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

function OpportunityEditor({ row, onDone }: { row?: Row | undefined; onDone: () => void }) {
  const save = useServerFn(saveOpportunity);
  const qc = useQueryClient();
  const [form, setForm] = useState<OpportunityForm>(
    row
      ? {
          title: row.title,
          organization: row.organization,
          type: row.type,
          sector: row.sector,
          region: row.region,
          summary: row.summary,
          amount_text: row.amount_text ?? "",
          deadline: row.deadline ?? "",
          official_url: row.official_url ?? "",
          source: row.source,
          verified_at: row.verified_at ? row.verified_at.slice(0, 10) : "",
          criteria: row.opportunity_criteria.map((c) => c.label),
        }
      : emptyOpportunityForm,
  );
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const set = <K extends keyof OpportunityForm>(k: K, v: OpportunityForm[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  async function submit(e: FormEvent) {
    e.preventDefault();
    const parsed = opportunityFormSchema.safeParse(form);
    if (!parsed.success) {
      setErrors(parsed.error.issues.map((i) => i.message));
      return;
    }
    setErrors([]);
    setBusy(true);
    try {
      await save({ data: { ...(row ? { id: row.id } : {}), form: parsed.data } });
      await qc.invalidateQueries({ queryKey: ["admin-opportunities"] });
      await qc.invalidateQueries({ queryKey: ["public-opportunities"] });
      if (row) await qc.invalidateQueries({ queryKey: ["public-opportunity", row.id] });
      toast.success(row ? "Opportunité mise à jour." : "Brouillon créé (non public).");
      onDone();
    } catch (err) {
      setErrors([err instanceof Error ? err.message : "Enregistrement impossible."]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4 rounded-xl border bg-card p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">
          {row ? "Modifier l'opportunité" : "Nouvelle opportunité (brouillon)"}
        </h2>
        <Button type="button" variant="ghost" onClick={onDone}>
          Fermer
        </Button>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <label className={field}>
          Titre *
          <Input
            value={form.title}
            maxLength={200}
            onChange={(e) => set("title", e.target.value)}
          />
        </label>
        <label className={field}>
          Organisme *
          <Input
            value={form.organization}
            maxLength={200}
            onChange={(e) => set("organization", e.target.value)}
          />
        </label>
        <label className={field}>
          Type *
          <select
            className={selectCls}
            value={form.type}
            onChange={(e) => set("type", e.target.value as OpportunityForm["type"])}
          >
            {OPPORTUNITY_TYPES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <label className={field}>
          Secteur
          <Input
            value={form.sector}
            maxLength={100}
            onChange={(e) => set("sector", e.target.value)}
          />
        </label>
        <label className={field}>
          Région / pays *
          <Input
            value={form.region}
            maxLength={100}
            onChange={(e) => set("region", e.target.value)}
          />
        </label>
        <label className={field}>
          Montant / financement
          <Input
            value={form.amount_text}
            maxLength={200}
            onChange={(e) => set("amount_text", e.target.value)}
          />
        </label>
        <label className={field}>
          Date limite
          <Input
            type="date"
            value={form.deadline}
            onChange={(e) => set("deadline", e.target.value)}
          />
        </label>
        <label className={field}>
          Lien officiel
          <Input
            type="url"
            placeholder="https://"
            value={form.official_url}
            onChange={(e) => set("official_url", e.target.value)}
          />
        </label>
        <label className={field}>
          Source *
          <Input
            value={form.source}
            maxLength={500}
            onChange={(e) => set("source", e.target.value)}
          />
        </label>
        <label className={field}>
          Date de vérification
          <Input
            type="date"
            value={form.verified_at}
            onChange={(e) => set("verified_at", e.target.value)}
          />
        </label>
      </div>
      <label className={`${field} block`}>
        Résumé *
        <Textarea
          value={form.summary}
          maxLength={5000}
          onChange={(e) => set("summary", e.target.value)}
        />
      </label>
      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">Critères d'éligibilité (dans l'ordre)</legend>
        {form.criteria.map((c, i) => (
          <div key={i} className="flex gap-2">
            <span className="w-6 pt-2 text-sm text-muted-foreground">{i + 1}.</span>
            <Input
              value={c}
              maxLength={500}
              aria-label={`Critère ${i + 1}`}
              onChange={(e) =>
                set(
                  "criteria",
                  form.criteria.map((x, j) => (j === i ? e.target.value : x)),
                )
              }
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Retirer"
              onClick={() =>
                set(
                  "criteria",
                  form.criteria.filter((_, j) => j !== i),
                )
              }
            >
              <Trash2 />
            </Button>
          </div>
        ))}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => set("criteria", [...form.criteria, ""])}
        >
          <Plus />
          Ajouter un critère
        </Button>
      </fieldset>
      <p className="text-xs text-muted-foreground">
        La publication exige une source et une date de vérification. L'enregistrement ne publie
        jamais.
      </p>
      {errors.length > 0 && (
        <ul role="alert" className="list-disc pl-5 text-sm text-destructive">
          {errors.map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>
      )}
      <Button type="submit" disabled={busy}>
        {busy && <Loader2 className="animate-spin" />}Enregistrer
      </Button>
    </form>
  );
}
