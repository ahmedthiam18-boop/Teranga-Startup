import { useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Eye, Loader2, Plus, ShieldCheck, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/teranga/PageHeader";
import { NewsArticleBody } from "@/components/teranga/NewsArticleBody";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useIsAdmin } from "@/lib/auth";
import {
  archiveNewsArticle,
  listAdminNews,
  publishNewsArticle,
  saveNewsArticle,
} from "@/lib/news-admin.functions";
import {
  emptyNewsArticleForm,
  NEWS_CATEGORIES,
  NEWS_STATUS_LABEL,
  newsArticleFormSchema,
  newsDateLabel,
  slugifyNewsTitle,
  type NewsArticleForm,
  type NewsStatus,
} from "@/lib/news";

export const Route = createFileRoute("/_authenticated/admin-actualites")({
  head: () => ({
    meta: [
      { title: "Administration des actualités — TERANGA STARTUP" },
      {
        name: "description",
        content: "Cycle éditorial sécurisé des actualités de TERANGA STARTUP.",
      },
      { property: "og:title", content: "Administration des actualités — TERANGA STARTUP" },
      {
        property: "og:description",
        content: "Création, révision, publication et archivage des actualités.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminNewsPage,
});

type Row = Awaited<ReturnType<typeof listAdminNews>>[number];
const field = "space-y-1.5 text-sm font-medium";
const selectCls = "h-10 w-full rounded-md border bg-background px-3 text-sm";

function AdminNewsPage() {
  const admin = useIsAdmin();
  const list = useServerFn(listAdminNews);
  const publish = useServerFn(publishNewsArticle);
  const archive = useServerFn(archiveNewsArticle);
  const qc = useQueryClient();
  const query = useQuery({
    queryKey: ["admin-news"],
    queryFn: () => list(),
    enabled: admin.data === true,
    retry: false,
  });
  const [editing, setEditing] = useState<Row | "new" | null>(null);
  const [filter, setFilter] = useState("");

  if (admin.isPending)
    return (
      <p className="container-page flex min-h-60 items-center gap-2">
        <Loader2 className="animate-spin" />
        Vérification des droits…
      </p>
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

  async function invalidate(row?: Row) {
    await qc.invalidateQueries({ queryKey: ["admin-news"] });
    await qc.invalidateQueries({ queryKey: ["public-news"] });
    if (row) await qc.invalidateQueries({ queryKey: ["public-news-article", row.slug] });
  }
  async function changeStatus(row: Row, action: "publish" | "archive") {
    const message =
      action === "publish"
        ? `Publier maintenant « ${row.title} » et le rendre visible par tous les visiteurs ?`
        : `Archiver « ${row.title} » et le retirer du site public ?`;
    if (!window.confirm(message)) return;
    try {
      if (action === "publish") await publish({ data: { id: row.id } });
      else await archive({ data: { id: row.id } });
      await invalidate(row);
      toast.success(
        action === "publish" ? "Article publié." : "Article archivé et retiré du public.",
      );
      setEditing(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Action impossible.");
    }
  }

  const rows = (query.data ?? []).filter((row) =>
    `${row.title} ${row.author_name} ${row.category}`.toLowerCase().includes(filter.toLowerCase()),
  );
  return (
    <>
      <PageHeader
        eyebrow="Administration"
        title="Actualités"
        description="Brouillons, révision, programmation manuelle, publication et archivage. Aucun article n’est supprimé physiquement."
      />
      <section className="container-page space-y-6 py-10">
        <div className="flex flex-wrap items-center gap-3">
          <Input
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            aria-label="Rechercher un article"
            placeholder="Titre, auteur, catégorie"
            className="max-w-sm"
          />
          <Button onClick={() => setEditing("new")}>
            <Plus />
            Nouvel article
          </Button>
          <Button asChild variant="outline">
            <Link to="/admin">Opportunités</Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/actualites" search={{}}>
              Voir la page publique
            </Link>
          </Button>
        </div>
        <p className="rounded-xl border bg-gold-soft p-4 text-sm text-gold-foreground">
          La publication automatique des articles programmés n’est pas activée. Le statut Programmé
          prépare la date ; un administrateur doit ensuite cliquer sur Publier.
        </p>
        {editing && (
          <NewsEditor
            key={editing === "new" ? "new" : editing.id}
            row={editing === "new" ? undefined : editing}
            onDone={() => setEditing(null)}
            onSaved={invalidate}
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
              Impossible de charger les articles.
            </p>
            <Button variant="outline" onClick={() => void query.refetch()}>
              Réessayer
            </Button>
          </div>
        ) : rows.length === 0 ? (
          <p className="rounded-xl border border-dashed p-8 text-center text-muted-foreground">
            {query.data?.length
              ? "Aucun résultat pour cette recherche."
              : "Aucun article. Créez un premier brouillon sourcé ; rien ne sera public avant publication."}
          </p>
        ) : (
          <ul className="divide-y rounded-xl border bg-card">
            {rows.map((row) => (
              <li
                key={row.id}
                className="flex flex-col gap-3 p-4 sm:flex-row sm:flex-wrap sm:items-center"
              >
                <div className="w-full min-w-0 sm:flex-1">
                  <p className="break-words font-semibold text-primary-deep">{row.title}</p>
                  <p className="text-sm text-muted-foreground">
                    {row.category} · {row.author_name}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Modifié le {newsDateLabel(row.updated_at)}
                    {row.published_at ? ` · publié le ${newsDateLabel(row.published_at)}` : ""}
                  </p>
                </div>
                <span
                  className={`rounded-md px-2 py-1 text-xs font-semibold ${row.status === "published" ? "bg-secondary text-primary" : row.status === "archived" ? "bg-muted text-muted-foreground" : "bg-gold-soft text-gold-foreground"}`}
                >
                  {NEWS_STATUS_LABEL[row.status as NewsStatus]}
                </span>
                <Button size="sm" variant="outline" onClick={() => setEditing(row)}>
                  <Eye />
                  {row.status === "published" ? "Modifier en direct" : "Modifier / aperçu"}
                </Button>
                {row.status !== "published" && row.status !== "archived" && (
                  <Button size="sm" onClick={() => void changeStatus(row, "publish")}>
                    Publier
                  </Button>
                )}
                {row.status !== "archived" && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => void changeStatus(row, "archive")}
                  >
                    Archiver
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

function NewsEditor({
  row,
  onDone,
  onSaved,
}: {
  row?: Row | undefined;
  onDone: () => void;
  onSaved: (row?: Row) => Promise<void>;
}) {
  const save = useServerFn(saveNewsArticle);
  const [preview, setPreview] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [form, setForm] = useState<NewsArticleForm>(() =>
    row
      ? {
          slug: row.slug,
          title: row.title,
          summary: row.summary,
          content: row.content,
          cover_image_url: row.cover_image_url ?? "",
          category: row.category,
          author_name: row.author_name,
          sources: row.sources,
          status: row.status as NewsStatus,
          scheduled_for: row.scheduled_for?.slice(0, 16) ?? "",
        }
      : emptyNewsArticleForm,
  );
  const set = <K extends keyof NewsArticleForm>(key: K, value: NewsArticleForm[K]) =>
    setForm((current) => ({ ...current, [key]: value }));
  const editableStatuses: NewsStatus[] =
    row?.status === "published"
      ? ["published"]
      : row?.status === "archived"
        ? ["archived"]
        : ["draft", "review", "scheduled"];
  const categories = [...new Set([...NEWS_CATEGORIES, form.category])];

  async function submit(event: FormEvent) {
    event.preventDefault();
    const normalized = {
      ...form,
      scheduled_for:
        form.status === "scheduled" && form.scheduled_for
          ? new Date(`${form.scheduled_for}:00Z`).toISOString()
          : "",
    };
    const parsed = newsArticleFormSchema.safeParse(normalized);
    if (!parsed.success) {
      setErrors(parsed.error.issues.map((issue) => issue.message));
      return;
    }
    setBusy(true);
    setErrors([]);
    try {
      await save({ data: { ...(row ? { id: row.id } : {}), form: parsed.data } });
      await onSaved(row);
      toast.success(row ? "Article enregistré." : "Brouillon créé, non visible publiquement.");
      onDone();
    } catch (error) {
      setErrors([error instanceof Error ? error.message : "Enregistrement impossible."]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5 rounded-2xl border bg-card p-5 md:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">{row ? "Modifier l’article" : "Nouvel article"}</h2>
        <div className="flex gap-2">
          <Button type="button" variant="outline" onClick={() => setPreview(!preview)}>
            <Eye />
            {preview ? "Formulaire" : "Aperçu"}
          </Button>
          <Button type="button" variant="ghost" onClick={onDone}>
            Fermer
          </Button>
        </div>
      </div>
      {preview ? (
        <article className="rounded-xl border bg-background p-5">
          <span className="text-sm font-semibold text-primary">{form.category}</span>
          <h3 className="mt-3 text-3xl text-primary-deep">{form.title || "Titre à compléter"}</h3>
          <p className="mt-3 text-muted-foreground">{form.summary || "Résumé à compléter"}</p>
          <p className="mt-3 text-sm">{form.author_name || "Auteur à compléter"}</p>
          {form.cover_image_url && (
            <img
              src={form.cover_image_url}
              alt="Aperçu de la couverture"
              className="mt-5 max-h-96 w-full rounded-xl object-cover"
            />
          )}
          <NewsArticleBody content={form.content || "Contenu à compléter."} />
          <h4 className="mt-8 font-semibold">Sources</h4>
          <ul className="mt-2 list-disc pl-5 text-sm">
            {form.sources.map((source) => (
              <li key={`${source.label}-${source.url}`}>{source.label || "Source à compléter"}</li>
            ))}
          </ul>
        </article>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            <label className={field}>
              Titre *
              <Input
                required
                value={form.title}
                maxLength={200}
                onChange={(event) => {
                  set("title", event.target.value);
                  if (!row) set("slug", slugifyNewsTitle(event.target.value));
                }}
              />
            </label>
            <label className={field}>
              Slug unique *
              <Input
                required
                value={form.slug}
                maxLength={180}
                pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
                onChange={(event) => set("slug", event.target.value)}
              />
            </label>
            <label className={field}>
              Catégorie *
              <Input
                required
                list="news-categories"
                value={form.category}
                maxLength={100}
                onChange={(event) => set("category", event.target.value)}
              />
              <datalist id="news-categories">
                {categories.map((category) => (
                  <option key={category}>{category}</option>
                ))}
              </datalist>
            </label>
            <label className={field}>
              Auteur / organisation *
              <Input
                required
                value={form.author_name}
                maxLength={160}
                onChange={(event) => set("author_name", event.target.value)}
              />
            </label>
            <label className={field}>
              Statut
              <select
                value={form.status}
                onChange={(event) => set("status", event.target.value as NewsStatus)}
                className={selectCls}
              >
                {editableStatuses.map((status) => (
                  <option key={status} value={status}>
                    {NEWS_STATUS_LABEL[status]}
                  </option>
                ))}
              </select>
            </label>
            {form.status === "scheduled" && (
              <label className={field}>
                Date prévue (UTC) *
                <Input
                  required
                  type="datetime-local"
                  value={form.scheduled_for}
                  onChange={(event) => set("scheduled_for", event.target.value)}
                />
              </label>
            )}
            <label className={`${field} md:col-span-2`}>
              URL de couverture (https recommandé)
              <Input
                type="url"
                value={form.cover_image_url}
                maxLength={2000}
                placeholder="https://…"
                onChange={(event) => set("cover_image_url", event.target.value)}
              />
              <span className="text-xs font-normal text-muted-foreground">
                Aucun stockage d’images n’est configuré. Utilisez une URL dont vous avez les droits
                ; format de partage recommandé : 1200 × 630.
              </span>
            </label>
          </div>
          <label className={`${field} block`}>
            Résumé *
            <Textarea
              required
              value={form.summary}
              maxLength={500}
              rows={3}
              onChange={(event) => set("summary", event.target.value)}
            />
          </label>
          <label className={`${field} block`}>
            Contenu *
            <Textarea
              required
              value={form.content}
              maxLength={50000}
              rows={14}
              onChange={(event) => set("content", event.target.value)}
            />
            <span className="text-xs font-normal text-muted-foreground">
              Texte sécurisé : paragraphes, titres avec « ## » et listes avec « - ». Le HTML n’est
              jamais exécuté.
            </span>
          </label>
          <fieldset className="space-y-3">
            <legend className="text-sm font-medium">
              Sources / références à vérifier (au moins une pour publier)
            </legend>
            <p className="text-xs text-muted-foreground">
              Vérifiez chaque source avant publication. Son enregistrement ne constitue pas une
              validation du contenu.
            </p>
            {form.sources.map((source, index) => (
              <div
                key={index}
                className="grid gap-2 rounded-xl border p-3 md:grid-cols-[1fr_2fr_auto]"
              >
                <Input
                  aria-label={`Nom de la source ${index + 1}`}
                  value={source.label}
                  maxLength={200}
                  placeholder="Nom de la source"
                  onChange={(event) =>
                    set(
                      "sources",
                      form.sources.map((item, i) =>
                        i === index ? { ...item, label: event.target.value } : item,
                      ),
                    )
                  }
                />
                <Input
                  aria-label={`URL de la source ${index + 1}`}
                  type="url"
                  value={source.url}
                  maxLength={2000}
                  placeholder="https://…"
                  onChange={(event) =>
                    set(
                      "sources",
                      form.sources.map((item, i) =>
                        i === index ? { ...item, url: event.target.value } : item,
                      ),
                    )
                  }
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Retirer la source ${index + 1}`}
                  onClick={() =>
                    set(
                      "sources",
                      form.sources.filter((_, i) => i !== index),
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
              onClick={() => set("sources", [...form.sources, { label: "", url: "" }])}
            >
              <Plus />
              Ajouter une source
            </Button>
          </fieldset>
        </>
      )}
      {row && (
        <details className="text-xs text-muted-foreground">
          <summary>Traçabilité</summary>
          <dl className="mt-2 grid gap-2 md:grid-cols-2">
            <div>Créé par : {row.created_by}</div>
            <div>Créé le : {newsDateLabel(row.created_at)}</div>
            <div>Modifié par : {row.updated_by}</div>
            <div>Publié par : {row.published_by ?? "Non publié"}</div>
          </dl>
        </details>
      )}
      {row?.status === "published" && (
        <p className="text-sm text-gold-foreground">
          Attention : enregistrer modifie immédiatement l’article public. Utilisez l’aperçu avant
          d’enregistrer.
        </p>
      )}
      {errors.length > 0 && (
        <ul role="alert" className="list-disc pl-5 text-sm text-destructive">
          {errors.map((error) => (
            <li key={error}>{error}</li>
          ))}
        </ul>
      )}
      <Button type="submit" disabled={busy || preview}>
        {busy && <Loader2 className="animate-spin" />}Enregistrer sans changer la visibilité
      </Button>
    </form>
  );
}
