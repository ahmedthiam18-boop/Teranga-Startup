import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { adminCommercialTrial, getAdminTrials } from "@/lib/commercial/functions";
import { trialDaysLeft, trialStatusLabel } from "@/lib/commercial/model";

const actions = {
  demande: ["activer", "annuler"],
  actif: ["convertir", "annuler"],
  expire: ["convertir"],
} as Record<string, ("activer" | "convertir" | "annuler")[]>;

export function AdminTrials({ uid }: { uid: string | undefined }) {
  const list = useServerFn(getAdminTrials);
  const act = useServerFn(adminCommercialTrial);
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["commercial", "trials", uid], queryFn: () => list() });
  const [msg, setMsg] = useState("");
  async function run(id: string, action: "activer" | "convertir" | "annuler") {
    const note = window.prompt(`Note obligatoire (5 caractères min.) pour « ${action} » :`);
    if (!note || note.trim().length < 5) return;
    if (!window.confirm(`Confirmer « ${action} » ? Action journalisée, sans paiement.`)) return;
    try {
      await act({ data: { id, action, note, confirm: true } });
      setMsg("Action enregistrée.");
      await qc.invalidateQueries({ queryKey: ["commercial", "trials"] });
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Action refusée.");
    }
  }
  if (q.isLoading) return <p>Chargement…</p>;
  if (q.isError) return <p role="alert">Impossible de charger les essais.</p>;
  const rows = q.data ?? [];
  const count = (s: string) => rows.filter((r) => r.status === s).length;
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Demandés {count("demande")} · Actifs {count("actif")} · Expirés {count("expire")} ·
        Convertis {count("converti")}. La conversion se fait après accord/paiement hors plateforme.
      </p>
      {msg && <p role="status">{msg}</p>}
      {rows.length === 0 ? (
        <p>Aucun essai pour le moment.</p>
      ) : (
        <ul className="space-y-3">
          {rows.map((r) => (
            <li key={r.id} className="rounded-md border p-4 text-sm">
              <p className="font-semibold">
                {r.offer_key} — {trialStatusLabel[r.status] ?? r.status}
              </p>
              <p className="text-muted-foreground">
                Compte {r.user_id.slice(0, 8)}… · demandé le{" "}
                {new Date(r.requested_at).toLocaleDateString("fr-FR")}
                {r.status === "actif" && r.ends_at
                  ? ` · ${trialDaysLeft(r.ends_at)} jour(s) restant(s)`
                  : ""}
              </p>
              {r.notes && <p className="mt-1">Note : {r.notes}</p>}
              <div className="mt-2 flex flex-wrap gap-2">
                {(actions[r.status] ?? []).map((a) => (
                  <Button key={a} size="sm" variant="outline" onClick={() => void run(r.id, a)}>
                    {a}
                  </Button>
                ))}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
