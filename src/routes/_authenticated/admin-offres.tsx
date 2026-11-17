import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Plus, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useAuth, useIsAdmin } from "@/lib/auth";
import { AdminTrials } from "@/components/teranga/commercial/AdminTrials";
import { getAdminCommercial, saveCommercial } from "@/lib/commercial/functions";
import {
  audiences,
  launchOffers,
  priceLabel,
  saveSchema,
  type Offer,
} from "@/lib/commercial/model";

export const Route = createFileRoute("/_authenticated/admin-offres")({
  head: () => ({
    meta: [
      { title: "Administration commerciale — TERANGA STARTUP" },
      {
        name: "description",
        content: "Gestion privée des offres, demandes et abonnements manuels.",
      },
      { property: "og:title", content: "Administration commerciale — TERANGA STARTUP" },
      { property: "og:description", content: "Gestion commerciale réservée aux administrateurs." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminOffersPage,
});
type Data = Awaited<ReturnType<typeof getAdminCommercial>>;
type Edit =
  | { entity: "offer"; row?: Offer }
  | { entity: "request"; row: Data["requests"][number] }
  | { entity: "subscription"; row?: Data["subscriptions"][number] };
const requestStatuses = [
  ["nouvelle", "Nouvelle"],
  ["contactee", "Contactée"],
  ["en_cours", "En cours"],
  ["cloturee", "Clôturée"],
] as const;
const subscriptionStatuses = [
  ["en_attente", "En attente"],
  ["essai", "Essai"],
  ["actif", "Actif"],
  ["suspendu", "Suspendu"],
  ["expire", "Expiré"],
] as const;
const dateLabel = (date: string) =>
  new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short" }).format(
    new Date(date),
  );
function AdminOffersPage() {
  const admin = useIsAdmin();
  const { session } = useAuth();
  const list = useServerFn(getAdminCommercial);
  const save = useServerFn(saveCommercial);
  const qc = useQueryClient();
  const query = useQuery({
    queryKey: ["commercial", "admin", session?.user.id],
    queryFn: () => list(),
    enabled: admin.data === true,
    retry: false,
  });
  const [editing, setEditing] = useState<Edit | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  async function refresh() {
    await Promise.all([
      qc.invalidateQueries({ queryKey: ["commercial", "admin"] }),
      qc.invalidateQueries({ queryKey: ["commercial", "public"] }),
    ]);
  }
  async function toggle(offer: Offer) {
    if (
      !window.confirm(
        `${offer.active ? "Désactiver" : "Activer"} « ${offer.name} » sur la page publique ?`,
      )
    )
      return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await save({ data: { entity: "offer", form: { ...offer, active: !offer.active } } });
      await refresh();
      setNotice("Disponibilité enregistrée et journalisée.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Action refusée.");
    } finally {
      setBusy(false);
    }
  }
  if (admin.isPending)
    return (
      <p className="container-page flex gap-2 py-16">
        <Loader2 className="animate-spin" />
        Vérification des droits…
      </p>
    );
  if (admin.isError)
    return (
      <section className="container-page space-y-4 py-16">
        <p role="alert">Impossible de vérifier vos permissions.</p>
        <Button onClick={() => void admin.refetch()}>Réessayer</Button>
      </section>
    );
  if (admin.data !== true)
    return <h1 className="container-page py-16 text-3xl">Accès réservé aux administrateurs</h1>;
  return (
    <section className="container-page space-y-6 py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-semibold text-primary-deep">Administration commerciale</h1>
        <Button asChild variant="outline">
          <Link to="/nos-offres">Voir Nos offres</Link>
        </Button>
      </div>
      <p className="text-sm text-muted-foreground">
        Activation manuelle uniquement. Aucun paiement ni restriction du parcours entrepreneur. Les
        offres initiales restent modifiables même avant leur premier enregistrement.
      </p>
      {error && (
        <p role="alert" className="text-destructive">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="text-primary">
          {notice}
        </p>
      )}
      {query.isPending ? (
        <p>Chargement…</p>
      ) : query.isError ? (
        <div className="space-y-3">
          <p role="alert">Impossible de charger la gestion commerciale.</p>
          <Button onClick={() => void query.refetch()}>Réessayer</Button>
        </div>
      ) : (
        query.data && (
          <>
            {editing && (
              <CommercialEditor
                key={`${editing.entity}-${editing.row ? ("key" in editing.row ? editing.row.key : editing.row.id) : "new"}`}
                editing={editing}
                offers={query.data.offers}
                onCancel={() => setEditing(null)}
                onSaved={async () => {
                  await refresh();
                  setEditing(null);
                  setNotice("Enregistrement effectué et journalisé.");
                }}
              />
            )}
            <Tabs defaultValue="offers">
              <TabsList className="h-auto flex-wrap">
                <TabsTrigger value="offers">Offres</TabsTrigger>
                <TabsTrigger value="requests">Demandes ({query.data.requests.length})</TabsTrigger>
                <TabsTrigger value="subscriptions">
                  Abonnements ({query.data.subscriptions.length})
                </TabsTrigger>
                <TabsTrigger value="trials">Essais</TabsTrigger>
                <TabsTrigger value="audit">Journal</TabsTrigger>
              </TabsList>
              <TabsContent value="offers" className="space-y-4">
                <Button
                  onClick={() => {
                    setEditing({ entity: "offer" });
                    setNotice("");
                  }}
                >
                  <Plus />
                  Créer une offre
                </Button>
                <ul className="divide-y border-y">
                  {query.data.offers.map((offer) => (
                    <li key={offer.key} className="flex flex-wrap items-center gap-3 py-5">
                      <div className="min-w-0 flex-1">
                        <h2 className="break-words font-semibold">{offer.name}</h2>
                        <p className="text-sm text-muted-foreground">
                          {offer.audience} · {priceLabel(offer)} · Position {offer.position} ·{" "}
                          {offer.active ? "Active" : "Inactive"}
                        </p>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setEditing({ entity: "offer", row: offer })}
                      >
                        <Pencil />
                        Modifier
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={busy}
                        onClick={() => void toggle(offer)}
                      >
                        {offer.active ? "Désactiver" : "Activer"}
                      </Button>
                    </li>
                  ))}
                </ul>
              </TabsContent>
              <TabsContent value="requests">
                <ul className="divide-y border-y">
                  {query.data.requests.map((row) => (
                    <li key={row.id} className="space-y-2 py-5">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <h2 className="break-words font-semibold">
                          {row.organization} · {row.kind === "devis" ? "Devis" : "Démonstration"}
                        </h2>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setEditing({ entity: "request", row })}
                        >
                          Gérer la demande
                        </Button>
                      </div>
                      <p className="break-words text-sm">
                        {row.contact_name} · {row.email}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {row.offer_key} ·{" "}
                        {requestStatuses.find((s) => s[0] === row.status)?.[1] ?? row.status} ·
                        Reçue le {dateLabel(row.created_at)} · Modifiée le{" "}
                        {dateLabel(row.updated_at)}
                      </p>
                      <p className="whitespace-pre-wrap break-words text-sm">{row.message}</p>
                      <p className="whitespace-pre-wrap break-words text-sm">
                        Notes internes : {row.notes || "—"}
                      </p>
                    </li>
                  ))}
                </ul>
                {!query.data.requests.length && (
                  <p className="py-8 text-muted-foreground">Aucune demande enregistrée.</p>
                )}
              </TabsContent>
              <TabsContent value="subscriptions" className="space-y-4">
                <Button onClick={() => setEditing({ entity: "subscription" })}>
                  <Plus />
                  Créer un abonnement manuel
                </Button>
                <ul className="divide-y border-y">
                  {query.data.subscriptions.map((row) => (
                    <li key={row.id} className="flex flex-wrap items-center gap-3 py-5">
                      <div className="min-w-0 flex-1">
                        <h2 className="break-words font-semibold">{row.organization}</h2>
                        <p className="text-sm">
                          {row.offer_key} ·{" "}
                          {subscriptionStatuses.find((s) => s[0] === row.status)?.[1] ?? row.status}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {row.start_date || "Début non défini"} →{" "}
                          {row.end_date || "Fin non définie"} · Modifié le{" "}
                          {dateLabel(row.updated_at)}
                        </p>
                        <p className="whitespace-pre-wrap break-words text-sm">{row.notes}</p>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setEditing({ entity: "subscription", row })}
                      >
                        Modifier l’abonnement
                      </Button>
                    </li>
                  ))}
                </ul>
                {!query.data.subscriptions.length && (
                  <p className="py-8 text-muted-foreground">Aucun abonnement enregistré.</p>
                )}
              </TabsContent>
              <TabsContent value="trials">
                <AdminTrials uid={session?.user.id} />
              </TabsContent>
              <TabsContent value="audit">
                <p className="my-4 text-sm text-muted-foreground">
                  Les 200 changements les plus récents. Lecture seule ; aucune suppression du
                  journal.
                </p>
                <ul className="divide-y border-y">
                  {query.data.audit.map((row) => (
                    <li key={row.id} className="py-4 text-sm">
                      <p className="break-words font-semibold">
                        {row.entity} · {row.entity_id}
                      </p>
                      <p>
                        {dateLabel(row.created_at)} ·{" "}
                        {row.actor_id ? "Administrateur authentifié" : "Demande publique"}
                      </p>
                      <details className="mt-2">
                        <summary className="cursor-pointer">Avant / Après</summary>
                        <pre className="mt-3 max-h-80 overflow-auto whitespace-pre-wrap break-all bg-muted p-3 text-xs">
                          {JSON.stringify(
                            { avant: row.before_data, apres: row.after_data },
                            null,
                            2,
                          )}
                        </pre>
                      </details>
                    </li>
                  ))}
                </ul>
                {!query.data.audit.length && <p className="py-8">Aucun changement journalisé.</p>}
              </TabsContent>
            </Tabs>
          </>
        )
      )}
    </section>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block space-y-1 text-sm font-medium">
      {label}
      {children}
    </label>
  );
}
const selectClass = "h-10 w-full rounded-md border bg-background px-3 text-sm";
function CommercialEditor({
  editing,
  offers,
  onCancel,
  onSaved,
}: {
  editing: Edit;
  offers: Offer[];
  onCancel: () => void;
  onSaved: () => Promise<void>;
}) {
  const save = useServerFn(saveCommercial);
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const saving = useRef(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving.current) return;
    const f = new FormData(event.currentTarget);
    const text = (key: string) => String(f.get(key) ?? "");
    let input: unknown;
    if (editing.entity === "offer")
      input = {
        entity: "offer",
        form: {
          key: text("key"),
          name: text("name"),
          audience: text("audience"),
          price: text("price") === "" ? null : Number(text("price")),
          period: text("period"),
          quote_only: f.has("quote_only"),
          description: text("description"),
          features: text("features")
            .split("\n")
            .map((s) => s.trim())
            .filter(Boolean),
          cta: text("cta"),
          active: f.has("active"),
          position: Number(text("position")),
        },
      };
    else if (editing.entity === "request")
      input = {
        entity: "request",
        id: editing.row.id,
        form: { status: text("status"), notes: text("notes") },
      };
    else
      input = {
        entity: "subscription",
        ...(editing.row ? { id: editing.row.id } : {}),
        form: {
          organization: text("organization"),
          offer_key: text("offer_key"),
          status: text("status"),
          start_date: text("start_date"),
          end_date: text("end_date"),
          notes: text("notes"),
          confirm_activation: f.has("confirm_activation"),
        },
      };
    const parsed = saveSchema.safeParse(input);
    if (!parsed.success) {
      setErrors(parsed.error.issues.map((i) => `${i.path.join(".")} : ${i.message}`));
      return;
    }
    if (
      !window.confirm(
        editing.entity === "subscription"
          ? "Confirmer cet enregistrement manuel et ses dates/statut ? Ce changement sera journalisé, sans paiement ni activation technique de services."
          : editing.entity === "offer"
            ? "Confirmer les modifications de cette offre publique ? Elles seront journalisées."
            : "Confirmer la mise à jour du statut et des notes internes ?",
      )
    )
      return;
    saving.current = true;
    setBusy(true);
    setErrors([]);
    try {
      await save({ data: parsed.data });
      await onSaved();
    } catch (e) {
      setErrors([e instanceof Error ? e.message : "Enregistrement impossible."]);
    } finally {
      saving.current = false;
      setBusy(false);
    }
  }
  const offer = editing.entity === "offer" ? editing.row : undefined;
  const sub = editing.entity === "subscription" ? editing.row : undefined;
  return (
    <form onSubmit={submit} className="space-y-5 rounded-lg border bg-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">
          {editing.entity === "offer"
            ? "Éditer une offre"
            : editing.entity === "request"
              ? "Gérer la demande"
              : "Abonnement manuel"}
        </h2>
        <Button type="button" variant="ghost" onClick={onCancel} disabled={busy}>
          Fermer
        </Button>
      </div>
      {editing.entity === "offer" ? (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Identifiant unique *">
              <Input
                name="key"
                defaultValue={offer?.key}
                readOnly={!!offer}
                required
                pattern="[a-z0-9-]{3,80}"
                maxLength={80}
              />
            </Field>
            <Field label="Nom *">
              <Input
                name="name"
                defaultValue={offer?.name}
                required
                minLength={2}
                maxLength={160}
              />
            </Field>
            <Field label="Public">
              <select
                name="audience"
                defaultValue={offer?.audience ?? audiences[0]}
                className={selectClass}
              >
                {audiences.map((a) => (
                  <option key={a}>{a}</option>
                ))}
              </select>
            </Field>
            <Field label="Prix FCFA (vide : sur devis)">
              <Input
                name="price"
                type="number"
                min={0}
                max={2147483647}
                step={1}
                defaultValue={offer?.price ?? ""}
              />
            </Field>
            <Field label="Périodicité *">
              <Input name="period" required maxLength={80} defaultValue={offer?.period ?? "mois"} />
            </Field>
            <Field label="Position *">
              <Input
                name="position"
                type="number"
                required
                min={0}
                max={10000}
                step={1}
                defaultValue={offer?.position ?? offers.length}
              />
            </Field>
            <Field label="Appel à l’action">
              <select name="cta" defaultValue={offer?.cta ?? "devis"} className={selectClass}>
                <option value="devis">Devis</option>
                <option value="demonstration">Démonstration</option>
              </select>
            </Field>
          </div>
          <Field label="Description">
            <Textarea name="description" maxLength={2000} defaultValue={offer?.description ?? ""} />
          </Field>
          <Field label="Prestations proposées (une par ligne)">
            <Textarea
              name="features"
              maxLength={9000}
              rows={5}
              defaultValue={offer?.features.join("\n") ?? ""}
            />
          </Field>
          <div className="flex flex-wrap gap-5">
            <label className="flex gap-2 text-sm">
              <input
                type="checkbox"
                name="quote_only"
                defaultChecked={offer?.quote_only ?? false}
              />
              Sur devis / à partir de
            </label>
            <label className="flex gap-2 text-sm">
              <input type="checkbox" name="active" defaultChecked={offer?.active ?? true} />
              Offre active
            </label>
          </div>
        </>
      ) : editing.entity === "request" ? (
        <>
          <p className="break-words text-sm">
            {editing.row.organization} · {editing.row.offer_key}
          </p>
          <Field label="Statut">
            <select name="status" defaultValue={editing.row.status} className={selectClass}>
              {requestStatuses.map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Notes internes">
            <Textarea name="notes" maxLength={3000} rows={4} defaultValue={editing.row.notes} />
          </Field>
        </>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Organisation réelle *">
              <Input
                name="organization"
                required
                minLength={2}
                maxLength={200}
                defaultValue={sub?.organization}
              />
            </Field>
            <Field label="Offre">
              <select
                name="offer_key"
                defaultValue={sub?.offer_key ?? offers[0]?.key}
                required
                className={selectClass}
              >
                {offers.map((o) => (
                  <option key={o.key} value={o.key}>
                    {o.name}
                    {o.active ? "" : " (inactive)"}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Statut">
              <select
                name="status"
                defaultValue={sub?.status ?? "en_attente"}
                className={selectClass}
              >
                {subscriptionStatuses.map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Date de début">
              <Input name="start_date" type="date" defaultValue={sub?.start_date ?? ""} />
            </Field>
            <Field label="Date de fin">
              <Input name="end_date" type="date" defaultValue={sub?.end_date ?? ""} />
            </Field>
          </div>
          <Field label="Notes internes / justification de validation">
            <Textarea name="notes" maxLength={3000} rows={4} defaultValue={sub?.notes ?? ""} />
          </Field>
          <label className="flex items-start gap-2 text-sm">
            <input type="checkbox" name="confirm_activation" className="mt-1" />
            Je confirme explicitement l’activation manuelle si le statut est Actif, après validation
            du périmètre et de la disponibilité.
          </label>
          <p className="text-xs text-muted-foreground">
            Si l’offre n’a jamais été enregistrée, ouvrez d’abord sa fiche dans l’onglet Offres et
            enregistrez-la. Une activation exige une date de début et une note de validation.
          </p>
        </>
      )}
      {errors.map((e, i) => (
        <p key={i} role="alert" className="break-words text-sm text-destructive">
          {e}
        </p>
      ))}
      <Button type="submit" disabled={busy}>
        {busy && <Loader2 className="animate-spin" />}
        {busy ? "Enregistrement…" : "Enregistrer"}
      </Button>
    </form>
  );
}
