import { useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Loader2, Plus, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/teranga/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useIsAdmin } from "@/lib/auth";
import { listAdminOrgs, saveOrg, setOrgStatus } from "@/lib/ecosystem.functions";
import {
  ORG_CATEGORIES,
  ORG_CATEGORY_LABEL,
  ORG_STATUS_LABEL,
  canChangeOrgStatus,
  emptyOrgForm,
  orgFormSchema,
  slugify,
  type OrgCategory,
  type OrgForm,
  type OrgStatus,
} from "@/lib/ecosystem";

export const Route = createFileRoute("/_authenticated/admin-annuaire")({
  head: () => ({
    meta: [
      { title: "Administration de l'annuaire — TERANGA STARTUP" },
      {
        name: "description",
        content: "Créer, vérifier, publier et archiver les fiches de l'annuaire.",
      },
      { property: "og:title", content: "Administration de l'annuaire — TERANGA STARTUP" },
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

function AdminDirectory() {
  const admin = useIsAdmin();
  const list = useServerFn(listAdminOrgs);
  const changeStatus = useServerFn(setOrgStatus);
  const qc = useQueryClient();
  const [editing, setEditing] = useState<Row | "new" | null>(null);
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

  async function act(row: Row, to: OrgStatus) {
    const verb =
      to === "published"
        ? "Publier (visible par tous)"
        : to === "archived"
          ? "Archiver"
          : "Repasser en brouillon";
    if (!window.confirm(`${verb} : « ${row.name} » ?`)) return;
    try {
      await changeStatus({ data: { id: row.id, status: to } });
      await qc.invalidateQueries({ queryKey: ["admin-orgs"] });
      qc.removeQueries({ queryKey: ["ecosystem-directory"] });
      qc.removeQueries({ queryKey: ["ecosystem-entry"] });
      toast.success(`Statut : ${ORG_STATUS_LABEL[to]}`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Action impossible.");
    }
  }

  const rows = (query.data ?? []).filter(
    (r) =>
      (status === "all" || r.status === status) &&
      `${r.name} ${r.city} ${r.region}`.toLowerCase().includes(q.toLowerCase()),
  );
  return (
    <>
      <PageHeader
        eyebrow="Administration"
        title="Annuaire de l'écosystème"
        description="Les fiches commencent en brouillon. Publication possible seulement avec description, source et date de vérification."
      />
      <section className="container-page space-y-6 py-10">
        <div className="flex flex-wrap items-center gap-3">
          <Input
            className="max-w-xs"
            placeholder="Rechercher une fiche"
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
            {Object.entries(ORG_STATUS_LABEL).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
          <Button onClick={() => setEditing("new")}>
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
            {query.data?.length
              ? "Aucun résultat pour ces filtres."
              : "Aucune fiche pour l'instant. Ajoutez la première structure vérifiée."}
          </p>
        ) : (
          <ul className="divide-y rounded-xl border bg-card">
            {rows.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center gap-3 p-4">
                <div className="min-w-0 flex-1">
                  <p className="break-words font-semibold text-primary-deep">{r.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {ORG_CATEGORY_LABEL[r.category as OrgCategory]} · /{r.slug}
                    {r.verification_source
                      ? ` · source : ${r.verification_source}`
                      : " · source non renseignée"}
                  </p>
                </div>
                <span
                  className={`rounded-md px-2 py-1 text-xs font-semibold ${r.status === "published" ? "bg-secondary text-primary" : r.status === "archived" ? "bg-muted text-muted-foreground" : "bg-gold-soft text-gold-foreground"}`}
                >
                  {ORG_STATUS_LABEL[r.status as OrgStatus]}
                </span>
                <Button size="sm" variant="outline" onClick={() => setEditing(r)}>
                  Modifier
                </Button>
                {(["published", "draft", "archived"] as const)
                  .filter((to) => canChangeOrgStatus(r.status as OrgStatus, to))
                  .map((to) => (
                    <Button
                      key={to}
                      size="sm"
                      variant={to === "published" ? "default" : "ghost"}
                      onClick={() => void act(r, to)}
                    >
                      {to === "published"
                        ? "Publier"
                        : to === "archived"
                          ? "Archiver"
                          : "Brouillon"}
                    </Button>
                  ))}
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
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
          verification_source: row.verification_source,
          verified_at: row.verified_at ?? "",
        }
      : emptyOrgForm,
  );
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
      await save({ data: { id: row?.id, form: parsed.data } });
      await qc.invalidateQueries({ queryKey: ["admin-orgs"] });
      qc.removeQueries({ queryKey: ["ecosystem-directory"] });
      qc.removeQueries({ queryKey: ["ecosystem-entry"] });
      toast.success(row ? "Fiche enregistrée." : "Fiche créée en brouillon.");
      onDone();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Enregistrement impossible.");
    } finally {
      setBusy(false);
    }
  }

  const field = (k: keyof OrgForm, label: string, node: React.ReactNode) => (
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
        "Nom *",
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
        "Site web",
        <Input
          value={form.website}
          placeholder="https://"
          onChange={(e) => set("website", e.target.value)}
        />,
      )}
      <div className="md:col-span-2">
        {field(
          "description",
          "Description (requise pour publier)",
          <Textarea
            rows={4}
            value={form.description}
            onChange={(e) => set("description", e.target.value)}
          />,
        )}
      </div>
      {field(
        "verification_source",
        "Source de vérification (requise pour publier)",
        <Input
          value={form.verification_source}
          placeholder="URL officielle ou référence"
          onChange={(e) => set("verification_source", e.target.value)}
        />,
      )}
      {field(
        "verified_at",
        "Date de vérification (requise pour publier)",
        <Input
          type="date"
          value={form.verified_at}
          onChange={(e) => set("verified_at", e.target.value)}
        />,
      )}
      {field(
        "logo_url",
        "Logo (URL https d'une ressource officielle, facultatif)",
        <Input value={form.logo_url} onChange={(e) => set("logo_url", e.target.value)} />,
      )}
      <p className="text-xs text-muted-foreground md:col-span-2">
        Ne saisissez aucune coordonnée privée (email, téléphone, personne de contact) : toutes les
        informations de la fiche deviennent publiques à la publication.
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
