import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LegalNotice } from "@/components/teranga/LegalNotice";
import { useAuth } from "@/lib/auth";
import { getMyCommercialTrial, requestCommercialTrial } from "@/lib/commercial/functions";
import {
  isTrialEligible,
  TRIAL_DAYS,
  trialDaysLeft,
  trialStatusLabel,
  type Offer,
} from "@/lib/commercial/model";

export function TrialPanel({ offers }: { offers: Offer[] }) {
  const { session, loading } = useAuth();
  const uid = session?.user.id;
  const eligible = offers.filter(isTrialEligible);
  const getTrial = useServerFn(getMyCommercialTrial);
  const request = useServerFn(requestCommercialTrial);
  const qc = useQueryClient();
  const trial = useQuery({
    queryKey: ["commercial", "trial", uid],
    queryFn: () => getTrial(),
    enabled: !!uid,
  });
  const [offerKey, setOfferKey] = useState("");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  if (!eligible.length) return null;
  const nameOf = (k: string) => offers.find((o) => o.key === k)?.name ?? k;
  async function submit() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await request({ data: { offer_key: offerKey as never, consent: consent as true } });
      await qc.invalidateQueries({ queryKey: ["commercial", "trial", uid] });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Demande impossible.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="mt-10 rounded-lg border bg-card p-6" aria-labelledby="trial-title">
      <h2 id="trial-title" className="text-2xl font-semibold text-primary-deep">
        Essai gratuit de {TRIAL_DAYS} jours
      </h2>
      <p className="mt-3 max-w-3xl text-sm text-muted-foreground">
        Réservé aux comptes qui choisissent explicitement une offre PRO ou INVEST. Il démarre à
        l’activation de l’offre, après validation par l’équipe. À l’échéance, aucun prélèvement
        automatique : une souscription explicite est nécessaire pour continuer. Sans souscription,
        seuls les avantages payants sont suspendus ; votre compte et vos données sont conservés. Un
        seul essai par compte.
      </p>
      {loading ? null : !uid ? (
        <Button asChild className="mt-4">
          <Link to="/connexion" search={{}}>
            Se connecter pour demander l’essai
          </Link>
        </Button>
      ) : trial.isLoading ? (
        <Loader2 className="mt-4 size-5 animate-spin" aria-label="Chargement" />
      ) : trial.isError ? (
        <p role="alert" className="mt-4 text-destructive">
          Impossible de charger votre essai.
        </p>
      ) : trial.data ? (
        <div role="status" className="mt-4 text-sm">
          <p>
            <strong>{nameOf(trial.data.offer_key)}</strong> — statut :{" "}
            {trialStatusLabel[trial.data.status] ?? trial.data.status}
          </p>
          {trial.data.status === "demande" && (
            <p className="mt-1">Demande reçue ; l’essai démarrera à son activation.</p>
          )}
          {trial.data.status === "actif" && trial.data.ends_at && (
            <p className="mt-1">
              Fin le {new Date(trial.data.ends_at).toLocaleDateString("fr-FR")} (
              {trialDaysLeft(trial.data.ends_at)} jour(s) restant(s)).
            </p>
          )}
          {trial.data.status === "expire" && (
            <p className="mt-1">
              Essai terminé : avantages payants suspendus, données conservées. Demandez un devis
              pour souscrire.
            </p>
          )}
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          <label className="block max-w-sm space-y-1 text-sm">
            Offre choisie *
            <select
              className="w-full rounded-md border bg-background p-2"
              value={offerKey}
              onChange={(e) => setOfferKey(e.target.value)}
            >
              <option value="">Choisir une offre</option>
              {eligible.map((o) => (
                <option key={o.key} value={o.key}>
                  {o.name}
                </option>
              ))}
            </select>
          </label>
          <label className="flex gap-2 text-sm">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
            />
            Je choisis cette offre payante et j’ai compris qu’aucun paiement n’est prélevé.
          </label>
          <LegalNotice docs={["cgv", "privacy"]} />
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <Button disabled={!offerKey || !consent || busy} onClick={() => void submit()}>
            {busy && <Loader2 className="size-4 animate-spin" />} Demander l’essai
          </Button>
        </div>
      )}
    </section>
  );
}
