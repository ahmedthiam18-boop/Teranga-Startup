import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  getApplication,
  saveMyApplication,
  withdrawMyApplication,
} from "@/lib/applications.functions";
import {
  applicationFormSchema,
  APPLICATION_STATUS_LABEL,
  motivationLabel,
} from "@/lib/applications";
import { candidateCanTransition } from "@/lib/opportunities";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { ApplicationHistory } from "@/components/teranga/ApplicationHistory";
import { OpportunityReadError } from "@/components/teranga/OpportunityReadError";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";

const options = (id: string, userId: string | undefined) =>
  queryOptions({
    queryKey: ["application", id, userId],
    queryFn: () => getApplication({ data: { id } }),
  });
export const Route = createFileRoute("/_authenticated/mes-candidatures/$id")({
  loader: async ({ context, params }) => {
    const { data } = await supabase.auth.getUser();
    return context.queryClient.ensureQueryData(options(params.id, data.user?.id));
  },
  head: () => ({
    meta: [
      { title: "Suivi de candidature — TERANGA STARTUP" },
      { name: "description", content: "Préparez et suivez votre candidature." },
      { property: "og:title", content: "Suivi de candidature — TERANGA STARTUP" },
      { property: "og:description", content: "Dossier et historique de votre candidature." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  pendingComponent: () => <p className="container-page py-12">Chargement du dossier…</p>,
  errorComponent: OpportunityReadError,
  component: ApplicationPage,
});
function ApplicationPage() {
  const { id } = Route.useParams();
  const { session } = useAuth();
  const { data } = useSuspenseQuery(options(id, session?.user.id));
  return <ApplicationEditor key={`${id}-${data.application.updated_at}`} data={data} />;
}
function ApplicationEditor({ data }: { data: Awaited<ReturnType<typeof getApplication>> }) {
  const { application: a, events, profile } = data;
  const [pitch, setPitch] = useState(a.pitch);
  const initial =
    a.criteria_answers &&
    typeof a.criteria_answers === "object" &&
    !Array.isArray(a.criteria_answers)
      ? (Object.fromEntries(
          Object.entries(a.criteria_answers).filter(([, value]) => typeof value === "boolean"),
        ) as Record<string, boolean>)
      : {};
  const [answers, setAnswers] = useState(initial);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const save = useServerFn(saveMyApplication);
  const withdraw = useServerFn(withdrawMyApplication);
  const qc = useQueryClient();
  const editable = a.status === "draft";
  const criteria = a.opportunities?.opportunity_criteria ?? [];
  async function act(action: "save" | "submit" | "withdraw") {
    if (
      action !== "save" &&
      !window.confirm(
        action === "submit"
          ? "Soumettre cette candidature ? Le dossier ne sera plus modifiable. Cette soumission reste interne à TERANGA STARTUP, sans envoi à l’organisme."
          : "Retirer cette candidature ? Cette action est définitive.",
      )
    )
      return;
    const form = applicationFormSchema.safeParse({
      id: a.id,
      pitch,
      criteria_answers: Object.fromEntries(criteria.map((c) => [c.id, answers[c.id] ?? false])),
      submit: action === "submit",
    });
    if (action !== "withdraw" && !form.success) {
      setError(form.error.issues.map((i) => i.message).join(" "));
      return;
    }
    setBusy(true);
    setError("");
    try {
      if (action === "withdraw") await withdraw({ data: { id: a.id } });
      else if (form.success) await save({ data: form.data });
      await qc.invalidateQueries({ queryKey: ["applications"] });
      await qc.invalidateQueries({ queryKey: ["application", a.id] });
      toast.success(
        action === "save"
          ? "Brouillon enregistré."
          : action === "submit"
            ? "Candidature soumise sur TERANGA STARTUP."
            : "Candidature retirée.",
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Action impossible.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="container-page max-w-4xl space-y-6 py-10">
      <Button asChild variant="ghost">
        <Link to="/mes-candidatures">Retour à mes candidatures</Link>
      </Button>
      <h1 className="break-words text-3xl font-semibold text-primary-deep">
        {a.opportunities?.title ?? "Opportunité non publiée"}
      </h1>
      <p className="font-medium">{APPLICATION_STATUS_LABEL[a.status]}</p>
      {a.opportunities && (
        <Link
          className="text-primary underline"
          to="/opportunites/$id"
          params={{ id: a.opportunity_id }}
        >
          Consulter l’opportunité
        </Link>
      )}
      <dl className="grid gap-3 border-y py-5 sm:grid-cols-3">
        <div>
          <dt className="text-sm text-muted-foreground">Nom</dt>
          <dd className="break-words">{profile?.full_name || "Non renseigné"}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted-foreground">Email</dt>
          <dd className="break-all">{profile?.email ?? "Non renseigné"}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted-foreground">Téléphone</dt>
          <dd>{profile?.phone || "Non renseigné"}</dd>
        </div>
      </dl>
      <Button asChild variant="outline" size="sm">
        <Link to="/profil">Modifier mes coordonnées</Link>
      </Button>
      <label className="block space-y-2">
        <span className="font-semibold">{motivationLabel(a.opportunities?.type)}</span>
        <Textarea
          value={pitch}
          maxLength={10000}
          rows={8}
          disabled={!editable || busy}
          onChange={(e) => setPitch(e.target.value)}
        />
      </label>
      {criteria.length > 0 && (
        <fieldset className="space-y-3">
          <legend className="mb-3 font-semibold">Auto-vérification des critères</legend>
          {criteria.map((c) => (
            <label key={c.id} className="flex items-start gap-3">
              <Checkbox
                disabled={!editable || busy}
                checked={answers[c.id] ?? false}
                onCheckedChange={(value) =>
                  setAnswers((old) => ({ ...old, [c.id]: value === true }))
                }
              />
              <span className="break-words">{c.label}</span>
            </label>
          ))}
        </fieldset>
      )}
      {a.review_note && (
        <section className="border-l-2 pl-4">
          <h2 className="font-semibold">Commentaire de l’administration</h2>
          <p className="whitespace-pre-wrap break-words">{a.review_note}</p>
        </section>
      )}
      {error && (
        <p role="alert" className="text-destructive">
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        {editable && (
          <>
            <Button variant="outline" disabled={busy} onClick={() => void act("save")}>
              Enregistrer le brouillon
            </Button>
            <Button disabled={busy || !a.opportunities} onClick={() => void act("submit")}>
              Soumettre la candidature
            </Button>
          </>
        )}
        {candidateCanTransition(a.status, "withdrawn") && (
          <Button variant="outline" disabled={busy} onClick={() => void act("withdraw")}>
            Retirer ma candidature
          </Button>
        )}
      </div>
      <p className="text-sm text-muted-foreground">
        Suivi interne à TERANGA STARTUP. Aucun dossier n’est envoyé automatiquement à l’organisme.
        Pièces jointes indisponibles.
      </p>
      <ApplicationHistory events={events} userId={a.user_id} />
    </section>
  );
}
