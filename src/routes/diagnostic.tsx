import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { CheckCircle2, Loader2, Lock } from "lucide-react";
import { PageHeader } from "@/components/teranga/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/lib/auth";
import { ORG_CATEGORY_LABEL, type OrgCategory } from "@/lib/ecosystem";
import { safeOfficialUrl } from "@/lib/public-opportunities";
import {
  NEEDS,
  STEPS,
  firstIncompleteStep,
  isComplete,
  maturity,
  priorities,
  stepMissing,
  type Answers,
} from "@/lib/diagnostic";
import {
  getDiagnosticMatches,
  getDiagnosticOrganizations,
  getMyDiagnostic,
  saveMyDiagnostic,
} from "@/lib/diagnostic.functions";

export const Route = createFileRoute("/diagnostic")({
  head: () => ({
    meta: [
      { title: "Diagnostic entrepreneurial — TERANGA STARTUP" },
      {
        name: "description",
        content:
          "Un outil d'orientation pour situer votre projet, identifier vos priorités et repérer des opportunités adaptées.",
      },
      { property: "og:title", content: "Diagnostic entrepreneurial — TERANGA STARTUP" },
      {
        property: "og:description",
        content: "Situez votre projet et trouvez les bonnes connexions.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: DiagnosticPage,
});

function DiagnosticPage() {
  const { session, loading } = useAuth();
  return (
    <>
      <PageHeader
        eyebrow="Diagnostic"
        title="Diagnostic entrepreneurial"
        description="Un outil d'orientation, pas une note scientifique : il vous aide à situer votre projet et à choisir vos prochaines actions."
      />
      <section className="container-page py-10">
        {loading ? (
          <p className="flex items-center gap-2">
            <Loader2 className="animate-spin" />
            Chargement…
          </p>
        ) : !session ? (
          <div className="mx-auto max-w-xl rounded-3xl border bg-card p-8 text-center shadow-soft">
            <Lock className="mx-auto mb-4 size-8 text-primary" />
            <h2 className="text-2xl">Connectez-vous pour faire votre diagnostic</h2>
            <p className="mt-2 text-muted-foreground">
              Vos réponses restent privées : elles ne sont visibles que par vous.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button asChild>
                <Link to="/connexion" search={{ redirect: "/diagnostic" }}>
                  Se connecter
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link to="/inscription">Créer un compte</Link>
              </Button>
            </div>
          </div>
        ) : (
          <Wizard key={session.user.id} userId={session.user.id} />
        )}
      </section>
    </>
  );
}

const sel = "h-10 w-full rounded-md border bg-background px-3 text-sm";

function Wizard({ userId }: { userId: string }) {
  const load = useServerFn(getMyDiagnostic);
  const save = useServerFn(saveMyDiagnostic);
  const qc = useQueryClient();
  const query = useQuery({ queryKey: ["my-diagnostic", userId], queryFn: () => load() });
  const [answers, setAnswers] = useState<Answers>({});
  const [step, setStep] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [showErrors, setShowErrors] = useState(false);

  useEffect(() => {
    if (!query.data) return;
    const d = query.data.diagnostic;
    const p = query.data.profile;
    const initial: Answers = d?.answers ?? {
      ...(p?.sector ? { sector: p.sector } : {}),
      ...(p?.region ? { region: p.region } : {}),
      ...(p?.description ? { description: p.description } : {}),
      ...(p?.stage ? { stage: p.stage as Answers["stage"] } : {}),
    };
    setAnswers(initial);
    setCompleted(d?.status === "completed");
    setStep(
      d?.status === "completed"
        ? STEPS.length - 1
        : Math.min(d?.step ?? 0, firstIncompleteStep(initial)),
    );
  }, [query.data]);

  if (query.isPending)
    return (
      <p className="flex items-center gap-2">
        <Loader2 className="animate-spin" />
        Chargement de votre diagnostic…
      </p>
    );
  if (query.error)
    return (
      <div className="space-y-3">
        <p role="alert" className="text-destructive">
          Impossible de charger votre diagnostic.
        </p>
        <Button variant="outline" onClick={() => void query.refetch()}>
          Réessayer
        </Button>
      </div>
    );

  const set = <K extends keyof Answers>(k: K, v: Answers[K]) =>
    setAnswers((a) => ({ ...a, [k]: v }));
  const missing = stepMissing(step, answers);
  const isSummary = step === STEPS.length - 1;

  async function persist(nextStep: number, complete: boolean) {
    setBusy(true);
    try {
      const saved = await save({ data: { answers, step: nextStep, complete } });
      setCompleted(saved.status === "completed");
      setStep(nextStep);
      await qc.invalidateQueries({ queryKey: ["my-diagnostic", userId] });
      await qc.invalidateQueries({ queryKey: ["diagnostic-matches", userId] });
      if (complete) toast.success("Diagnostic enregistré.");
      return true;
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Enregistrement impossible.");
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function next() {
    if (missing.length) {
      setShowErrors(true);
      return;
    }
    setShowErrors(false);
    const to = step + 1;
    await persist(to, to === STEPS.length - 1 && isComplete(answers));
  }

  const choice = <K extends keyof Answers>(k: K, label: string, options: [string, string][]) => (
    <fieldset className="space-y-2">
      <legend className="text-sm font-medium">{label} *</legend>
      <div className="flex flex-wrap gap-2">
        {options.map(([v, l]) => (
          <label
            key={v}
            className={`cursor-pointer rounded-full border px-4 py-2 text-sm ${answers[k] === v ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:border-primary"}`}
          >
            <input
              type="radio"
              className="sr-only"
              name={k}
              checked={answers[k] === v}
              onChange={() => set(k, v as Answers[K])}
            />
            {l}
          </label>
        ))}
      </div>
      {showErrors && missing.includes(k) && (
        <p className="text-sm text-destructive">Réponse requise.</p>
      )}
    </fieldset>
  );

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <ol className="flex flex-wrap gap-2 text-xs" aria-label="Étapes">
        {STEPS.map((s, i) => (
          <li
            key={s.key}
            aria-current={i === step ? "step" : undefined}
            className={`rounded-full px-3 py-1 ${i === step ? "bg-primary text-primary-foreground" : i < step ? "bg-secondary text-primary" : "bg-muted text-muted-foreground"}`}
          >
            {i + 1}. {s.label}
          </li>
        ))}
      </ol>
      {completed && !isSummary && (
        <p className="rounded-lg bg-gold-soft p-3 text-sm text-gold-foreground">
          Vous mettez à jour un diagnostic déjà terminé ; il repassera en brouillon jusqu'à la
          synthèse.
        </p>
      )}
      <div className="space-y-5 rounded-3xl border bg-card p-6 shadow-soft">
        {step === 0 && (
          <>
            <label className="block space-y-1 text-sm">
              <span className="font-medium">Nom du projet</span>
              <Input
                value={answers.projectName ?? ""}
                onChange={(e) => set("projectName", e.target.value)}
              />
            </label>
            <label className="block space-y-1 text-sm">
              <span className="font-medium">Secteur *</span>
              <Input
                value={answers.sector ?? ""}
                onChange={(e) => set("sector", e.target.value)}
                placeholder="Agritech, santé, commerce…"
              />
              {showErrors && missing.includes("sector") && (
                <span className="text-destructive">Réponse requise.</span>
              )}
            </label>
            <label className="block space-y-1 text-sm">
              <span className="font-medium">Région *</span>
              <Input
                value={answers.region ?? ""}
                onChange={(e) => set("region", e.target.value)}
                placeholder="Dakar, Thiès…"
              />
              {showErrors && missing.includes("region") && (
                <span className="text-destructive">Réponse requise.</span>
              )}
            </label>
            <label className="block space-y-1 text-sm">
              <span className="font-medium">Description courte</span>
              <Textarea
                rows={3}
                maxLength={1000}
                value={answers.description ?? ""}
                onChange={(e) => set("description", e.target.value)}
              />
            </label>
          </>
        )}
        {step === 1 &&
          choice("stage", "Stade de développement", [
            ["idee", "Idée"],
            ["prototype", "Prototype"],
            ["lancement", "Lancement"],
            ["croissance", "Croissance"],
          ])}
        {step === 2 && (
          <>
            {choice("teamSize", "Taille de l'équipe", [
              ["solo", "Seul(e)"],
              ["2-3", "2 à 3"],
              ["4+", "4 ou plus"],
            ])}
            {choice("teamSkills", "Compétences clés couvertes (technique, commercial, gestion)", [
              ["non", "Non"],
              ["partiel", "En partie"],
              ["oui", "Oui"],
            ])}
            {choice("fullTime", "Au moins une personne à temps plein", [
              ["non", "Non"],
              ["oui", "Oui"],
            ])}
          </>
        )}
        {step === 3 && (
          <>
            {choice("customers", "Clients cibles", [
              ["non", "Pas encore identifiés"],
              ["hypothese", "Identifiés (hypothèse)"],
              ["valide", "Besoin validé auprès d'eux"],
            ])}
            {choice("paying", "Clients payants", [
              ["aucun", "Aucun"],
              ["quelques", "Quelques-uns"],
              ["reguliers", "Réguliers"],
            ])}
            {choice("competition", "Concurrence analysée", [
              ["non", "Non"],
              ["oui", "Oui"],
            ])}
          </>
        )}
        {step === 4 && (
          <>
            {choice("revenueModel", "Modèle de revenus", [
              ["aucun", "Pas encore défini"],
              ["defini", "Défini"],
              ["teste", "Testé sur le marché"],
            ])}
            {choice("formalized", "Structure juridique", [
              ["non", "Non formalisée"],
              ["en_cours", "En cours"],
              ["oui", "Formalisée"],
            ])}
          </>
        )}
        {step === 5 && (
          <>
            <fieldset className="space-y-2">
              <legend className="text-sm font-medium">
                Vos besoins prioritaires * (plusieurs choix possibles)
              </legend>
              <div className="flex flex-wrap gap-2">
                {NEEDS.map((n) => {
                  const on = answers.needs?.includes(n.value) ?? false;
                  return (
                    <label
                      key={n.value}
                      className={`cursor-pointer rounded-full border px-4 py-2 text-sm ${on ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:border-primary"}`}
                    >
                      <input
                        type="checkbox"
                        className="sr-only"
                        checked={on}
                        onChange={() =>
                          set(
                            "needs",
                            on
                              ? (answers.needs ?? []).filter((x) => x !== n.value)
                              : [...(answers.needs ?? []), n.value],
                          )
                        }
                      />
                      {n.label}
                    </label>
                  );
                })}
              </div>
              {showErrors && missing.includes("needs") && (
                <p className="text-sm text-destructive">Choisissez au moins un besoin.</p>
              )}
            </fieldset>
            <label className="block space-y-1 text-sm">
              <span className="font-medium">Principaux blocages</span>
              <Textarea
                rows={3}
                maxLength={1000}
                value={answers.blockers ?? ""}
                onChange={(e) => set("blockers", e.target.value)}
              />
            </label>
          </>
        )}
        {isSummary && <Summary answers={answers} userId={userId} completed={completed} />}
      </div>
      <div className="flex flex-wrap gap-3">
        {step > 0 && (
          <Button
            variant="outline"
            disabled={busy}
            onClick={() => {
              setShowErrors(false);
              setStep(step - 1);
            }}
          >
            Précédent
          </Button>
        )}
        {!isSummary && (
          <Button disabled={busy} onClick={() => void next()}>
            {busy && <Loader2 className="animate-spin" />}
            {step === STEPS.length - 2 ? "Voir la synthèse" : "Suivant"}
          </Button>
        )}
        {!isSummary && (
          <Button
            variant="ghost"
            disabled={busy}
            onClick={() =>
              void persist(step, false).then((ok) => ok && toast.success("Brouillon enregistré."))
            }
          >
            Enregistrer le brouillon
          </Button>
        )}
        {isSummary && (
          <Button variant="outline" onClick={() => setStep(0)}>
            Mettre à jour mes réponses
          </Button>
        )}
      </div>
    </div>
  );
}

function Summary({
  answers,
  userId,
  completed,
}: {
  answers: Answers;
  userId: string;
  completed: boolean;
}) {
  const m = maturity(answers);
  const p = priorities(answers);
  const fetchMatches = useServerFn(getDiagnosticMatches);
  const matches = useQuery({
    queryKey: ["diagnostic-matches", userId],
    queryFn: () => fetchMatches(),
    enabled: completed,
  });
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs uppercase text-muted-foreground">Niveau d'orientation</p>
        <h2 className="text-3xl text-primary-deep">{m.level.label}</h2>
        <p className="mt-1 text-muted-foreground">{m.level.text}</p>
        <p className="mt-2 text-xs text-muted-foreground">
          Repère indicatif ({m.total}/{m.max} points selon vos réponses), pas une évaluation
          scientifique ni une décision d'éligibilité.
        </p>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2">
        {m.dims.map((d) => (
          <li key={d.key} className="rounded-xl border p-4">
            <div className="flex justify-between text-sm font-medium">
              <span>{d.label}</span>
              <span>
                {d.points}/{d.max}
              </span>
            </div>
            <div className="mt-2 h-2 rounded-full bg-muted" aria-hidden>
              <div
                className="h-2 rounded-full bg-primary"
                style={{ width: `${(d.points / d.max) * 100}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-muted-foreground">{d.reason}</p>
          </li>
        ))}
      </ul>
      <div>
        <h3 className="font-semibold">Priorités d'action</h3>
        {p.length ? (
          <ul className="mt-2 space-y-1">
            {p.map((x) => (
              <li key={x} className="flex gap-2 text-sm">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                {x}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">
            Vos fondamentaux sont solides : concentrez-vous sur la croissance et les partenariats.
          </p>
        )}
      </div>
      <div>
        <h3 className="font-semibold">Opportunités correspondantes</h3>
        {!completed ? (
          <p className="text-sm text-muted-foreground">
            Terminez le diagnostic pour voir les opportunités.
          </p>
        ) : matches.isPending ? (
          <p className="text-sm">Recherche…</p>
        ) : matches.error ? (
          <p role="alert" className="text-sm text-destructive">
            Impossible de charger les opportunités.
          </p>
        ) : matches.data?.length ? (
          <ul className="mt-2 space-y-2">
            {matches.data.map((o) => (
              <li key={o.id} className="rounded-xl border p-4">
                <Link
                  to="/opportunites/$id"
                  params={{ id: o.id }}
                  className="font-medium text-primary underline-offset-2 hover:underline"
                >
                  {o.title}
                </Link>
                <p className="text-xs text-muted-foreground">{o.reasons.join(" · ")}</p>
              </li>
            ))}
            <li className="text-xs text-muted-foreground">
              Vérifiez les critères d'éligibilité sur chaque fiche avant de candidater.
            </li>
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">
            Aucune opportunité publiée ne correspond pour l'instant à vos besoins, secteur et
            région.{" "}
            <Link to="/opportunites" className="underline">
              Voir toutes les opportunités
            </Link>
          </p>
        )}
      </div>
      <DirectorySuggestions userId={userId} completed={completed} />
    </div>
  );
}

function DirectorySuggestions({ userId, completed }: { userId: string; completed: boolean }) {
  const fetchOrgs = useServerFn(getDiagnosticOrganizations);
  const orgs = useQuery({
    queryKey: ["diagnostic-organizations", userId],
    queryFn: () => fetchOrgs(),
    enabled: completed,
  });
  return (
    <section aria-labelledby="diag-orgs">
      <h3 id="diag-orgs" className="font-semibold">
        Structures de l'écosystème à contacter
      </h3>
      <p className="text-xs text-muted-foreground">
        Suggestions fondées sur vos besoins et la catégorie des fiches vérifiées de l'annuaire.
        Elles n'indiquent ni un appel à candidatures ouvert ni un financement garanti.
      </p>
      {!completed ? (
        <p className="mt-2 text-sm text-muted-foreground">
          Terminez le diagnostic pour voir les structures suggérées.
        </p>
      ) : orgs.isPending ? (
        <p className="mt-2 text-sm">Recherche…</p>
      ) : orgs.error ? (
        <div className="mt-2 space-y-2">
          <p role="alert" className="text-sm text-destructive">
            Impossible de charger les structures.
          </p>
          <Button size="sm" variant="outline" onClick={() => void orgs.refetch()}>
            Réessayer
          </Button>
        </div>
      ) : orgs.data?.length ? (
        <ul className="mt-3 grid gap-3 sm:grid-cols-2">
          {orgs.data.map((o) => {
            const site = safeOfficialUrl(o.website);
            return (
              <li key={o.id} className="min-w-0 rounded-xl border p-4">
                <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-semibold text-primary">
                  {ORG_CATEGORY_LABEL[o.category as OrgCategory] ?? o.category}
                </span>
                <Link
                  to="/ecosysteme/$slug"
                  params={{ slug: o.slug }}
                  className="mt-2 block break-words font-medium text-primary underline-offset-2 hover:underline"
                >
                  {o.name}
                </Link>
                {(o.city || o.region) && (
                  <p className="text-xs text-muted-foreground">
                    {[o.city, o.region].filter(Boolean).join(", ")}
                  </p>
                )}
                <p className="mt-2 line-clamp-3 text-sm">{o.description}</p>
                <p className="mt-2 text-xs text-muted-foreground">{o.reasons.join(" · ")}</p>
                {site && (
                  <a
                    href={site}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="mt-2 inline-block text-xs underline"
                  >
                    Site officiel
                  </a>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-muted-foreground">
          Aucune structure publiée de l'annuaire ne correspond pour l'instant à vos besoins.{" "}
          <Link to="/ecosysteme" className="underline">
            Consulter l'annuaire
          </Link>
        </p>
      )}
      {completed && (
        <Button asChild size="sm" variant="outline" className="mt-4">
          <Link to="/ecosysteme">Explorer tout l'annuaire</Link>
        </Button>
      )}
    </section>
  );
}
