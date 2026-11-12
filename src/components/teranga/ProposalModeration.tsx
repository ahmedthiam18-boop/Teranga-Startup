import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  listProposals,
  proposalEvents,
  reviewProposal,
  saveProposalNotes,
} from "@/lib/ecosystem-proposals.functions";
import { canReviewProposal } from "@/lib/ecosystem-proposals";
import { ORG_CATEGORY_LABEL, type OrgCategory } from "@/lib/ecosystem";
import { safeOfficialUrl } from "@/lib/public-opportunities";

type Row = Awaited<ReturnType<typeof listProposals>>[number];
const labels: Record<string, string> = {
  pending: "En attente",
  approved: "Approuvée — brouillon créé",
  rejected: "Rejetée",
};
export function ProposalModeration() {
  const list = useServerFn(listProposals);
  const query = useQuery({ queryKey: ["admin-proposals"], queryFn: () => list() });
  const [filter, setFilter] = useState("pending");
  const [selected, setSelected] = useState<string | null>(null);
  const current = query.data?.find((p) => p.id === selected);
  return (
    <section aria-label="Propositions reçues" className="space-y-4 border-t pt-8">
      <h2 className="text-2xl">Propositions reçues</h2>
      <div className="flex flex-wrap gap-2">
        {["pending", "approved", "rejected", "all"].map((s) => (
          <Button
            key={s}
            variant={filter === s ? "default" : "outline"}
            onClick={() => setFilter(s)}
          >
            {labels[s] ?? "Toutes"}
          </Button>
        ))}
      </div>
      {query.isPending ? (
        <p>Chargement des propositions…</p>
      ) : query.error ? (
        <div>
          <p role="alert">Propositions indisponibles.</p>
          <Button onClick={() => void query.refetch()}>Réessayer</Button>
        </div>
      ) : (
        <>
          {current && (
            <ProposalReview key={current.id} row={current} close={() => setSelected(null)} />
          )}
          <ul className="divide-y">
            {query.data
              ?.filter((p) => filter === "all" || p.status === filter)
              .map((p) => (
                <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                  <div className="min-w-0">
                    <h3 className="break-words font-semibold">{p.name}</h3>
                    <p className="text-sm text-muted-foreground">
                      {labels[p.status]} · {p.city}, {p.region}
                    </p>
                  </div>
                  <Button variant="outline" onClick={() => setSelected(p.id)}>
                    Examiner
                  </Button>
                </li>
              ))}
          </ul>
          {!query.data?.some((p) => filter === "all" || p.status === filter) && (
            <p className="text-muted-foreground">Aucune proposition dans cette vue.</p>
          )}
          <p className="text-xs text-muted-foreground">
            Les 200 propositions les plus récentes sont affichées.
          </p>
        </>
      )}
    </section>
  );
}
function ProposalReview({ row, close }: { row: Row; close: () => void }) {
  const qc = useQueryClient();
  const review = useServerFn(reviewProposal);
  const save = useServerFn(saveProposalNotes);
  const events = useServerFn(proposalEvents);
  const history = useQuery({
    queryKey: ["proposal-events", row.id],
    queryFn: () => events({ data: { id: row.id } }),
  });
  const [notes, setNotes] = useState(row.internal_notes);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  async function act(decision?: "approved" | "rejected") {
    if (
      decision &&
      !window.confirm(
        decision === "approved"
          ? "Approuver et créer uniquement une fiche en brouillon, non vérifiée ?"
          : "Rejeter cette proposition ?",
      )
    )
      return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      if (decision) await review({ data: { id: row.id, decision, note } });
      else await save({ data: { id: row.id, notes } });
      await Promise.all([
        qc.invalidateQueries({ queryKey: ["admin-proposals"] }),
        qc.invalidateQueries({ queryKey: ["proposal-events", row.id] }),
        qc.invalidateQueries({ queryKey: ["admin-orgs"] }),
      ]);
      setMessage(
        decision === "approved"
          ? "Fiche créée en brouillon. Vérification et publication restent à effectuer séparément."
          : decision === "rejected"
            ? "Proposition rejetée."
            : "Notes enregistrées.",
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Action impossible.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="space-y-4 rounded-lg border bg-card p-5">
      <div className="flex flex-wrap justify-between gap-3">
        <h3 className="break-words text-xl">{row.name}</h3>
        <Button variant="ghost" onClick={close}>
          Fermer
        </Button>
      </div>
      <p>
        {ORG_CATEGORY_LABEL[row.category as OrgCategory]} · {row.city}, {row.region}
      </p>
      <p className="whitespace-pre-wrap break-words">{row.description}</p>
      <dl className="space-y-2">
        {[
          ["Site officiel", row.website],
          ["Source", row.source_url],
        ].map(([label, url]) => (
          <div key={label}>
            <dt className="font-medium">{label}</dt>
            <dd className="break-all">
              {url && safeOfficialUrl(url) ? (
                <a
                  href={url}
                  className="text-primary underline"
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                >
                  {url}
                </a>
              ) : (
                "Adresse invalide"
              )}
            </dd>
          </div>
        ))}
      </dl>
      {row.rejection_reason && <p>Motif de rejet : {row.rejection_reason}</p>}
      <label className="block space-y-2">
        <span>Notes internes — privées</span>
        <Textarea maxLength={4000} value={notes} onChange={(e) => setNotes(e.target.value)} />
      </label>
      <Button variant="outline" disabled={busy} onClick={() => void act()}>
        Enregistrer les notes
      </Button>
      {canReviewProposal(row.status) && (
        <>
          <label className="block space-y-2">
            <span>Motif de décision — requis pour rejeter, privé</span>
            <Textarea maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} />
          </label>
          <div className="flex flex-wrap gap-3">
            <Button disabled={busy} onClick={() => void act("approved")}>
              Approuver → créer un brouillon
            </Button>
            <Button
              variant="destructive"
              disabled={busy || note.trim().length < 3}
              onClick={() => void act("rejected")}
            >
              Rejeter avec motif
            </Button>
          </div>
        </>
      )}
      {error && (
        <p role="alert" className="text-destructive">
          {error}
        </p>
      )}
      {message && <p role="status">{message}</p>}
      <h4 className="font-semibold">Historique privé</h4>
      {history.isPending ? (
        <p>Chargement…</p>
      ) : history.error ? (
        <div>
          <p role="alert">Historique indisponible.</p>
          <Button variant="outline" onClick={() => void history.refetch()}>
            Réessayer
          </Button>
        </div>
      ) : (
        <ol className="space-y-2 text-sm">
          {history.data?.map((e) => (
            <li key={e.id} className="whitespace-pre-wrap break-words">
              {new Date(e.created_at).toLocaleString("fr-FR")} —{" "}
              {(
                {
                  submitted: "Proposition reçue",
                  approved: "Brouillon créé",
                  rejected: "Rejet",
                  notes_updated: "Notes modifiées",
                } as Record<string, string>
              )[e.action] ?? e.action}
              {e.note && ` — ${e.note}`}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
