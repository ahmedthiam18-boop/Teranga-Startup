import { useMemo, useState, type ReactNode } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth, useIsAdmin } from "@/lib/auth";
import { getInsights, type InsightsData } from "@/lib/insights/functions";
import {
  countLabel,
  defaultRange,
  growthPct,
  insightsFilterSchema,
  reliabilityLabel,
  toCsv,
  type CsvRow,
  type InsightsFilter,
  type Reliability,
} from "@/lib/insights/model";

export const Route = createFileRoute("/_authenticated/admin-insights")({
  head: () => ({
    meta: [
      { title: "TERANGA INSIGHTS — Administration" },
      {
        name: "description",
        content: "Tableau de bord décisionnel agrégé, réservé aux administrateurs.",
      },
      { property: "og:title", content: "TERANGA INSIGHTS — Administration" },
      { property: "og:description", content: "Indicateurs agrégés réservés aux administrateurs." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: InsightsPage,
});

const fmt = countLabel;

function Kpi({
  label,
  value,
  r,
  source,
}: {
  label: string;
  value: ReactNode;
  r: Reliability;
  source: string;
}) {
  return (
    <div className="rounded-lg border bg-card p-4">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-primary-deep">
        {r === "C" ? "Donnée non collectée" : value}
      </p>
      <p className="mt-2 text-xs text-muted-foreground">
        <span className="rounded bg-secondary px-1.5 py-0.5 font-medium">{r}</span>{" "}
        {reliabilityLabel[r]} · {source}
      </p>
    </div>
  );
}
function Breakdown({
  title,
  data,
  r,
  source,
}: {
  title: string;
  data: Record<string, number | null>;
  r: Reliability;
  source: string;
}) {
  const rows = Object.entries(data).sort((a, b) => (b[1] ?? 0) - (a[1] ?? 0));
  const max = Math.max(1, ...rows.map(([, v]) => v ?? 0));
  return (
    <div className="rounded-lg border bg-card p-4">
      <h3 className="font-semibold">{title}</h3>
      <p className="text-xs text-muted-foreground">
        {r} · {reliabilityLabel[r]} · {source}
      </p>
      {rows.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">Aucune donnée sur la période.</p>
      ) : (
        <ul className="mt-3 space-y-2 text-sm">
          {rows.map(([k, v]) => (
            <li key={k}>
              <div className="flex justify-between gap-2">
                <span className="break-words">{k || "Non renseigné"}</span>
                <span className="font-medium">{countLabel(v)}</span>
              </div>
              <div className="mt-1 h-1.5 rounded bg-secondary">
                <div
                  className="h-1.5 rounded bg-primary"
                  style={{ width: `${((v ?? 0) / max) * 100}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
const grid = "grid gap-4 sm:grid-cols-2 lg:grid-cols-3";

export function buildRows(d: InsightsData): CsvRow[] {
  const rows: CsvRow[] = [];
  const add = (
    section: string,
    indicateur: string,
    valeur: number | string | null,
    fiabilite: Reliability,
    source: string,
  ) =>
    rows.push({
      section,
      indicateur,
      valeur: typeof valeur === "number" ? String(valeur) : (valeur ?? "< 3"),
      fiabilite,
      source,
    });
  const o = d.overview;
  add("Vue générale", "Comptes (total)", o.accounts_total, "A", "comptes");
  add("Vue générale", "Nouveaux comptes", o.accounts_new, "A", "comptes");
  add("Vue générale", "Utilisateurs actifs", o.active_users, "B", "actions enregistrées");
  add(
    "Vue générale",
    "Utilisateurs récurrents (≥ 2 jours)",
    o.returning_users,
    "B",
    "actions enregistrées",
  );
  const bd = (
    section: string,
    name: string,
    m: Record<string, number | null>,
    r: Reliability,
    s: string,
  ) =>
    Object.entries(m).forEach(([k, v]) =>
      add(section, `${name} : ${k || "Non renseigné"}`, v, r, s),
    );
  bd("Entrepreneurs", "Secteur", d.by_sector, "B", "profils entrepreneurs");
  bd("Entrepreneurs", "Région", d.by_region, "B", "profils entrepreneurs");
  bd("Entrepreneurs", "Stade", d.by_stage, "B", "profils entrepreneurs");
  add(
    "Entrepreneurs",
    "Profils complets",
    d.profile_completeness.complete,
    "A",
    "profils entrepreneurs",
  );
  add("Entrepreneurs", "Diagnostics terminés", d.diagnostics_completed, "B", "diagnostics");
  bd("Structures", "Statut", d.organizations, "A", "annuaire");
  add("Opportunités", "Publiées", d.opportunities.published, "A", "opportunités");
  add("Opportunités", "Favoris", d.opportunities.favorites, "A", "favoris");
  add(
    "Opportunités",
    "Candidatures soumises (publiées)",
    d.opportunities.submitted_in_period,
    "A",
    "candidatures",
  );
  add("Formations", "Apprenants actifs", d.learning.active_learners, "A", "progression");
  add("Formations", "Leçons terminées", d.learning.lessons_completed, "A", "progression");
  bd("Commercial", "Demandes", d.commercial.requests, "A", "demandes commerciales");
  bd("Commercial", "Abonnements", d.commercial.subscriptions, "A", "abonnements manuels");
  Object.entries(d.commercial.trials).forEach(([k, v]) =>
    add("Commercial", `Essais ${k}`, v, "A", "essais"),
  );
  add(
    "Commercial",
    "Chiffre d'affaires encaissé (FCFA)",
    d.commercial.confirmed_payments,
    "A",
    "aucun paiement enregistré",
  );
  bd("Entrepreneurs", "Département", d.by_department, "B", "entrepreneur_profiles.department");
  bd("Entrepreneurs", "Commune", d.by_commune, "B", "entrepreneur_profiles.commune");
  add(
    "Visiteurs",
    "Pages publiques consultées (global)",
    d.traffic.started_on ? d.traffic.page_views : "Donnée non collectée",
    d.traffic.started_on ? "B" : "C",
    "insights_daily_counters",
  );
  add(
    "Opportunités",
    "Consultations de fiches (global)",
    d.traffic.started_on ? d.traffic.opportunity_views : "Donnée non collectée",
    d.traffic.started_on ? "B" : "C",
    "insights_daily_counters",
  );
  add(
    "Visiteurs",
    "Visiteurs uniques",
    "Donnée non collectée",
    "C",
    "aucun identifiant persistant",
  );
  return rows;
}

function download(name: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

function InsightsPage() {
  const admin = useIsAdmin();
  const { session } = useAuth();
  const fetchInsights = useServerFn(getInsights);
  const [draft, setDraft] = useState<InsightsFilter>(() => defaultRange());
  const [filter, setFilter] = useState<InsightsFilter>(draft);
  const [filterError, setFilterError] = useState("");
  const q = useQuery({
    queryKey: ["insights", session?.user.id, filter],
    queryFn: () => fetchInsights({ data: filter }),
    enabled: admin.data === true,
    retry: false,
  });
  const rows = useMemo(() => (q.data ? buildRows(q.data) : []), [q.data]);
  if (admin.isPending)
    return (
      <p className="container-page flex gap-2 py-16">
        <Loader2 className="animate-spin" /> Vérification des droits…
      </p>
    );
  if (admin.data !== true)
    return <h1 className="container-page py-16 text-3xl">Accès réservé aux administrateurs</h1>;
  function apply() {
    const clean = {
      ...draft,
      region: draft.region?.trim() || undefined,
      sector: draft.sector?.trim() || undefined,
      role: draft.role || undefined,
    };
    const p = insightsFilterSchema.safeParse(clean);
    if (!p.success) return setFilterError("Filtres invalides : vérifiez les dates.");
    setFilterError("");
    setFilter(p.data);
  }
  const d = q.data;
  const growth = d ? growthPct(d.overview.accounts_new, d.overview.accounts_prev) : null;
  const stamp = `${filter.from}_${filter.to}`;
  return (
    <section className="container-page space-y-6 py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-primary-deep">TERANGA INSIGHTS</h1>
          <p className="text-sm text-muted-foreground">
            Agrégats uniquement · groupes de moins de 3 personnes masqués · période {filter.from} →{" "}
            {filter.to}
          </p>
        </div>
        {d && (
          <div className="flex flex-wrap gap-2 print:hidden">
            <Button
              variant="outline"
              onClick={() =>
                download(`insights_${stamp}.csv`, toCsv(rows, false), "text/csv;charset=utf-8")
              }
            >
              CSV
            </Button>
            <Button
              variant="outline"
              onClick={() =>
                download(`insights_${stamp}_excel.csv`, toCsv(rows), "text/csv;charset=utf-8")
              }
            >
              Excel
            </Button>
            <Button variant="outline" onClick={() => window.print()}>
              PDF / Imprimer
            </Button>
          </div>
        )}
      </div>
      <div className="grid gap-3 rounded-lg border bg-card p-4 sm:grid-cols-2 lg:grid-cols-6 print:hidden">
        <label className="text-sm">
          Du
          <Input
            type="date"
            value={draft.from}
            onChange={(e) => setDraft({ ...draft, from: e.target.value })}
          />
        </label>
        <label className="text-sm">
          Au
          <Input
            type="date"
            value={draft.to}
            onChange={(e) => setDraft({ ...draft, to: e.target.value })}
          />
        </label>
        <label className="text-sm">
          Région
          <Input
            value={draft.region ?? ""}
            maxLength={80}
            onChange={(e) => setDraft({ ...draft, region: e.target.value })}
          />
        </label>
        <label className="text-sm">
          Secteur
          <Input
            value={draft.sector ?? ""}
            maxLength={80}
            onChange={(e) => setDraft({ ...draft, sector: e.target.value })}
          />
        </label>
        <label className="text-sm">
          Type de compte
          <select
            className="h-10 w-full rounded-md border bg-background px-2"
            value={draft.role ?? ""}
            onChange={(e) =>
              setDraft({ ...draft, role: (e.target.value || undefined) as InsightsFilter["role"] })
            }
          >
            <option value="">Tous</option>
            <option value="entrepreneur">Entrepreneur</option>
            <option value="startup">Startup</option>
            <option value="investor">Investisseur</option>
            <option value="partner">Partenaire</option>
          </select>
        </label>
        <div className="flex items-end">
          <Button className="w-full" onClick={apply}>
            Appliquer
          </Button>
        </div>
        {filterError && (
          <p role="alert" className="text-sm text-destructive sm:col-span-2 lg:col-span-6">
            {filterError}
          </p>
        )}
      </div>
      <p className="text-sm text-muted-foreground">
        Les stocks sont actuels ; les événements utilisent la période UTC sélectionnée. Les filtres
        de profil concernent les comptes, leur activité et leurs formations. Structures : région
        uniquement ; demandes et abonnements : globaux. Fréquentation : globale, pages principales,
        sans dédoublonnage ni filtrage des robots ; aucune estimation de personnes uniques. Aucun
        historique avant la mise en place du suivi.
      </p>
      {q.isPending ? (
        <p className="flex gap-2">
          <Loader2 className="animate-spin" /> Calcul…
        </p>
      ) : q.isError || !d ? (
        <div className="space-y-3">
          <p role="alert">Impossible de calculer les indicateurs.</p>
          <Button onClick={() => void q.refetch()}>Réessayer</Button>
        </div>
      ) : (
        <Tabs defaultValue="overview" className="print:hidden">
          <TabsList className="h-auto flex-wrap print:hidden">
            {[
              { value: "overview", label: "Vue générale" },
              { value: "entrepreneurs", label: "Entrepreneurs" },
              { value: "visitors", label: "Visiteurs" },
              { value: "structures", label: "Structures" },
              { value: "opportunities", label: "Opportunités" },
              { value: "learning", label: "Formations" },
              { value: "commercial", label: "Commercial" },
              { value: "acquisition", label: "Acquisition" },
            ].map(({ value, label }) => (
              <TabsTrigger key={value} value={value}>
                {label}
              </TabsTrigger>
            ))}
          </TabsList>
          <TabsContent value="overview" className="space-y-4">
            <div className={grid}>
              <Kpi
                label="Candidatures soumises (opportunités publiées)"
                value={fmt(d.opportunities.submitted_in_period)}
                r="A"
                source="indicateur clé du projet"
              />
              <Kpi
                label="Comptes (total)"
                value={fmt(d.overview.accounts_total)}
                r="A"
                source="comptes"
              />
              <Kpi
                label="Nouveaux comptes"
                value={`${fmt(d.overview.accounts_new)}${growth === null ? "" : ` (${growth > 0 ? "+" : ""}${growth} % vs période précédente)`}`}
                r="A"
                source="comptes"
              />
              <Kpi
                label="Profils entrepreneurs"
                value={fmt(d.overview.entrepreneur_profiles)}
                r="A"
                source="profils entrepreneurs"
              />
              <Kpi
                label="Utilisateurs actifs"
                value={fmt(d.overview.active_users)}
                r="B"
                source="favoris, candidatures, leçons, diagnostic (pas de journal de connexion)"
              />
              <Kpi
                label="Visiteurs uniques"
                value=""
                r="C"
                source="aucun identifiant visiteur collecté"
              />
            </div>
            <Breakdown
              title="Comptes par type"
              data={d.by_role}
              r="A"
              source="type déclaré à l’inscription"
            />
          </TabsContent>
          <TabsContent value="entrepreneurs" className="space-y-4">
            <div className={grid}>
              <Breakdown title="Secteur" data={d.by_sector} r="B" source="profils entrepreneurs" />
              <Breakdown title="Région" data={d.by_region} r="B" source="profils entrepreneurs" />
              <Breakdown title="Stade" data={d.by_stage} r="B" source="profils entrepreneurs" />
              <Breakdown
                title="Inscriptions par mois"
                data={d.signups_by_month}
                r="A"
                source="comptes"
              />
              <Kpi
                label="Profils complets / partiels"
                value={`${fmt(d.profile_completeness.complete)} / ${fmt(d.profile_completeness.partial)}`}
                r="A"
                source={`complétude moyenne ${d.profile_completeness.avg_pct ?? "masquée"} %`}
              />
              <Kpi
                label="Diagnostics terminés"
                value={fmt(d.diagnostics_completed)}
                r="B"
                source="diagnostic entrepreneur"
              />
              <Breakdown
                title="Département"
                data={d.by_department}
                r="B"
                source="entrepreneur_profiles.department (facultatif)"
              />
              <Breakdown
                title="Commune"
                data={d.by_commune}
                r="B"
                source="entrepreneur_profiles.commune (facultatif)"
              />
            </div>
          </TabsContent>
          <TabsContent value="visitors" className="space-y-4">
            <div className={grid}>
              <Kpi
                label="Visiteurs uniques"
                value=""
                r="C"
                source="aucun identifiant persistant ; personnes uniques non mesurées"
              />
              <Kpi
                label="Pages publiques consultées"
                value={fmt(d.traffic.page_views)}
                r={d.traffic.started_on ? "B" : "C"}
                source="insights_daily_counters ; pages principales uniquement"
              />
              <Kpi
                label="Sources, pays, appareils"
                value=""
                r="C"
                source="non transmis aux compteurs anonymes"
              />
              <Breakdown
                title="Typologie déclarée (comptes)"
                data={d.by_role}
                r="B"
                source="type déclaré ; visiteurs anonymes non déterminés"
              />
            </div>
          </TabsContent>
          <TabsContent value="structures" className="space-y-4">
            <div className={grid}>
              <Breakdown
                title="Structures par statut"
                data={d.organizations}
                r="A"
                source="annuaire"
              />
              <Breakdown
                title="Propositions reçues (période)"
                data={d.proposals}
                r="A"
                source="propositions publiques"
              />
              <Kpi label="Activité des structures" value="" r="C" source="non mesurée" />
            </div>
          </TabsContent>
          <TabsContent value="opportunities" className="space-y-4">
            <div className={grid}>
              <Kpi
                label="Opportunités publiées"
                value={fmt(d.opportunities.published)}
                r="A"
                source="opportunités"
              />
              <Kpi
                label="Consultations de fiches publiées"
                value={fmt(d.traffic.opportunity_views)}
                r={d.traffic.started_on ? "B" : "C"}
                source="insights_daily_counters ; ouvertures, pas personnes uniques"
              />
              <Kpi
                label="Favoris ajoutés"
                value={fmt(d.opportunities.favorites)}
                r="A"
                source="favoris"
              />
              <Kpi
                label="Candidatures soumises"
                value={fmt(d.opportunities.submitted_in_period)}
                r="A"
                source="candidatures"
              />
              <Breakdown
                title="Candidatures par statut"
                data={d.opportunities.applications_by_status}
                r="A"
                source="candidatures"
              />
            </div>
          </TabsContent>
          <TabsContent value="learning" className="space-y-4">
            <div className={grid}>
              <Kpi
                label="Apprenants actifs"
                value={fmt(d.learning.active_learners)}
                r="A"
                source="leçons terminées"
              />
              <Kpi
                label="Leçons terminées"
                value={fmt(d.learning.lessons_completed)}
                r="A"
                source="progression"
              />
              <Kpi
                label="Inscriptions, réussites, attestations"
                value=""
                r="C"
                source="non enregistrées par conception"
              />
              <Breakdown
                title="Leçons terminées par formation"
                data={Object.fromEntries(
                  Object.entries(d.learning.by_course).map(([k, v]) => [k, v.lessons]),
                )}
                r="A"
                source="progression"
              />
            </div>
          </TabsContent>
          <TabsContent value="commercial" className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Demande ≠ activation ≠ paiement confirmé ≠ chiffre d’affaires. Aucun prestataire de
              paiement n’est intégré.
            </p>
            <div className={grid}>
              <Kpi
                label="Chiffre d’affaires encaissé"
                value={`${fmt(d.commercial.confirmed_payments)} FCFA — aucun paiement enregistré`}
                r="A"
                source="paiements confirmés (aucun)"
              />
              <Breakdown
                title="Demandes devis / démo (période)"
                data={d.commercial.requests}
                r="A"
                source="demandes commerciales"
              />
              <Breakdown
                title="Abonnements par statut"
                data={d.commercial.subscriptions}
                r="A"
                source="abonnements manuels"
              />
              <Breakdown
                title="Abonnements actifs par offre"
                data={d.commercial.subscriptions_by_offer}
                r="A"
                source="abonnements manuels"
              />
              <Kpi
                label="Essais demandés / activés"
                value={`${fmt(d.commercial.trials.requested)} / ${fmt(d.commercial.trials.activated)}`}
                r="A"
                source="essais (période)"
              />
              <Kpi
                label="Essais expirés / convertis"
                value={`${fmt(d.commercial.trials.expired)} / ${fmt(d.commercial.trials.converted)}`}
                r="A"
                source="essais"
              />
              <Kpi
                label="Renouvellements / résiliations"
                value=""
                r="C"
                source="non suivis dans les abonnements manuels"
              />
            </div>
          </TabsContent>
          <TabsContent value="acquisition" className="space-y-4">
            <div className={grid}>
              <Kpi label="1. Visiteurs uniques" value="" r="C" source="non collecté" />
              <Kpi
                label="2. Comptes créés"
                value={fmt(d.overview.accounts_new)}
                r="A"
                source="comptes"
              />
              <Kpi
                label="3. Profils entrepreneurs complets"
                value={fmt(d.profile_completeness.complete)}
                r="A"
                source="profils"
              />
              <Kpi
                label="4. Actifs / récurrents"
                value={`${fmt(d.overview.active_users)} / ${fmt(d.overview.returning_users)}`}
                r="B"
                source="actions enregistrées"
              />
              <Kpi
                label="Sources de trafic"
                value=""
                r="C"
                source="statistiques Lovable uniquement"
              />
            </div>
          </TabsContent>
        </Tabs>
      )}
      {d && (
        <table className="hidden w-full text-sm print:table">
          <caption>
            TERANGA INSIGHTS — {filter.from} au {filter.to} · région {filter.region || "toutes"} ·
            secteur {filter.sector || "tous"} · type {filter.role || "tous"}
          </caption>
          <thead>
            <tr>
              <th>Section</th>
              <th>Indicateur</th>
              <th>Valeur</th>
              <th>Fiabilité / source</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i}>
                <td>{row.section}</td>
                <td>{row.indicateur}</td>
                <td>{row.valeur}</td>
                <td>
                  {row.fiabilite} · {row.source}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
