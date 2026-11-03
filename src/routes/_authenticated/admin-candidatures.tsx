import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getAdminApplications, decideApplication } from "@/lib/applications.functions";
import { reviewSchema, APPLICATION_STATUS_LABEL, type ApplicationRow } from "@/lib/applications";
import { adminCanReview, type ApplicationStatus } from "@/lib/opportunities";
import { useAuth, useIsAdmin } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader } from "@/components/teranga/PageHeader";
import { ApplicationHistory } from "@/components/teranga/ApplicationHistory";
import { dateLabel } from "@/lib/public-opportunities";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin-candidatures")({
  head: () => ({
    meta: [
      { title: "Administration des candidatures — TERANGA STARTUP" },
      { name: "description", content: "Examinez les candidatures et consignez les décisions." },
      { property: "og:title", content: "Administration des candidatures — TERANGA STARTUP" },
      { property: "og:description", content: "Examen des dossiers avec historique des décisions." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminApplications,
});
function AdminApplications() {
  const { session } = useAuth();
  const admin = useIsAdmin();
  const read = useServerFn(getAdminApplications);
  const query = useQuery({
    queryKey: ["admin-applications", session?.user.id],
    queryFn: () => read(),
    enabled: admin.data === true,
  });
  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  if (admin.isPending) return <p className="container-page py-12">Vérification des permissions…</p>;
  if (admin.isError)
    return (
      <div className="container-page py-12">
        <p role="alert">Impossible de vérifier vos permissions.</p>
        <Button onClick={() => void admin.refetch()}>Réessayer</Button>
      </div>
    );
  if (!admin.data)
    return <h1 className="container-page py-12 text-2xl">Accès réservé aux administrateurs</h1>;
  const rows = (query.data?.items ?? []).filter(
    (a) =>
      (status === "all" || a.status === status) &&
      `${a.opportunities?.title ?? ""} ${a.id} ${a.user_id}`
        .toLowerCase()
        .includes(search.toLowerCase()),
  );
  const selected = query.data?.items.find((a) => a.id === selectedId);
  return (
    <>
      <PageHeader
        eyebrow="Administration"
        title="Candidatures"
        description="Examen des dossiers et décisions consignées."
      />
      <section className="container-page space-y-6 py-10">
        <Button asChild variant="outline">
          <Link to="/admin">Gestion des opportunités</Link>
        </Button>
        <div className="flex flex-wrap gap-3">
          <Input
            className="max-w-sm"
            aria-label="Rechercher une candidature"
            placeholder="Opportunité, identifiant du dossier ou du candidat"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            aria-label="Filtrer les candidatures"
            className="h-10 rounded-md border bg-background px-3 text-sm"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="all">Tous les statuts</option>
            {Object.entries(APPLICATION_STATUS_LABEL).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </div>
        {query.isPending ? (
          <p>Chargement des candidatures…</p>
        ) : query.isError ? (
          <div>
            <p role="alert">Impossible de charger les candidatures.</p>
            <Button onClick={() => void query.refetch()}>Réessayer</Button>
          </div>
        ) : !rows.length ? (
          <p className="border-b py-8 text-muted-foreground">
            Aucune candidature pour ces filtres.
          </p>
        ) : (
          <ul className="divide-y">
            {rows.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center justify-between gap-4 py-5">
                <div className="min-w-0">
                  <h2 className="break-words font-semibold">
                    {a.opportunities?.title ?? "Opportunité indisponible"}
                  </h2>
                  <p className="text-sm">
                    {APPLICATION_STATUS_LABEL[a.status]} ·{" "}
                    {dateLabel(a.submitted_at ?? a.created_at)}
                  </p>
                  <p className="break-all text-xs text-muted-foreground">Candidat : {a.user_id}</p>
                </div>
                <Button variant="outline" onClick={() => setSelectedId(a.id)}>
                  Examiner
                </Button>
              </li>
            ))}
          </ul>
        )}
        {selected && (
          <section className="border-t pt-6">
            <div className="flex flex-wrap justify-between gap-4">
              <h2 className="text-2xl font-semibold">{selected.opportunities?.title}</h2>
              <Button variant="ghost" onClick={() => setSelectedId(null)}>
                Fermer le dossier
              </Button>
            </div>
            <p className="mt-4 whitespace-pre-wrap break-words">
              {selected.pitch || "Motivation non renseignée"}
            </p>
            {selected.opportunities?.opportunity_criteria.map((c) => (
              <p key={c.id} className="mt-3 text-sm">
                {c.label} —{" "}
                {selected.criteria_answers &&
                typeof selected.criteria_answers === "object" &&
                c.id in selected.criteria_answers &&
                (selected.criteria_answers as Record<string, unknown>)[c.id] === true
                  ? "Déclaré satisfait"
                  : "Non confirmé"}
              </p>
            ))}
            <ReviewEditor key={`${selected.id}-${selected.updated_at}`} application={selected} />
            <ApplicationHistory
              events={(query.data?.events ?? []).filter((e) => e.application_id === selected.id)}
              userId={session?.user.id ?? ""}
            />
          </section>
        )}
      </section>
    </>
  );
}
function ReviewEditor({ application }: { application: ApplicationRow }) {
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const decide = useServerFn(decideApplication);
  const qc = useQueryClient();
  async function act(decision: "under_review" | "accepted" | "rejected") {
    const parsed = reviewSchema.safeParse({ id: application.id, decision, note });
    if (!parsed.success) {
      setError(parsed.error.issues.map((i) => i.message).join(" "));
      return;
    }
    if (
      !window.confirm(
        `Confirmer la décision « ${APPLICATION_STATUS_LABEL[decision]} » ? Le commentaire sera visible dans le suivi du candidat.`,
      )
    )
      return;
    setBusy(true);
    setError("");
    try {
      await decide({ data: parsed.data });
      await qc.invalidateQueries({ queryKey: ["admin-applications"] });
      await qc.invalidateQueries({ queryKey: ["applications"] });
      await qc.invalidateQueries({ queryKey: ["application", application.id] });
      toast.success("Décision enregistrée.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Décision impossible.");
    } finally {
      setBusy(false);
    }
  }
  if (!["submitted", "under_review"].includes(application.status))
    return (
      <p className="mt-5 text-muted-foreground">
        Aucune transition administrative disponible pour ce statut.
      </p>
    );
  return (
    <div className="mt-6 space-y-4">
      <label className="block space-y-2">
        <span>Commentaire au candidat (motif obligatoire pour un refus)</span>
        <Textarea
          value={note}
          maxLength={4000}
          disabled={busy}
          onChange={(e) => setNote(e.target.value)}
        />
      </label>
      {error && (
        <p role="alert" className="text-destructive">
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        {(["under_review", "accepted", "rejected"] as const)
          .filter((s) =>
            adminCanReview(
              application.status as ApplicationStatus,
              s,
              s === "rejected" ? "motif" : note,
            ),
          )
          .map((s) => (
            <Button
              key={s}
              variant={s === "rejected" ? "outline" : "default"}
              disabled={busy}
              onClick={() => void act(s)}
            >
              {s === "under_review"
                ? "Mettre en examen"
                : s === "accepted"
                  ? "Accepter"
                  : "Refuser"}
            </Button>
          ))}
      </div>
    </div>
  );
}
