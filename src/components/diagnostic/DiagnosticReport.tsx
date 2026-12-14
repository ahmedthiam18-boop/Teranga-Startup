import { Link } from "@tanstack/react-router";
import { CheckCircle2, Lock, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LegalNotice } from "@/components/teranga/LegalNotice";
import { DIAGNOSTIC_REPORT_OFFER, formatFcfa } from "@/lib/diagnostic-offer";
import type { DiagnosticPreview } from "@/lib/diagnostic-report";
import type { getDiagnosticReport } from "@/lib/diagnostic.functions";

type ReportResponse = Awaited<ReturnType<typeof getDiagnosticReport>>;
type Full = Extract<ReportResponse, { state: "full" }>["full"];

function Bullets({ items, empty }: { items: string[]; empty?: string }) {
  if (!items.length) return <p className="text-sm text-muted-foreground">{empty}</p>;
  return (
    <ul className="mt-2 space-y-1.5">
      {items.map((x) => (
        <li key={x} className="flex gap-2 text-sm">
          <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
          <span className="min-w-0">{x}</span>
        </li>
      ))}
    </ul>
  );
}

export function PreviewCard({ preview }: { preview: DiagnosticPreview }) {
  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs uppercase text-muted-foreground">Niveau d'orientation</p>
        <h2 className="text-3xl text-primary-deep">{preview.level}</h2>
        <p className="mt-1 text-muted-foreground">{preview.levelText}</p>
        <p className="mt-2 text-xs text-muted-foreground">
          Indice indicatif : {preview.total}/{preview.max} points selon vos réponses. Ce n'est ni
          une évaluation scientifique ni une décision d'éligibilité.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border p-4">
          <h3 className="font-semibold">Vos forces</h3>
          <Bullets
            items={preview.strengths}
            empty="Vos forces apparaîtront à mesure que le projet avance."
          />
        </div>
        <div className="rounded-xl border p-4">
          <h3 className="font-semibold">Premières priorités</h3>
          <Bullets items={preview.priorities} empty="Vos fondamentaux sont solides." />
        </div>
      </div>
    </div>
  );
}

export function Paywall({ preview }: { preview: DiagnosticPreview }) {
  const o = DIAGNOSTIC_REPORT_OFFER;
  return (
    <section className="rounded-2xl border-2 border-secondary/60 bg-secondary/10 p-5 print:hidden">
      <div className="flex items-center gap-2">
        <Lock className="size-5 text-primary-deep" />
        <h3 className="font-semibold text-primary-deep">{o.name}</h3>
      </div>
      <p className="mt-1 text-2xl font-bold text-primary-deep">
        {formatFcfa(o.priceFcfa)}{" "}
        <span className="text-xs font-normal text-muted-foreground">{o.priceNote}</span>
      </p>
      <p className="mt-3 text-sm">Le rapport complet contient :</p>
      <ul className="mt-1 grid gap-1 text-sm sm:grid-cols-2">
        {preview.hiddenSections.map((s) => (
          <li key={s} className="flex gap-2">
            <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent" />
            {s}
          </li>
        ))}
      </ul>
      <Button className="mt-4 w-full sm:w-auto" disabled aria-describedby="payment-soon">
        Paiement en ligne bientôt disponible
      </Button>
      <p id="payment-soon" className="mt-2 text-xs text-muted-foreground">
        Aucun paiement n'est encaissé pour l'instant. Pour être informé de l'ouverture, utilisez le{" "}
        <Link to="/nos-offres" className="underline">
          formulaire de Nos offres
        </Link>
        .
      </p>
      <LegalNotice docs={["cgv", "privacy"]} className="mt-2" />
    </section>
  );
}

export function FullReportView({ full }: { full: Full }) {
  return (
    <div className="space-y-6">
      <section>
        <h3 className="text-lg font-semibold text-primary-deep">Analyse par dimension</h3>
        <ul className="mt-2 grid gap-3 sm:grid-cols-2">
          {full.dimensions.map((d) => (
            <li key={d.key} className="break-inside-avoid rounded-xl border p-4">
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
              <p className="mt-2 text-sm text-muted-foreground">{d.analysis}</p>
            </li>
          ))}
        </ul>
      </section>
      <div className="grid gap-4 sm:grid-cols-2">
        <section className="rounded-xl border p-4">
          <h3 className="font-semibold">Forces</h3>
          <Bullets items={full.strengths} empty="Aucune force marquée pour l'instant." />
        </section>
        <section className="rounded-xl border p-4">
          <h3 className="font-semibold">Points faibles</h3>
          <Bullets items={full.weaknesses} empty="Aucune dimension sous la moitié des points." />
        </section>
      </div>
      <section className="rounded-xl border border-accent/40 p-4">
        <h3 className="font-semibold">Risques et points à vérifier</h3>
        <Bullets items={full.risks} />
      </section>
      <section>
        <h3 className="font-semibold">Priorités ordonnées</h3>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm">
          {full.priorities.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ol>
      </section>
      <section>
        <h3 className="font-semibold">Recommandations</h3>
        <Bullets items={full.recommendations} />
      </section>
      <section>
        <h3 className="font-semibold">Formations TERANGA ACADÉMIE recommandées</h3>
        <ul className="mt-2 space-y-2">
          {full.courses.map((c) => (
            <li key={c.to} className="rounded-xl border p-3 text-sm">
              <a
                href={c.to}
                className="font-medium text-primary underline-offset-2 hover:underline"
              >
                {c.title}
              </a>
              <p className="text-xs text-muted-foreground">{c.why}</p>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h3 className="font-semibold">Opportunités correspondant à vos critères</h3>
        {full.opportunities.length ? (
          <ul className="mt-2 space-y-2">
            {full.opportunities.map((o) => (
              <li key={o.id} className="rounded-xl border p-3 text-sm">
                <Link
                  to="/opportunites/$id"
                  params={{ id: o.id }}
                  className="font-medium text-primary hover:underline"
                >
                  {o.title}
                </Link>
                <p className="text-xs text-muted-foreground">{o.reasons.join(" · ")}</p>
              </li>
            ))}
            <li className="text-xs text-muted-foreground">
              Vérifiez l'éligibilité sur chaque fiche avant de candidater.
            </li>
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">
            Aucune opportunité publiée ne correspond pour l'instant à vos besoins, secteur et
            région.
          </p>
        )}
      </section>
      <section>
        <h3 className="font-semibold">Structures de l'annuaire</h3>
        {full.organizations.length ? (
          <ul className="mt-2 space-y-2">
            {full.organizations.map((o) => (
              <li key={o.id} className="rounded-xl border p-3 text-sm">
                <Link
                  to="/ecosysteme/$slug"
                  params={{ slug: o.slug }}
                  className="font-medium text-primary hover:underline"
                >
                  {o.name}
                </Link>
                <p className="text-xs text-muted-foreground">{o.reasons.join(" · ")}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">
            Aucune structure publiée et vérifiée ne correspond pour l'instant à vos besoins.
          </p>
        )}
      </section>
      <section>
        <h3 className="font-semibold">Feuille de route</h3>
        <div className="mt-2 grid gap-3 md:grid-cols-3">
          {full.roadmap.map((r) => (
            <div
              key={r.horizon}
              className="break-inside-avoid rounded-xl border-t-4 border-t-secondary border p-4"
            >
              <p className="font-semibold text-primary-deep">{r.horizon}</p>
              <Bullets items={r.actions} />
            </div>
          ))}
        </div>
      </section>
      <p className="text-xs text-muted-foreground">
        Rapport d'orientation fondé sur vos seules réponses. Il ne garantit ni financement ni
        éligibilité.
      </p>
      <Button variant="outline" onClick={() => window.print()} className="print:hidden">
        <Printer className="size-4" /> Imprimer ou enregistrer en PDF
      </Button>
    </div>
  );
}
