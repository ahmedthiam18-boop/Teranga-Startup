import { useState, type FormEvent, type ReactNode } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { CheckCircle2, CircleAlert, Loader2, Plus, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/teranga/PageHeader";
import { ProposalModeration } from "@/components/teranga/ProposalModeration";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useIsAdmin } from "@/lib/auth";
import { listAdminOrgs, listOrgEvents, saveOrg, transitionOrg } from "@/lib/ecosystem.functions";
import {
  ORG_CATEGORIES,
  ORG_CATEGORY_LABEL,
  ORG_STATUSES,
  ORG_STATUS_LABEL,
  ORG_TRANSITIONS,
  controlChecklist,
  emptyOrgForm,
  needsReason,
  orgFormSchema,
  slugify,
  type OrgCategory,
  type OrgForm,
  type OrgStatus,
} from "@/lib/ecosystem";

export const Route = createFileRoute("/_authenticated/admin-annuaire")({
  head: () => ({
    meta: [
      { title: "File de vérification de l'annuaire — TERANGA STARTUP" },
      {
        name: "description",
        content: "Référencer, vérifier, valider et publier les structures de l'annuaire.",
      },
      { property: "og:title", content: "File de vérification de l'annuaire — TERANGA STARTUP" },
      { property: "og:description", content: "Gestion des fiches de l'écosystème." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminDirectory,
});

type Row = Awaited<ReturnType<typeof listAdminOrgs>>[number];
const selectCls = "h-10 w-full rounded-md border bg-background px-3 text-sm";
const ACTION_LABEL: Record<OrgStatus, string> = {
  pending_review: "Envoyer en vérification",
  verified: "Valider la vérification",
  published: "Publier",
  archived: "Archiver",
  draft: "Repasser en brouillon",
};
const invalidatePublic = (qc: ReturnType<typeof useQueryClient>) => {
  qc.removeQueries({ queryKey: ["ecosystem-directory"] });
  qc.removeQueries({ queryKey: ["ecosystem-entry"] });
};

function AdminDirectory() {
  const admin = useIsAdmin();
  const list = useServerFn(listAdminOrgs);
  const [editing, setEditing] = useState<Row | "new" | null>(null);
  const [reviewing, setReviewing] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<OrgStatus | "all">("all");
  const query = useQuery({
    queryKey: ["admin-orgs"],
    queryFn: () => list(),
    enabled: admin.data === true,
  });

  if (admin.isPending)
    return (
      <p className="container-page flex items-center gap-2 py-20">
        <Loader2 className="animate-spin" /> Vérification des permissions…
      </p>
    );
  if (!admin.data)
    return (
      <div className="container-page py-20">
        <ShieldCheck className="mb-4 size-10 text-primary" />
        <h1 className="text-3xl">Accès réservé aux administrateurs</h1>
      </div>
    );

  const all = query.data ?? [];
  const count = (s: OrgStatus) => all.filter((r) => r.status === s).length;
  const rows = all.filter(
    (r) =>
      (status === "all" || r.status === status) &&
      `${r.name} ${r.city} ${r.region}`.toLowerCase().includes(q.toLowerCase()),
  );
  const current = all.find((r) => r.id === reviewing);
  return (
    <>
      <PageHeader
        eyebrow="Administration"
        title="File de vérification de l'annuaire"
        description="Brouillon → À vérifier → Vérifiée → Publiée. Chaque étape est contrôlée par la base et journalisée."
      />
      <section className="container-page space-y-6 py-10">
        <Button asChild variant="outline">
          <a href="#propositions">Propositions reçues</a>
        </Button>
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Statuts">
          {(["all", ...ORG_STATUSES] as const).map((s) => (
            <button
              key={s}
              role="tab"
              aria-selected={status === s}
              onClick={() => setStatus(s)}
              className={`rounded-full border px-4 py-2 text-sm font-medium ${status === s ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:border-primary"}`}
            >
              {s === "all" ? `Toutes (${all.length})` : `${ORG_STATUS_LABEL[s]} (${count(s)})`}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Input
            className="max-w-xs"
            placeholder="Rechercher une fiche"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label="Rechercher"
          />
          <Button
            onClick={() => {
              setReviewing(null);
              setEditing("new");
            }}
          >
            <Plus />
            Nouvelle fiche
          </Button>
          <Button asChild variant="outline">
            <Link to="/admin">Opportunités</Link>
          </Button>
        </div>
        {editing && (
          <OrgEditor
            key={editing === "new" ? "new" : editing.id}
            row={editing === "new" ? undefined : editing}
            onDone={() => setEditing(null)}
          />
        )}
        {current && !editing && (
          <ControlSheet key={current.id} row={current} onClose={() => setReviewing(null)} />
        )}
        {query.isPending ? (
          <p className="flex items-center gap-2">
            <Loader2 className="animate-spin" />
            Chargement…
          </p>
        ) : query.error ? (
          <div className="space-y-3">
            <p role="alert" className="text-destructive">
              Impossible de charger les fiches.
            </p>
            <Button variant="outline" onClick={() => void query.refetch()}>
              Réessayer
            </Button>
          </div>
        ) : rows.length === 0 ? (
          <p className="rounded-xl border border-dashed p-8 text-center text-muted-foreground">
            {all.length
              ? "Aucune fiche dans cette vue."
              : "Aucune fiche pour l'instant. Ajoutez une structure uniquement à partir d'une source officielle."}
          </p>
        ) : (
          <ul className="divide-y rounded-xl border bg-card">
            {rows.map((r) => {
              const missing = controlChecklist(r).filter((c) => !c.ok).length;
              return (
                <li key={r.id} className="flex flex-wrap items-center gap-3 p-4">
                  <div className="min-w-0 flex-1">
                    <p className="break-words font-semibold text-primary-deep">{r.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {ORG_CATEGORY_LABEL[r.category as OrgCategory]} ·{" "}
                      {missing ? `${missing} point(s) de contrôle manquant(s)` : "contrôle complet"}
                    </p>
                    {r.review_reason && (
                      <p className="mt-1 text-sm text-destructive">
                        À compléter : {r.review_reason}
                      </p>
                    )}
                  </div>
                  <StatusPill status={r.status as OrgStatus} />
                  <Button
                    size="sm"
                    onClick={() => {
                      setEditing(null);
                      setReviewing(r.id);
                    }}
                  >
                    Fiche de contrôle
                  </Button>
                  {(r.status === "draft" || r.status === "pending_review") && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setReviewing(null);
                        setEditing(r);
                      }}
                    >
                      Modifier
                    </Button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
        <div id="propositions">
          <ProposalModeration />
        </div>
      </section>
    </>
  );
}

function StatusPill({ status }: { status: OrgStatus }) {
  const cls =
    status === "published"
      ? "bg-primary text-primary-foreground"
      : status === "verified"
        ? "bg-secondary text-primary"
        : status === "pending_review"
          ? "bg-accent text-accent-foreground"
          : status === "archived"
            ? "bg-muted text-muted-foreground"
            : "bg-gold-soft text-gold-foreground";
  return (
    <span className={`rounded-md px-2 py-1 text-xs font-semibold ${cls}`}>
      {ORG_STATUS_LABEL[status]}
    </span>
  );
}

function ControlSheet({ row, onClose }: { row: Row; onClose: () => void }) {
  const qc = useQueryClient();
  const transition = useServerFn(transitionOrg);
  const events = useServerFn(listOrgEvents);
  const history = useQuery({
    queryKey: ["admin-org-events", row.id],
    queryFn: () => events({ data: { id: row.id } }),
  });
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const status = row.status as OrgStatus;
  const checks = controlChecklist(row);
  const complete = checks.every((c) => c.ok);

  async function go(to: OrgStatus) {
    if (needsReason(status, to) && !note.trim()) {
      toast.error("Indiquez le motif de correction (note interne).");
      return;
    }
    const warn = to === "published" ? " La fiche sera visible par tous les visiteurs." : "";
    if (!window.confirm(`${ACTION_LABEL[to]} : « ${row.name} » ?${warn}`)) return;
    setBusy(true);
    try {
      await transition({ data: { id: row.id, to, note } });
      setNote("");
      await qc.invalidateQueries({ queryKey: ["admin-orgs"] });
      await qc.invalidateQueries({ queryKey: ["admin-org-events", row.id] });
      invalidatePublic(qc);
      toast.success(`Statut : ${ORG_STATUS_LABEL[to]}`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Action impossible.");
    } finally {
      setBusy(false);
    }
  }

  const info = (label: string, value: ReactNode) => (
    <div className="min-w-0">
      <dt className="text-xs uppercase text-muted-foreground">{label}</dt>
      <dd className="break-words text-sm">
        {value || <span className="text-destructive">Non renseigné</span>}
      </dd>
    </div>
  );
  return (
    <section aria-label="Fiche de contrôle" className="space-y-5 rounded-2xl border bg-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="break-words text-xl">Fiche de contrôle — {row.name}</h2>
        <div className="flex items-center gap-2">
          <StatusPill status={status} />
          <Button size="sm" variant="ghost" onClick={onClose}>
            Fermer
          </Button>
        </div>
      </div>
      <dl className="grid gap-4 sm:grid-cols-2">
        {info("Identité officielle", row.name)}
        {info("Catégorie", ORG_CATEGORY_LABEL[row.category as OrgCategory])}
        {info("Région / ville", [row.city, row.region].filter(Boolean).join(", "))}
        {info("Site officiel", row.website)}
        {info(
          "Source URL",
          row.source_url && (
            <a
              className="underline"
              href={row.source_url}
              target="_blank"
              rel="noopener noreferrer nofollow"
            >
              {row.source_url}
            </a>
          ),
        )}
        {info("Source probante", row.verification_source)}
        {info("Date de vérification", row.verified_at)}
        {info(
          "Validation admin",
          row.validated_at ? new Date(row.validated_at).toLocaleString("fr-FR") : "",
        )}
        <div className="sm:col-span-2">{info("Description factuelle", row.description)}</div>
      </dl>
      <ul className="grid gap-2 sm:grid-cols-2">
        {checks.map((c) => (
          <li
            key={c.key}
            className={`flex items-center gap-2 text-sm ${c.ok ? "text-primary" : "text-destructive"}`}
          >
            {c.ok ? <CheckCircle2 className="size-4" /> : <CircleAlert className="size-4" />}{" "}
            {c.label}
          </li>
        ))}
      </ul>
      {row.review_reason && (
        <p className="rounded-lg bg-muted p-3 text-sm">
          Dernier motif à compléter : {row.review_reason}
        </p>
      )}
      {row.internal_notes && (
        <p className="whitespace-pre-line rounded-lg bg-muted p-3 text-sm">
          Notes internes : {row.internal_notes}
        </p>
      )}
      <label className="block space-y-1 text-sm">
        <span className="font-medium">
          Note / motif (interne, jamais public ; requis pour demander une correction)
        </span>
        <Textarea
          rows={2}
          maxLength={1000}
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </label>
      {!complete && ORG_TRANSITIONS[status].some((t) => t !== "draft" && t !== "archived") && (
        <p className="text-sm text-destructive">
          Contrôle incomplet : complétez la fiche avant de la faire avancer.
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        {ORG_TRANSITIONS[status].map((to) => (
          <Button
            key={to}
            size="sm"
            disabled={busy || (!complete && to !== "draft" && to !== "archived")}
            variant={
              to === "published" || to === "verified"
                ? "default"
                : to === "draft"
                  ? "outline"
                  : "ghost"
            }
            onClick={() => void go(to)}
          >
            {needsReason(status, to)
              ? "Demander une correction"
              : status === "published" && to === "draft"
                ? "Dépublier"
                : ACTION_LABEL[to]}
          </Button>
        ))}
      </div>
      <div>
        <h3 className="mb-2 font-semibold">Historique (interne)</h3>
        {history.isPending ? (
          <p className="text-sm text-muted-foreground">Chargement…</p>
        ) : history.error ? (
          <p className="text-sm text-destructive">Historique indisponible.</p>
        ) : history.data?.length ? (
          <ol className="space-y-1 text-sm">
            {history.data.map((e) => (
              <li key={e.id}>
                {new Date(e.created_at).toLocaleString("fr-FR")} :{" "}
                {e.from_status ? ORG_STATUS_LABEL[e.from_status as OrgStatus] : "—"} →{" "}
                {ORG_STATUS_LABEL[e.to_status as OrgStatus]}
                {e.note && ` — ${e.note}`}
              </li>
            ))}
          </ol>
        ) : (
          <p className="text-sm text-muted-foreground">
            Aucun changement de statut pour l'instant.
          </p>
        )}
      </div>
    </section>
  );
}

function OrgEditor({ row, onDone }: { row: Row | undefined; onDone: () => void }) {
  const save = useServerFn(saveOrg);
  const qc = useQueryClient();
  const [form, setForm] = useState<OrgForm>(
    row
      ? {
          name: row.name,
          slug: row.slug,
          category: row.category as OrgCategory,
          description: row.description,
          region: row.region,
          city: row.city,
          website: row.website ?? "",
          logo_url: row.logo_url ?? "",
          source_url: row.source_url ?? "",
          verification_source: row.verification_source,
          verified_at: row.verified_at ?? "",
        }
      : emptyOrgForm,
  );
  const [notes, setNotes] = useState(row?.internal_notes ?? "");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const set = <K extends keyof OrgForm>(k: K, v: OrgForm[K]) => setForm((f) => ({ ...f, [k]: v }));

  async function submit(e: FormEvent) {
    e.preventDefault();
    const parsed = orgFormSchema.safeParse({ ...form, slug: form.slug || slugify(form.name) });
    if (!parsed.success) {
      setErrors(Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), i.message])));
      return;
    }
    setErrors({});
    setBusy(true);
    try {
      await save({ data: { id: row?.id, form: parsed.data, internal_notes: notes } });
      await qc.invalidateQueries({ queryKey: ["admin-orgs"] });
      invalidatePublic(qc);
      toast.success(row ? "Fiche enregistrée." : "Fiche créée en brouillon.");
      onDone();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Enregistrement impossible.");
    } finally {
      setBusy(false);
    }
  }

  const field = (k: keyof OrgForm, label: string, node: ReactNode) => (
    <label className="space-y-1 text-sm">
      <span className="font-medium">{label}</span>
      {node}
      {errors[k] && <span className="block text-destructive">{errors[k]}</span>}
    </label>
  );
  return (
    <form
      onSubmit={submit}
      className="grid gap-4 rounded-2xl border bg-card p-5 md:grid-cols-2"
      noValidate
    >
      <h2 className="text-xl md:col-span-2">
        {row ? "Modifier la fiche" : "Nouvelle fiche (brouillon)"}
      </h2>
      {field(
        "name",
        "Nom officiel *",
        <Input value={form.name} onChange={(e) => set("name", e.target.value)} />,
      )}
      {field(
        "slug",
        "Identifiant d'URL (auto si vide)",
        <Input
          value={form.slug}
          placeholder={slugify(form.name)}
          onChange={(e) => set("slug", e.target.value)}
        />,
      )}
      {field(
        "category",
        "Catégorie *",
        <select
          className={selectCls}
          value={form.category}
          onChange={(e) => set("category", e.target.value as OrgCategory)}
        >
          {ORG_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {ORG_CATEGORY_LABEL[c]}
            </option>
          ))}
        </select>,
      )}
      {field(
        "region",
        "Région",
        <Input value={form.region} onChange={(e) => set("region", e.target.value)} />,
      )}
      {field(
        "city",
        "Ville",
        <Input value={form.city} onChange={(e) => set("city", e.target.value)} />,
      )}
      {field(
        "website",
        "Site officiel",
        <Input
          value={form.website}
          placeholder="https://"
          onChange={(e) => set("website", e.target.value)}
        />,
      )}
      <div className="md:col-span-2">
        {field(
          "description",
          "Description factuelle",
          <Textarea
            rows={4}
            value={form.description}
            onChange={(e) => set("description", e.target.value)}
          />,
        )}
      </div>
      {field(
        "source_url",
        "Source URL précise (page consultable)",
        <Input
          value={form.source_url}
          placeholder="https://"
          onChange={(e) => set("source_url", e.target.value)}
        />,
      )}
      {field(
        "verification_source",
        "Source probante (description)",
        <Input
          value={form.verification_source}
          placeholder="Ex. page « À propos » du site officiel"
          onChange={(e) => set("verification_source", e.target.value)}
        />,
      )}
      {field(
        "verified_at",
        "Date de vérification",
        <Input
          type="date"
          value={form.verified_at}
          onChange={(e) => set("verified_at", e.target.value)}
        />,
      )}
      {field(
        "logo_url",
        "Logo (URL https officielle, facultatif)",
        <Input value={form.logo_url} onChange={(e) => set("logo_url", e.target.value)} />,
      )}
      <label className="space-y-1 text-sm md:col-span-2">
        <span className="font-medium">Notes internes (jamais publiques)</span>
        <Textarea
          rows={3}
          maxLength={4000}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </label>
      <p className="text-xs text-muted-foreground md:col-span-2">
        Ne saisissez aucune coordonnée privée (email, téléphone, personne de contact) : les champs
        de la fiche deviennent publics à la publication.
      </p>
      <div className="flex gap-3 md:col-span-2">
        <Button type="submit" disabled={busy}>
          {busy && <Loader2 className="animate-spin" />}Enregistrer
        </Button>
        <Button type="button" variant="ghost" onClick={onDone}>
          Annuler
        </Button>
      </div>
    </form>
  );
}
