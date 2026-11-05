import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Bell, CalendarClock, FileText, Loader2, Search } from "lucide-react";
import { PageHeader } from "@/components/teranga/PageHeader";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import {
  NOTIFICATION_FILTERS,
  filterNotifications,
  safeInternalLink,
  unreadCount,
  type NotificationFilter,
} from "@/lib/notifications";
import {
  getMyNotifications,
  markAllNotificationsRead,
  markNotificationsRead,
} from "@/lib/notifications.functions";

export const Route = createFileRoute("/_authenticated/notifications")({
  head: () => ({
    meta: [
      { title: "Mes alertes — TERANGA STARTUP" },
      {
        name: "description",
        content: "Suivi de vos candidatures, opportunités correspondantes et échéances.",
      },
      { property: "og:title", content: "Mes alertes — TERANGA STARTUP" },
      { property: "og:description", content: "Vos notifications TERANGA STARTUP." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: NotificationsPage,
});

const ICON = { application: FileText, opportunity: Search, deadline: CalendarClock } as const;

function NotificationsPage() {
  const { session } = useAuth();
  const uid = session?.user.id;
  const qc = useQueryClient();
  const load = useServerFn(getMyNotifications);
  const markOne = useServerFn(markNotificationsRead);
  const markAll = useServerFn(markAllNotificationsRead);
  const [filter, setFilter] = useState<NotificationFilter>("all");
  const [busy, setBusy] = useState(false);
  const q = useQuery({ queryKey: ["notifications", uid], queryFn: () => load(), enabled: !!uid });

  async function run(fn: () => Promise<unknown>) {
    setBusy(true);
    try {
      await fn();
      await qc.invalidateQueries({ queryKey: ["notifications", uid] });
      await qc.invalidateQueries({ queryKey: ["notifications-unread", uid] });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Action impossible.");
    } finally {
      setBusy(false);
    }
  }

  const items = q.data?.items ?? [];
  const shown = filterNotifications(items, filter);
  const unread = unreadCount(items);

  return (
    <>
      <PageHeader
        eyebrow="Notifications"
        title="Mes alertes"
        description="Évolution de vos candidatures, opportunités correspondant à votre profil et échéances proches."
      />
      <section className="container-page max-w-4xl space-y-5 py-10">
        <p className="rounded-xl bg-secondary p-3 text-xs text-muted-foreground">
          Les alertes d'opportunités et d'échéances sont calculées automatiquement chaque jour à
          06:00 (heure de Dakar), et mises à jour aussi à l'ouverture de cette page. Elles
          s'affichent uniquement ici : aucun e-mail ni notification push n'est envoyé. Les
          correspondances reposent sur votre secteur et votre région : vérifiez toujours les
          critères d'éligibilité sur la fiche.
        </p>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div role="tablist" aria-label="Filtrer" className="flex flex-wrap gap-2">
            {NOTIFICATION_FILTERS.map((f) => (
              <button
                key={f.value}
                role="tab"
                aria-selected={filter === f.value}
                onClick={() => setFilter(f.value)}
                className={`rounded-full border px-4 py-1.5 text-sm ${filter === f.value ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:border-primary"}`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <Button
            size="sm"
            variant="outline"
            disabled={busy || unread === 0}
            onClick={() => void run(() => markAll())}
          >
            Tout marquer comme lu{unread ? ` (${unread})` : ""}
          </Button>
        </div>
        {q.isPending ? (
          <p className="flex items-center gap-2">
            <Loader2 className="animate-spin" />
            Chargement…
          </p>
        ) : q.error ? (
          <div className="space-y-2">
            <p role="alert" className="text-destructive">
              Impossible de charger vos notifications.
            </p>
            <Button variant="outline" onClick={() => void q.refetch()}>
              Réessayer
            </Button>
          </div>
        ) : (
          <>
            {q.data?.syncFailed && (
              <p role="alert" className="text-sm text-destructive">
                Les nouvelles alertes n'ont pas pu être calculées ; affichage des alertes déjà
                enregistrées.
              </p>
            )}
            {shown.length === 0 ? (
              <div className="rounded-3xl border border-dashed p-8 text-center">
                <Bell className="mx-auto mb-3 size-8 text-muted-foreground" />
                <p className="font-medium">
                  Aucune alerte {filter === "all" ? "" : "dans cette catégorie "}pour l'instant.
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Complétez votre profil entrepreneurial, sauvegardez des opportunités ou candidatez
                  pour recevoir des alertes.
                </p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  <Button asChild size="sm" variant="outline">
                    <Link to="/profil">Mon profil</Link>
                  </Button>
                  <Button asChild size="sm">
                    <Link to="/opportunites">Voir les opportunités</Link>
                  </Button>
                </div>
              </div>
            ) : (
              <ul className="space-y-3">
                {shown.map((n) => {
                  const Icon = ICON[n.category as keyof typeof ICON] ?? Bell;
                  const href = safeInternalLink(n.link);
                  return (
                    <li
                      key={n.id}
                      className={`flex min-w-0 gap-3 rounded-2xl border p-4 ${n.read_at ? "bg-card" : "border-primary/40 bg-secondary"}`}
                    >
                      <Icon className="mt-1 size-5 shrink-0 text-primary" aria-hidden />
                      <div className="min-w-0 flex-1">
                        <p className="break-words font-medium">
                          {!n.read_at && <span className="sr-only">Non lue : </span>}
                          {n.title}
                        </p>
                        <p className="break-words text-sm text-muted-foreground">{n.message}</p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {new Date(n.created_at).toLocaleString("fr-FR", {
                            dateStyle: "medium",
                            timeStyle: "short",
                          })}
                        </p>
                        <div className="mt-2 flex flex-wrap gap-3 text-sm">
                          {href && (
                            <Link
                              {...(href.kind === "opportunites"
                                ? { to: "/opportunites/$id" as const, params: { id: href.id } }
                                : {
                                    to: "/mes-candidatures/$id" as const,
                                    params: { id: href.id },
                                  })}
                              className="font-medium text-primary underline-offset-2 hover:underline"
                              onClick={() => {
                                if (!n.read_at) void run(() => markOne({ data: { ids: [n.id] } }));
                              }}
                            >
                              Voir
                            </Link>
                          )}
                          {!n.read_at && (
                            <button
                              className="underline"
                              disabled={busy}
                              onClick={() => void run(() => markOne({ data: { ids: [n.id] } }))}
                            >
                              Marquer comme lu
                            </button>
                          )}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </>
        )}
      </section>
    </>
  );
}
