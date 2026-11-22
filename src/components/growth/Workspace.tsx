import { useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link, useNavigate, useSearch } from "@tanstack/react-router";
import {
  BarChart3,
  CalendarDays,
  CheckCheck,
  ClipboardCopy,
  Download,
  FileText,
  Handshake,
  LayoutDashboard,
  Loader2,
  Megaphone,
  Plus,
  Settings,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  getGrowth,
  growthAction,
  getGrowthApprovedText,
  type GrowthAction,
} from "@/lib/growth/functions";
import { useIsAdmin } from "@/lib/auth";
import { channels, statuses, type GrowthTask, type taskTypes } from "@/lib/growth/schema";
import { ProposalEditor } from "./ProposalEditor";
import {
  AcquisitionGenerator,
  AcquisitionProfile,
  WeeklyCalendar,
  AcquisitionPerformance,
} from "./Acquisition";
import { approvedForTransfer } from "@/lib/growth/acquisition";
import { channelPipeline, summarizeMetrics, unapprovedPlanned } from "@/lib/growth/insights";

const views = [
  { id: "overview", label: "Tableau de bord", icon: LayoutDashboard },
  { id: "command", label: "Centre de commande IA", icon: Sparkles },
  { id: "strategy", label: "Stratégie & acquisition", icon: Target, type: "Stratégie" },
  { id: "content", label: "Bibliothèque de contenus", icon: FileText, type: "Contenu" },
  { id: "calendar", label: "Calendrier éditorial", icon: CalendarDays },
  { id: "approvals", label: "Validation humaine", icon: ShieldCheck },
  { id: "campaigns", label: "Campagnes organiques", icon: Megaphone, type: "Campagne" },
  { id: "community", label: "Communauté & partenariats", icon: Handshake },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "settings", label: "Paramètres", icon: Settings },
] as const;
const dateLabel = (date: string) =>
  new Date(date).toLocaleString("fr-SN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Dakar",
  });
type Data = Awaited<ReturnType<typeof getGrowth>>;

export function GrowthWorkspace() {
  const admin = useIsAdmin();
  const fetchGrowth = useServerFn(getGrowth);
  const action = useServerFn(growthAction);
  const approvedText = useServerFn(getGrowthApprovedText);
  const qc = useQueryClient();
  const navigate = useNavigate();
  const search = useSearch({ from: "/_authenticated/growth" });
  const view = views.find((x) => x.id === search.view) ?? views[0];
  const query = useQuery({
    queryKey: ["growth"],
    queryFn: () => fetchGrowth(),
    enabled: admin.data === true,
    retry: false,
  });
  const [editor, setEditor] = useState<GrowthTask | "new" | null>(null);
  const [busy, setBusy] = useState(false);
  const [selected, setSelected] = useState<GrowthTask | null>(null);
  const [decision, setDecision] = useState<"approved" | "rejected" | "correction">("approved");
  const [comment, setComment] = useState("");
  const [scheduleTask, setScheduleTask] = useState("");
  const [scheduleDate, setScheduleDate] = useState("");
  const [libraryQuery, setLibraryQuery] = useState("");
  const [libraryChannel, setLibraryChannel] = useState("all");
  const [libraryStatus, setLibraryStatus] = useState("all");
  async function mutate(data: GrowthAction) {
    setBusy(true);
    try {
      await action({ data });
      await qc.invalidateQueries({ queryKey: ["growth"] });
      toast.success("Modification enregistrée.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Action impossible.");
      throw err;
    } finally {
      setBusy(false);
    }
  }
  async function decide(event: FormEvent) {
    event.preventDefault();
    if (!selected) return;
    try {
      await mutate({
        action: "review",
        id: selected.id,
        revision: selected.revision,
        decision,
        comment,
      });
      setSelected(null);
      setComment("");
    } catch {
      /* visible toast */
    }
  }
  if (admin.isPending || (admin.data && query.isPending))
    return (
      <div className="container-page flex min-h-80 items-center gap-3">
        <Loader2 className="animate-spin text-primary" />
        Chargement de l’espace Growth…
      </div>
    );
  if (admin.error || query.error)
    return (
      <div className="container-page py-16">
        <h1 className="text-3xl">Espace indisponible</h1>
        <p role="alert" className="my-4 text-destructive">
          {(admin.error ?? query.error)?.message}
        </p>
        <Button
          onClick={() => {
            admin.refetch();
            query.refetch();
          }}
        >
          Réessayer
        </Button>
      </div>
    );
  if (!admin.data)
    return (
      <div className="container-page py-20">
        <ShieldCheck className="mb-4 size-10 text-primary" />
        <h1 className="text-3xl">Accès réservé aux administrateurs</h1>
        <p className="mt-3 text-muted-foreground">
          Votre compte ne dispose pas de l’autorisation nécessaire.
        </p>
      </div>
    );
  const data = query.data;
  if (!data) return null;
  const pending = data.tasks.filter((t) => t.status === "pending");
  const filtered = data.tasks
    .filter(
      (t) =>
        view.id !== "content" ||
        (t.title.toLowerCase().includes(libraryQuery.toLowerCase()) &&
          (libraryChannel === "all" || t.channel === libraryChannel) &&
          (libraryStatus === "all" ||
            (libraryStatus === "manual"
              ? Boolean(t.manual_published_at)
              : t.status === libraryStatus))),
    )
    .filter((t) =>
      view.id === "approvals"
        ? t.status === "pending"
        : view.id === "strategy"
          ? t.task_type === "Stratégie"
          : view.id === "content"
            ? t.task_type === "Contenu"
            : view.id === "campaigns"
              ? t.task_type === "Campagne"
              : view.id === "community"
                ? ["Communauté", "Partenariat", "FAQ"].includes(t.task_type)
                : true,
    );
  const initialType: (typeof taskTypes)[number] =
    view.id === "strategy"
      ? "Stratégie"
      : view.id === "campaigns"
        ? "Campagne"
        : view.id === "community"
          ? "Communauté"
          : "Contenu";
  return (
    <div className="container-page py-8 md:py-12">
      <header className="border-b pb-7">
        <div className="mb-3 flex flex-wrap items-center gap-3 text-xs font-semibold uppercase">
          <span className="text-primary">Administration</span>
          <span className="rounded-md bg-gold-soft px-2 py-1 text-gold-foreground">
            Contrôle humain · ALL
          </span>
        </div>
        <h1 className="text-3xl font-semibold md:text-4xl">TERANGA GROWTH AI</h1>
        <p className="mt-3 text-muted-foreground">Informer. Former. Orienter. Connecter.</p>
        <div className="mt-5 flex flex-wrap gap-5 text-sm">
          <span className="flex items-center gap-2">
            <ShieldCheck className="size-4 text-primary" />
            Validation explicite obligatoire
          </span>
          <span className="text-muted-foreground">
            Aucune publication ni action externe automatique
          </span>
          <span className="font-semibold text-sunset">Budget organique : 0 FCFA</span>
        </div>
        <nav aria-label="Menu Administration" className="mt-5 flex flex-wrap gap-2">
          <Button asChild size="sm" variant="outline">
            <Link to="/admin">Opportunités</Link>
          </Button>
          <Button asChild size="sm" variant="outline">
            <Link to="/admin-candidatures">Candidatures</Link>
          </Button>
          <Button asChild size="sm">
            <Link to="/admin-annuaire">
              <Users />
              Gestion de l’annuaire
            </Link>
          </Button>
        </nav>
      </header>
      <div className="grid gap-8 pt-7 lg:grid-cols-[240px_minmax(0,1fr)]">
        <nav
          aria-label="Growth AI"
          className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible"
        >
          {views.map((item) => (
            <Button
              key={item.id}
              variant={item.id === view.id ? "secondary" : "ghost"}
              className="shrink-0 justify-start rounded-md lg:w-full"
              aria-current={item.id === view.id ? "page" : undefined}
              onClick={() => {
                setEditor(null);
                setSelected(null);
                navigate({ to: "/growth", search: { view: item.id } });
              }}
            >
              <item.icon />
              {item.label}
              {item.id === "approvals" && pending.length > 0 && (
                <span className="ml-auto text-primary">{pending.length}</span>
              )}
            </Button>
          ))}
        </nav>
        <section className="min-w-0 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-2xl font-semibold">{view.label}</h2>
            {!["analytics", "settings", "calendar", "approvals"].includes(view.id) && (
              <Button size="sm" onClick={() => setEditor("new")}>
                <Plus />
                Nouvelle proposition
              </Button>
            )}
          </div>
          {editor && (
            <ProposalEditor
              key={editor === "new" ? view.id : editor.id}
              task={editor === "new" ? undefined : editor}
              initialType={initialType}
              aiAvailable={data.aiConfigured && !data.settings?.ai_pause_reason}
              aiReason={data.settings?.ai_pause_reason ?? undefined}
              ctaBaseUrl={data.settings?.cta_base_url ?? ""}
              onCancel={() => setEditor(null)}
              onSave={async (proposal, id, revision) => {
                await mutate({
                  action: "save",
                  proposal,
                  ...(id ? { id } : {}),
                  ...(revision ? { revision } : {}),
                });
                setEditor(null);
              }}
            />
          )}
          {view.id === "content" && (
            <div className="grid gap-3 sm:grid-cols-3">
              <Input
                aria-label="Rechercher un contenu"
                placeholder="Rechercher un contenu"
                value={libraryQuery}
                onChange={(e) => setLibraryQuery(e.target.value)}
              />
              <select
                aria-label="Canal de bibliothèque"
                className="h-10 rounded-md border bg-background px-3"
                value={libraryChannel}
                onChange={(e) => setLibraryChannel(e.target.value)}
              >
                <option value="all">Tous les canaux</option>
                {channels.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
              <select
                aria-label="Statut de bibliothèque"
                className="h-10 rounded-md border bg-background px-3"
                value={libraryStatus}
                onChange={(e) => setLibraryStatus(e.target.value)}
              >
                <option value="all">Tous les statuts</option>
                {Object.entries(statuses).map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
                <option value="manual">Publié manuellement</option>
              </select>
            </div>
          )}
          {view.id === "campaigns" && (
            <AcquisitionGenerator data={data} busy={busy} mutate={mutate} />
          )}
          {view.id === "strategy" && (
            <AcquisitionProfile
              key={data.settings?.updated_at ?? "empty"}
              data={data}
              busy={busy}
              mutate={mutate}
            />
          )}
          {view.id === "overview" && <AcquisitionPerformance data={data} />}
          {view.id === "overview" && (
            <>
              <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
                {[
                  { label: "Propositions", value: data.tasks.length },
                  { label: "À valider", value: pending.length },
                  {
                    label: "Approuvées",
                    value: data.tasks.filter((t) => t.status === "approved").length,
                  },
                  { label: "Dates prévues", value: data.calendar.length },
                ].map((item) => (
                  <div key={item.label} className="rounded-md border bg-card p-4">
                    <p className="text-sm text-muted-foreground">{item.label}</p>
                    <p className="mt-2 text-3xl font-semibold text-primary">{item.value}</p>
                  </div>
                ))}
              </div>
              <PlatformCounts counts={data.counts} />
              <Pipeline data={data} />
              <h3 className="text-xl">Activité récente</h3>
            </>
          )}
          {view.id === "command" && (
            <div
              role="status"
              className={`border-l-4 p-4 text-sm ${data.aiConfigured && !data.settings?.ai_pause_reason ? "border-primary bg-card" : "border-sunset bg-sunset-soft"}`}
            >
              <p className="font-medium">
                {!data.aiConfigured
                  ? "Génération IA non configurée côté serveur."
                  : data.settings?.ai_pause_reason
                    ? "Génération IA en pause."
                    : "Clé IA configurée — génération à vérifier."}
              </p>
              <p className="mt-1 text-muted-foreground">
                {data.aiConfigured
                  ? "Ouvrez « Nouvelle proposition », remplissez objectif, public, canal et ton, puis « Préparer avec l’IA ». Le texte proposé n’est enregistré qu’en cliquant sur Enregistrer, en brouillon, puis passe par la validation d’un administrateur. Rien n’est publié ni envoyé."
                  : "Le secret serveur LOVABLE_API_KEY est absent : il doit être fourni par la configuration du projet, jamais saisi ici. Les brouillons manuels restent disponibles."}
              </p>
            </div>
          )}
          {data.settings?.ai_pause_reason && view.id === "command" && (
            <p role="alert" className="text-destructive">
              IA en pause : {data.settings.ai_pause_reason}
            </p>
          )}
          {view.id === "calendar" && <WeeklyCalendar data={data} busy={busy} mutate={mutate} />}
          {false && view.id === "calendar" && (
            <>
              <form
                className="grid gap-4 border-b pb-6 sm:grid-cols-2"
                onSubmit={async (e) => {
                  e.preventDefault();
                  try {
                    await mutate({
                      action: "schedule",
                      id: scheduleTask,
                      date: new Date(`${scheduleDate}:00Z`).toISOString(),
                    });
                    setScheduleTask("");
                    setScheduleDate("");
                  } catch {
                    /* visible toast */
                  }
                }}
              >
                <label className="space-y-2 text-sm font-medium">
                  Proposition
                  <select
                    required
                    className="h-10 w-full rounded-md border bg-background px-3"
                    value={scheduleTask}
                    onChange={(e) => setScheduleTask(e.target.value)}
                  >
                    <option value="">Choisir une proposition</option>
                    {data.tasks
                      .filter((t) => t.status !== "executed")
                      .map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.title}
                        </option>
                      ))}
                  </select>
                </label>
                <label className="space-y-2 text-sm font-medium">
                  Date prévue · Dakar (UTC)
                  <Input
                    type="datetime-local"
                    min={new Date().toISOString().slice(0, 16)}
                    required
                    value={scheduleDate}
                    onChange={(e) => setScheduleDate(e.target.value)}
                  />
                </label>
                <Button type="submit" disabled={busy || data.tasks.length === 0}>
                  <CalendarDays />
                  Enregistrer la date
                </Button>
              </form>
              <p className="text-sm text-muted-foreground">
                Dates de préparation uniquement. Aucune publication programmée.
              </p>
              {data.calendar.length === 0 ? (
                <Empty text="Aucune date éditoriale enregistrée." />
              ) : (
                data.calendar.map((item) => (
                  <div key={item.id} className="flex flex-wrap justify-between gap-3 border-b py-4">
                    <span>
                      {data.tasks.find((t) => t.id === item.task_id)?.title ??
                        "Proposition indisponible"}
                    </span>
                    <span className="text-sm text-primary">{dateLabel(item.planned_at)}</span>
                  </div>
                ))
              )}
            </>
          )}
          {view.id === "analytics" && <Analytics data={data} busy={busy} mutate={mutate} />}
          {view.id === "settings" && (
            <SettingsPanel
              key={data.settings?.updated_at ?? "empty"}
              data={data}
              busy={busy}
              mutate={mutate}
            />
          )}
          {!["calendar", "analytics", "settings"].includes(view.id) && (
            <div className="divide-y">
              {filtered.length === 0 ? (
                <Empty
                  text={
                    view.id === "approvals"
                      ? "Aucune proposition en attente de validation."
                      : "Aucune proposition enregistrée pour le moment."
                  }
                />
              ) : (
                filtered.map((task) => (
                  <article key={task.id} className="space-y-4 py-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs text-muted-foreground">
                          {task.task_type} · {task.channel} · {task.format} · Révision{" "}
                          {task.revision}
                        </p>
                        <h3 className="mt-1 break-words text-xl">{task.title}</h3>
                      </div>
                      <span className="rounded-md bg-secondary px-2 py-1 text-xs font-medium text-secondary-foreground">
                        {task.manual_published_at
                          ? "Publié manuellement"
                          : (statuses[task.status] ?? task.status)}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">{task.objective}</p>
                    {task.body && (
                      <details>
                        <summary className="cursor-pointer text-sm font-medium text-primary">
                          Lire la proposition
                        </summary>
                        <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-7">
                          {task.body}
                        </p>
                      </details>
                    )}
                    <div className="flex flex-wrap gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={
                          busy || task.status === "executed" || Boolean(task.manual_published_at)
                        }
                        onClick={() => setEditor(task)}
                      >
                        Modifier
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={busy}
                        onClick={() => {
                          mutate({ action: "duplicate", id: task.id }).catch(() => {});
                        }}
                      >
                        Dupliquer en brouillon
                      </Button>
                      {approvedForTransfer(task) && !task.manual_published_at && (
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={busy}
                          onClick={() => {
                            const note = window.prompt(
                              "Indiquez le lien réel ou une note de diffusion. Ne confirmez que si vous avez réellement publié ce contenu manuellement.",
                            );
                            if (
                              !note?.trim() ||
                              !window.confirm(
                                "Je confirme avoir réellement diffusé ce contenu approuvé sur le canal indiqué. Aucun envoi ne sera effectué ici.",
                              )
                            )
                              return;
                            mutate({
                              action: "manual-publication",
                              id: task.id,
                              revision: task.revision,
                              note,
                              confirmation: true,
                            }).catch(() => {});
                          }}
                        >
                          Confirmer une diffusion manuelle réelle
                        </Button>
                      )}
                      {task.manual_published_at && (
                        <p className="text-xs text-muted-foreground">
                          Diffusion déclarée manuellement le {dateLabel(task.manual_published_at)} ·{" "}
                          {task.manual_publication_note}
                        </p>
                      )}
                      {["draft", "rejected"].includes(task.status) && (
                        <Button
                          size="sm"
                          disabled={busy || !task.body.trim()}
                          onClick={() => {
                            mutate({ action: "submit", id: task.id }).catch(() => {});
                          }}
                        >
                          <ShieldCheck />
                          Soumettre à validation
                        </Button>
                      )}
                      {task.status === "pending" && (
                        <Button
                          size="sm"
                          variant="gold"
                          onClick={() => {
                            setSelected(task);
                            setDecision("approved");
                            setComment("");
                          }}
                        >
                          <CheckCheck />
                          Examiner
                        </Button>
                      )}
                      <Button
                        size="icon"
                        variant="ghost"
                        title="Copier la proposition"
                        aria-label={`Copier ${task.title}`}
                        disabled={busy || !approvedForTransfer(task)}
                        onClick={async () => {
                          try {
                            const result = await approvedText({
                              data: { id: task.id, revision: task.revision },
                            });
                            await navigator.clipboard.writeText(result.text);
                            toast.success("Proposition copiée.");
                          } catch {
                            toast.error(
                              "Copie refusée ou indisponible : vérifiez l’approbation et rechargez.",
                            );
                          }
                        }}
                      >
                        <ClipboardCopy />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        title="Exporter le contenu approuvé"
                        aria-label={`Exporter ${task.title}`}
                        disabled={busy || !approvedForTransfer(task)}
                        onClick={async () => {
                          try {
                            const result = await approvedText({
                              data: { id: task.id, revision: task.revision },
                            });
                            const url = URL.createObjectURL(
                              new Blob([result.text], { type: "text/plain;charset=utf-8" }),
                            );
                            const link = document.createElement("a");
                            link.href = url;
                            link.download = `teranga-contenu-${task.id}.txt`;
                            link.click();
                            URL.revokeObjectURL(url);
                          } catch (err) {
                            toast.error(err instanceof Error ? err.message : "Export impossible.");
                          }
                        }}
                      >
                        <Download />
                      </Button>
                    </div>
                  </article>
                ))
              )}
            </div>
          )}
          {selected && (
            <form
              onSubmit={decide}
              className="space-y-4 rounded-md border border-gold bg-gold-soft p-5"
            >
              <h3 className="text-xl">Décision · {selected.title}</h3>
              <p className="text-sm">
                Cette décision porte sur la révision {selected.revision}. Elle ne publie et n’envoie
                rien.
              </p>
              <label className="block space-y-2 text-sm font-medium">
                Décision
                <select
                  className="h-10 w-full rounded-md border bg-background px-3"
                  value={decision}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (value === "approved" || value === "rejected" || value === "correction")
                      setDecision(value);
                  }}
                >
                  <option value="approved">Approuver</option>
                  <option value="correction">Demander une correction</option>
                  <option value="rejected">Rejeter</option>
                </select>
              </label>
              <label className="block space-y-2 text-sm font-medium">
                Commentaire{decision !== "approved" ? " (obligatoire)" : ""}
                <Textarea
                  required={decision !== "approved"}
                  maxLength={4000}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                />
              </label>
              <div className="flex flex-wrap gap-2">
                <Button type="submit" disabled={busy}>
                  Confirmer ma décision
                </Button>
                <Button type="button" variant="outline" onClick={() => setSelected(null)}>
                  Annuler
                </Button>
              </div>
            </form>
          )}
          {view.id === "approvals" && (
            <>
              <h3 className="text-xl">Historique des décisions</h3>
              {data.approvals.length === 0 ? (
                <Empty text="Aucune décision humaine enregistrée." />
              ) : (
                data.approvals.map((a) => (
                  <div key={a.id} className="border-b py-3 text-sm">
                    <p className="font-medium">
                      {data.tasks.find((t) => t.id === a.task_id)?.title ?? "Proposition"} ·
                      Révision {a.revision} ·{" "}
                      {a.decision === "correction" ? "Correction demandée" : statuses[a.decision]}
                    </p>
                    <p className="mt-1 text-muted-foreground">
                      {dateLabel(a.created_at)}
                      {a.comment && ` · ${a.comment}`}
                    </p>
                  </div>
                ))
              )}
            </>
          )}
          {view.id === "overview" && (
            <div className="space-y-3">
              {data.audit.length === 0 ? (
                <Empty text="Aucune activité enregistrée." />
              ) : (
                data.audit.map((a) => (
                  <p key={a.id} className="border-b pb-3 text-xs text-muted-foreground">
                    {dateLabel(a.created_at)} · {a.action} · {a.entity_type.replace("growth_", "")}
                  </p>
                ))
              )}
            </div>
          )}
          {view.id === "overview" && data.audit.length >= 100 && (
            <p className="text-sm text-muted-foreground">
              Les 100 événements les plus récents sont affichés.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return (
    <p className="border-y border-dashed py-10 text-center text-sm text-muted-foreground">{text}</p>
  );
}
function PlatformCounts({ counts }: { counts: Data["counts"] }) {
  const values = counts && typeof counts === "object" && !Array.isArray(counts) ? counts : null;
  return (
    <div className="flex flex-wrap gap-6 border-y py-4 text-sm">
      <span className="flex items-center gap-2">
        <Users className="size-4 text-primary" />
        Inscriptions réelles :{" "}
        {typeof values?.["registrations"] === "number" ? values["registrations"] : "Non disponible"}
      </span>
      <span>
        Profils complets :{" "}
        {typeof values?.["complete_profiles"] === "number"
          ? values["complete_profiles"]
          : "Non disponible"}
      </span>
    </div>
  );
}
type Mutate = (data: GrowthAction) => Promise<void>;
function Analytics({ data, busy, mutate }: { data: Data; busy: boolean; mutate: Mutate }) {
  return (
    <>
      <PlatformCounts counts={data.counts} />
      <AcquisitionPerformance data={data} />
      <MetricSummaries data={data} />
      <p className="text-sm text-muted-foreground">
        Aucune mesure sociale automatique disponible. Les valeurs saisies conservent leur source et
        leur classification.
      </p>
      <form
        className="grid gap-4 border-b pb-6 sm:grid-cols-2"
        onSubmit={async (e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          const form = e.currentTarget;
          const classification = f.get("classification");
          if (
            classification !== "real" &&
            classification !== "estimate" &&
            classification !== "goal"
          )
            return;
          try {
            await mutate({
              action: "metric",
              name: String(f.get("name")),
              value: Number(f.get("value")),
              source: String(f.get("source")),
              channel: String(f.get("channel")),
              date: String(f.get("date")),
              classification,
              ...(f.get("task_id") ? { task_id: String(f.get("task_id")) } : {}),
              metric_kind: ["reach", "interactions", "clicks", "registrations"].includes(
                String(f.get("metric_kind")),
              )
                ? (String(f.get("metric_kind")) as
                    "reach" | "interactions" | "clicks" | "registrations")
                : "other",
            });
            form.reset();
          } catch {
            /* visible toast */
          }
        }}
      >
        <label className="space-y-2 text-sm font-medium">
          Contenu diffusé (facultatif)
          <select name="task_id" className="h-10 w-full rounded-md border bg-background px-3">
            <option value="">Non rattaché</option>
            {data.tasks
              .filter((t) => t.manual_published_at)
              .map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title} · {t.channel}
                </option>
              ))}
          </select>
        </label>
        <label className="space-y-2 text-sm font-medium">
          Type de mesure
          <select name="metric_kind" className="h-10 w-full rounded-md border bg-background px-3">
            <option value="reach">Portée</option>
            <option value="interactions">Interactions</option>
            <option value="clicks">Clics</option>
            <option value="registrations">Inscriptions attribuées déclarées</option>
            <option value="other">Autre</option>
          </select>
        </label>
        <label className="space-y-2 text-sm font-medium">
          Indicateur
          <Input name="name" required minLength={2} maxLength={200} />
        </label>
        <label className="space-y-2 text-sm font-medium">
          Valeur
          <Input name="value" type="number" step="any" min={0} required />
        </label>
        <label className="space-y-2 text-sm font-medium">
          Classification
          <select
            name="classification"
            className="h-10 w-full rounded-md border bg-background px-3"
          >
            <option value="real">Mesure déclarée réelle · import manuel</option>
            <option value="estimate">Estimation déclarée</option>
            <option value="goal">Objectif</option>
          </select>
        </label>
        <label className="space-y-2 text-sm font-medium">
          Source
          <Input name="source" required minLength={2} maxLength={500} />
        </label>
        <label className="space-y-2 text-sm font-medium">
          Canal
          <Input name="channel" required minLength={2} maxLength={100} defaultValue="Plateforme" />
        </label>
        <label className="space-y-2 text-sm font-medium">
          Date de mesure
          <Input name="date" type="date" required />
        </label>
        <Button type="submit" disabled={busy}>
          <Plus />
          Enregistrer la mesure
        </Button>
      </form>
      {data.metrics.length === 0 ? (
        <Empty text="Non mesuré : aucune mesure manuelle saisie." />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b">
                {["Indicateur", "Valeur", "Classification", "Source", "Date"].map((t) => (
                  <th key={t} className="p-3 font-medium">
                    {t}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.metrics.map((m) => (
                <tr key={m.id} className="border-b">
                  <td className="p-3">
                    {m.name}
                    <p className="text-xs text-muted-foreground">{m.channel}</p>
                  </td>
                  <td className="p-3 font-semibold">{m.value}</td>
                  <td className="p-3">
                    {m.classification === "real"
                      ? "Déclarée réelle · saisie manuelle"
                      : m.classification === "goal"
                        ? "Objectif"
                        : "Estimation"}
                  </td>
                  <td className="p-3">{m.source}</td>
                  <td className="whitespace-nowrap p-3">{m.measured_at}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
function Pipeline({ data }: { data: Data }) {
  const rows = channelPipeline(data.tasks, data.calendar);
  const attention = unapprovedPlanned(data.tasks, data.calendar);
  return (
    <section aria-labelledby="pipeline-title" className="space-y-3">
      <h3 id="pipeline-title" className="text-xl">
        Suivi par réseau
      </h3>
      <p className="text-sm text-muted-foreground">
        Propositions internes uniquement — aucun réseau connecté, rien n’est publié automatiquement.
      </p>
      <div className="grid gap-3 md:grid-cols-3">
        {rows.map((r) => (
          <div key={r.channel} className="rounded-md border bg-card p-4 text-sm">
            <p className="font-semibold">{r.channel}</p>
            <p className="text-xs text-muted-foreground">Non connecté · copie/export manuel</p>
            <dl className="mt-3 grid grid-cols-2 gap-1">
              <dt>Brouillons</dt>
              <dd className="text-right">{r.draft}</dd>
              <dt>À valider</dt>
              <dd className="text-right">{r.pending}</dd>
              <dt>Approuvées</dt>
              <dd className="text-right">{r.approved}</dd>
              <dt>Rejetées</dt>
              <dd className="text-right">{r.rejected}</dd>
              <dt>Dates ≤ 7 jours</dt>
              <dd className="text-right">{r.upcoming}</dd>
            </dl>
          </div>
        ))}
      </div>
      {attention.length > 0 && (
        <div role="status" className="border-l-4 border-sunset bg-sunset-soft p-4 text-sm">
          <p className="font-medium">Dates prévues sans approbation ({attention.length})</p>
          <ul className="mt-2 list-disc pl-5">
            {attention.slice(0, 5).map((a) => (
              <li key={a.entry.id}>
                {a.task?.title} · {dateLabel(a.entry.planned_at)}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
function MetricSummaries({ data }: { data: Data }) {
  const [channel, setChannel] = useState("all");
  const channelsInData = [...new Set(data.metrics.map((m) => m.channel))];
  const rows = summarizeMetrics(data.metrics, channel);
  const fmt = (v?: { value: number; measured_at: string } | null) =>
    v ? `${v.value} (${v.measured_at})` : "—";
  return (
    <section aria-labelledby="summary-title" className="space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h3 id="summary-title" className="text-xl">
          Synthèse des mesures manuelles
        </h3>
        {channelsInData.length > 0 && (
          <label className="space-y-1 text-sm font-medium">
            Canal
            <select
              aria-label="Filtrer par canal"
              className="h-10 w-full rounded-md border bg-background px-3"
              value={channel}
              onChange={(e) => setChannel(e.target.value)}
            >
              <option value="all">Tous</option>
              {channelsInData.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      <p className="text-sm text-muted-foreground">
        Dernière valeur par classification. Progression uniquement pour des observations de même
        date et source, jamais à partir d’une estimation.
      </p>
      {rows.length === 0 ? (
        <Empty text="Aucune synthèse : saisissez une première mesure ci-dessous." />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b">
                {["Indicateur", "Réel", "Estimation", "Objectif", "Progression"].map((t) => (
                  <th key={t} className="p-3 font-medium">
                    {t}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.key} className="border-b">
                  <td className="p-3">
                    {r.name}
                    <p className="text-xs text-muted-foreground">{r.channel}</p>
                  </td>
                  <td className="p-3">{fmt(r.real)}</td>
                  <td className="p-3">{fmt(r.estimate)}</td>
                  <td className="p-3">{fmt(r.goal)}</td>
                  <td className="p-3 font-semibold">
                    {r.progress === null ? "Non calculable" : `${r.progress} %`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
function SettingsPanel({ data, busy, mutate }: { data: Data; busy: boolean; mutate: Mutate }) {
  return (
    <>
      <form
        className="space-y-4"
        onSubmit={async (e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          try {
            await mutate({
              action: "settings",
              tone: String(f.get("tone")),
              audiences: String(f.get("audiences")),
              objectives: String(f.get("objectives")),
            });
          } catch {
            /* visible toast */
          }
        }}
      >
        <label className="block space-y-2 text-sm font-medium">
          Ton de marque
          <Input
            name="tone"
            required
            minLength={2}
            maxLength={500}
            defaultValue={data.settings?.tone ?? "Professionnel, humain et accessible"}
          />
        </label>
        <label className="block space-y-2 text-sm font-medium">
          Publics
          <Textarea
            name="audiences"
            required
            minLength={2}
            maxLength={2000}
            defaultValue={
              data.settings?.audiences ??
              "Porteurs d’idée, entrepreneurs, startups, investisseurs, structures d’accompagnement"
            }
          />
        </label>
        <label className="block space-y-2 text-sm font-medium">
          Objectifs
          <Textarea
            name="objectives"
            required
            minLength={2}
            maxLength={4000}
            defaultValue={data.settings?.objectives ?? "Informer. Former. Orienter. Connecter."}
          />
        </label>
        <Button type="submit" disabled={busy}>
          Enregistrer les paramètres
        </Button>
      </form>
      <h3 className="border-t pt-6 text-xl">Connexions</h3>
      {channels.map((channel) => (
        <div key={channel} className="flex flex-wrap justify-between gap-3 border-b py-3 text-sm">
          <span>{channel}</span>
          <span className="text-muted-foreground">
            À connecter · publication et synchronisation indisponibles
          </span>
        </div>
      ))}
      <ol className="list-decimal space-y-3 pl-5 text-sm">
        <li>
          Autoriser le compte du CEO via{" "}
          <a
            className="text-primary underline"
            href="https://lovable.dev/connectors/linkedin/connect?workspace=kUqkkZFDJAlKZd3n2ttQ"
            target="_blank"
            rel="noreferrer"
          >
            la connexion LinkedIn sécurisée
          </a>
          . La publication membre et la gestion d’une Page nécessitent des permissions différentes.
        </li>
        <li>
          Vérifier les actifs accessibles via{" "}
          <a
            className="text-primary underline"
            href="https://lovable.dev/connectors/meta_ads/connect?workspace=kUqkkZFDJAlKZd3n2ttQ"
            target="_blank"
            rel="noreferrer"
          >
            la connexion Meta sécurisée
          </a>
          . Ne créez ni campagne payante ni compte publicitaire pour ce lot organique. L’accès
          publicitaire ne prouve pas le droit de publier sur Facebook ou Instagram.
        </li>
        <li>
          Confirmer la Page Facebook, le compte Instagram professionnel et les permissions
          réellement accordées. Si elles ne couvrent pas la publication organique, celle-ci reste
          bloquée ; aucune revue d’application ne sera contournée.
        </li>
        <li>
          Revenir ici après autorisation pour faire relier et vérifier la connexion : identité,
          actifs, scopes, expiration/révocation et lecture des métriques. Aucune connexion n’est
          validée dans ce lot.
        </li>
      </ol>
      <p className="text-sm text-muted-foreground">
        Les autorisations se gèrent dans les connexions sécurisées Lovable, jamais dans le chat. Les
        éventuels secrets d’application se saisissent uniquement dans Project Settings → Secrets,
        après validation du chemin d’intégration.
      </p>
      <p className="text-sm text-muted-foreground">
        Le calendrier conserve des dates de préparation ; aucun envoi planifié. Messages et
        commentaires restent des brouillons à copier. Les liens UTM n’installent aucun suivi et ne
        prouvent pas une attribution des inscriptions.
      </p>
      <div className="flex flex-wrap gap-2">
        <Button
          variant="outline"
          disabled={busy || Boolean(data.settings?.ai_pause_reason)}
          onClick={() => {
            mutate({ action: "pause", paused: true, confirmation: true }).catch(() => {});
          }}
        >
          Mettre l’IA en pause
        </Button>
        <Button
          variant="outline"
          disabled={busy || data.settings?.ai_pause_reason !== "Pause manuelle du CEO"}
          onClick={() => {
            if (
              window.confirm(
                "Reprendre les générations à votre demande ? Elles peuvent consommer des crédits IA.",
              )
            )
              mutate({ action: "pause", paused: false, confirmation: true }).catch(() => {});
          }}
        >
          Reprendre après pause manuelle
        </Button>
      </div>
      <p className="text-sm text-muted-foreground">
        IA :{" "}
        {data.aiConfigured
          ? "Clé configurée — disponibilité à vérifier lors d’une génération"
          : "Non configurée — clé IA requise dans les paramètres du projet"}
        {data.settings?.ai_pause_reason && ` · En pause : ${data.settings.ai_pause_reason}`}
      </p>
      <p className="text-sm">
        Validation ALL obligatoire · Budget : 0 FCFA · Aucune exécution externe disponible
      </p>
    </>
  );
}
