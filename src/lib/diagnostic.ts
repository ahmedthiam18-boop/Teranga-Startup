import { z } from "zod";

/** Orientation tool only: levels are explained rule by rule, never a scientific score. */
export const NEEDS = [
  { value: "financement", label: "Financement" },
  { value: "accompagnement", label: "Accompagnement" },
  { value: "formation", label: "Formation" },
  { value: "reseau", label: "Réseau" },
  { value: "commercialisation", label: "Commercialisation" },
] as const;
export type Need = (typeof NEEDS)[number]["value"];

const opt = <T extends [string, ...string[]]>(values: T) => z.enum(values).optional();

export const answersSchema = z.object({
  projectName: z.string().trim().max(120).optional(),
  sector: z.string().trim().max(80).optional(),
  region: z.string().trim().max(80).optional(),
  description: z.string().trim().max(1000).optional(),
  stage: opt(["idee", "prototype", "lancement", "croissance"]),
  teamSize: opt(["solo", "2-3", "4+"]),
  teamSkills: opt(["non", "partiel", "oui"]),
  fullTime: opt(["non", "oui"]),
  customers: opt(["non", "hypothese", "valide"]),
  paying: opt(["aucun", "quelques", "reguliers"]),
  competition: opt(["non", "oui"]),
  revenueModel: opt(["aucun", "defini", "teste"]),
  formalized: opt(["non", "en_cours", "oui"]),
  needs: z
    .array(z.enum(["financement", "accompagnement", "formation", "reseau", "commercialisation"]))
    .max(5)
    .optional(),
  blockers: z.string().trim().max(1000).optional(),
});
export type Answers = z.infer<typeof answersSchema>;

export const STEPS = [
  { key: "project", label: "Projet", required: ["sector", "region"] },
  { key: "stage", label: "Stade", required: ["stage"] },
  { key: "team", label: "Équipe", required: ["teamSize", "teamSkills", "fullTime"] },
  { key: "market", label: "Marché & clients", required: ["customers", "paying", "competition"] },
  { key: "business", label: "Modèle économique", required: ["revenueModel", "formalized"] },
  { key: "needs", label: "Besoins", required: ["needs"] },
  { key: "summary", label: "Synthèse", required: [] },
] as const satisfies readonly {
  key: string;
  label: string;
  required: readonly (keyof Answers)[];
}[];

export function stepMissing(step: number, a: Answers): string[] {
  const s = STEPS[step];
  if (!s) return [];
  return s.required.filter((k) => {
    const v = a[k];
    return Array.isArray(v) ? v.length === 0 : !v || (typeof v === "string" && !v.trim());
  });
}
/** First step that still lacks required answers (the summary step when all are complete). */
export function firstIncompleteStep(a: Answers) {
  const i = STEPS.findIndex((_, idx) => stepMissing(idx, a).length > 0);
  return i === -1 ? STEPS.length - 1 : i;
}
export const isComplete = (a: Answers) => firstIncompleteStep(a) === STEPS.length - 1;

type Dimension = { key: string; label: string; points: number; max: number; reason: string };

const pts = (map: Record<string, number>, key: string | undefined) => (key ? (map[key] ?? 0) : 0);

export function dimensions(a: Answers): Dimension[] {
  const stagePts = pts({ idee: 0, prototype: 1, lancement: 2, croissance: 3 }, a.stage);
  const team =
    (a.teamSize === "solo" || !a.teamSize ? 0 : 1) +
    (a.teamSkills === "oui" ? 1 : 0) +
    (a.fullTime === "oui" ? 1 : 0);
  const market =
    pts({ non: 0, hypothese: 1, valide: 2 }, a.customers) +
    pts({ aucun: 0, quelques: 1, reguliers: 2 }, a.paying) +
    (a.competition === "oui" ? 1 : 0);
  const business =
    pts({ aucun: 0, defini: 1, teste: 2 }, a.revenueModel) +
    pts({ non: 0, en_cours: 0, oui: 1 }, a.formalized);
  return [
    {
      key: "stage",
      label: "Stade",
      points: stagePts,
      max: 3,
      reason: `Stade déclaré : ${a.stage ?? "non renseigné"}.`,
    },
    {
      key: "team",
      label: "Équipe",
      points: team,
      max: 3,
      reason: "Taille, complémentarité des compétences et temps plein.",
    },
    {
      key: "market",
      label: "Marché & clients",
      points: market,
      max: 5,
      reason: "Clients identifiés/validés, clients payants, concurrence connue.",
    },
    {
      key: "business",
      label: "Modèle économique",
      points: business,
      max: 3,
      reason: "Modèle de revenus défini ou testé, structure formalisée.",
    },
  ];
}

export const LEVELS = [
  {
    min: 0,
    label: "Exploration",
    text: "Le projet se précise : priorité à la validation du besoin client.",
  },
  {
    min: 4,
    label: "Structuration",
    text: "Les bases existent : il faut consolider l'équipe, l'offre et le modèle économique.",
  },
  {
    min: 8,
    label: "Traction",
    text: "Le projet a des premiers clients : priorité à la croissance commerciale et au financement adapté.",
  },
  {
    min: 12,
    label: "Développement",
    text: "Le projet est installé : priorité au passage à l'échelle et aux partenariats.",
  },
] as const;

export function maturity(a: Answers) {
  const dims = dimensions(a);
  const total = dims.reduce((s, d) => s + d.points, 0);
  const max = dims.reduce((s, d) => s + d.max, 0);
  const level = [...LEVELS].reverse().find((l) => total >= l.min) ?? LEVELS[0];
  return { total, max, level, dims };
}

/** Every applicable priority, most foundational first. */
export function priorityList(a: Answers): string[] {
  const p: string[] = [];
  if (a.customers !== "valide")
    p.push("Valider le besoin auprès de clients potentiels (entretiens, prévente).");
  if (a.paying === "aucun") p.push("Obtenir de premiers clients payants, même en petit volume.");
  if (a.revenueModel !== "teste") p.push("Tester votre modèle de revenus (prix, canal, marge).");
  if (a.teamSkills !== "oui")
    p.push("Compléter les compétences clés de l'équipe (associé, mentor, prestataire).");
  if (a.formalized !== "oui")
    p.push("Formaliser la structure juridique : souvent demandé par les financeurs.");
  if (a.competition !== "oui") p.push("Analyser la concurrence et votre différenciation.");
  return p;
}

export function priorities(a: Answers): string[] {
  return priorityList(a).slice(0, 4);
}

/** Opportunity types that answer each declared need. */
export const NEED_TYPES: Record<Need, string[]> = {
  financement: ["Financement", "Concours", "Appel à projets"],
  accompagnement: ["Incubation", "Accompagnement"],
  formation: ["Formation"],
  reseau: ["Accompagnement", "Incubation"],
  commercialisation: ["Accompagnement", "Appel à projets"],
};

type Opp = {
  id: string;
  title: string;
  type: string;
  sector: string;
  region: string;
  deadline: string | null;
};

const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

/**
 * Matches only on information really provided by both sides: a declared need → type,
 * and sector/region only when the opportunity specifies them. No eligibility claim.
 */
export function matchOpportunities(
  a: Answers,
  opps: Opp[],
  today = new Date().toISOString().slice(0, 10),
) {
  const types = new Set((a.needs ?? []).flatMap((n) => NEED_TYPES[n]));
  if (!types.size) return [];
  return opps
    .filter((o) => !o.deadline || o.deadline >= today)
    .filter((o) => types.has(o.type))
    .map((o) => {
      const reasons = [`Correspond à votre besoin (${o.type})`];
      if (o.sector && a.sector) {
        if (!norm(o.sector).includes(norm(a.sector)) && !norm(a.sector).includes(norm(o.sector)))
          return null;
        reasons.push(`Secteur : ${o.sector}`);
      }
      if (o.region && a.region) {
        const r = norm(o.region);
        if (!(r === "senegal" || r.includes(norm(a.region)) || norm(a.region).includes(r)))
          return null;
        reasons.push(`Zone : ${o.region}`);
      }
      return { ...o, reasons };
    })
    .filter((o): o is Opp & { reasons: string[] } => o !== null)
    .slice(0, 6);
}

/** Directory categories (ecosystem_organizations.category) that may help with each need. */
export const NEED_ORG_CATEGORIES: Record<Need, string[]> = {
  financement: ["investisseur", "financeur"],
  accompagnement: ["incubateur", "accelerateur", "accompagnement"],
  formation: ["accompagnement", "incubateur"],
  reseau: ["partenaire", "accelerateur", "incubateur"],
  commercialisation: ["accelerateur", "partenaire", "accompagnement"],
};

type Org = {
  id: string;
  slug: string;
  name: string;
  category: string;
  region: string;
  city: string;
  status: string;
  verified_at: string | null;
  verification_source: string;
};

/**
 * Deterministic directory suggestions: only published, verified entries whose category serves a
 * declared need. Same-region entries come first. Never implies open calls or guaranteed funding.
 */
export function matchOrganizations<T extends Org>(a: Answers, orgs: T[], limit = 6) {
  const needs = a.needs ?? [];
  if (!needs.length) return [];
  const region = a.region ? norm(a.region) : "";
  return orgs
    .filter((o) => o.status === "published" && !!o.verified_at && !!o.verification_source)
    .map((o) => {
      const served = needs.filter((n) => NEED_ORG_CATEGORIES[n].includes(o.category));
      if (!served.length) return null;
      const place = norm(`${o.city} ${o.region}`);
      const sameRegion = !!region && !!place.trim() && place.includes(region);
      const reasons = [
        `Peut être utile pour : ${served
          .map((n) => NEEDS.find((x) => x.value === n)?.label ?? n)
          .join(", ")
          .toLowerCase()}`,
      ];
      if (sameRegion) reasons.push(`Présente dans votre région (${a.region})`);
      return { ...o, reasons, sameRegion, score: served.length };
    })
    .filter((o): o is T & { reasons: string[]; sameRegion: boolean; score: number } => o !== null)
    .sort(
      (x, y) =>
        Number(y.sameRegion) - Number(x.sameRegion) ||
        y.score - x.score ||
        x.name.localeCompare(y.name, "fr"),
    )
    .slice(0, limit);
}
