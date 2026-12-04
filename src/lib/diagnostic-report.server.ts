import { maturity, priorityList, type Answers } from "./diagnostic";
import { strengthsOf } from "./diagnostic-report";

/** Paid report content. Server-only so detailed recommendations never ship in the browser bundle. */
export type CourseLink = { to: string; title: string; why: string };
export type FullReport = {
  dimensions: { key: string; label: string; points: number; max: number; analysis: string }[];
  strengths: string[];
  weaknesses: string[];
  risks: string[];
  priorities: string[];
  recommendations: string[];
  courses: CourseLink[];
  roadmap: { horizon: "30 jours" | "60 jours" | "90 jours"; actions: string[] }[];
};

const C = {
  idee: {
    to: "/formations/de-lidee-au-projet-entrepreneurial",
    title: "De l'idée au projet entrepreneurial",
  },
  marche: {
    to: "/formations/etude-de-marche-strategie-commerciale",
    title: "Étude de marché et stratégie commerciale",
  },
  bp: {
    to: "/formations/business-plan-previsionnel-financier",
    title: "Construire son business plan et son prévisionnel financier",
  },
  formaliser: {
    to: "/formations/creer-formaliser-entreprise-senegal",
    title: "Créer et formaliser son entreprise au Sénégal",
  },
  financement: {
    to: "/formations/rechercher-financement-preparer-dossier",
    title: "Rechercher un financement et préparer son dossier",
  },
  ventes: {
    to: "/formations/developper-ventes-negocier-fideliser-clients",
    title: "Développer ses ventes, négocier et fidéliser ses clients",
  },
  marketing: {
    to: "/formations/marketing-digital-reseaux-sociaux",
    title: "Marketing digital et réseaux sociaux",
  },
  gestion: {
    to: "/formations/gerer-entreprise-quotidien-organisation-pilotage",
    title: "Gérer son entreprise au quotidien",
  },
  equipe: {
    to: "/formations/recruter-manager-developper-equipe",
    title: "Recruter, manager et développer son équipe",
  },
  croissance: {
    to: "/formations/developper-entreprise-croissance-partenariats-marches",
    title: "Développer son entreprise : croissance, partenariats et nouveaux marchés",
  },
} as const;

const ANALYSIS: Record<string, (a: Answers, ratio: number) => string> = {
  stage: (a) =>
    ({
      idee: "Projet au stade de l'idée : l'enjeu principal est de vérifier que le problème existe vraiment pour vos clients.",
      prototype:
        "Prototype en cours : confrontez-le rapidement à de vrais utilisateurs avant d'investir davantage.",
      lancement:
        "Activité lancée : il faut maintenant stabiliser l'offre, les ventes et l'organisation.",
      croissance:
        "Phase de croissance : le pilotage, l'équipe et les partenariats deviennent décisifs.",
    })[a.stage ?? "idee"] ?? "Stade non renseigné.",
  team: (a, r) =>
    r >= 0.67
      ? "Équipe complète et disponible : un atout pour exécuter et rassurer des partenaires."
      : `Équipe à renforcer : ${a.teamSize === "solo" ? "vous portez le projet seul(e), " : ""}${a.teamSkills !== "oui" ? "des compétences clés manquent, " : ""}${a.fullTime !== "oui" ? "le temps consacré reste partiel." : ""}`.replace(
          /, $/,
          ".",
        ),
  market: (a, r) =>
    r >= 0.6
      ? "Marché bien compris : clients identifiés et premières preuves de paiement."
      : `Connaissance du marché à approfondir : clients ${a.customers === "valide" ? "validés" : a.customers === "hypothese" ? "encore hypothétiques" : "non identifiés"}, ${a.paying === "reguliers" ? "clients payants réguliers" : a.paying === "quelques" ? "quelques clients payants" : "aucun client payant"}, concurrence ${a.competition === "oui" ? "analysée" : "non analysée"}.`,
  business: (a, r) =>
    r >= 0.67
      ? "Modèle économique testé et structure formalisée."
      : `Modèle économique ${a.revenueModel === "teste" ? "testé" : a.revenueModel === "defini" ? "défini mais pas encore testé" : "pas encore défini"} ; structure ${a.formalized === "oui" ? "formalisée" : a.formalized === "en_cours" ? "en cours de formalisation" : "non formalisée"}.`,
};

export function buildFullReport(a: Answers): FullReport {
  const m = maturity(a);
  const dims = m.dims.map((d) => ({
    key: d.key,
    label: d.label,
    points: d.points,
    max: d.max,
    analysis: (ANALYSIS[d.key]?.(a, d.points / d.max) ?? d.reason).trim(),
  }));
  const weaknesses = m.dims
    .filter((d) => d.points / d.max < 0.5)
    .map((d) => `${d.label} : ${d.points}/${d.max} — dimension à renforcer en priorité.`);

  const risks: string[] = [];
  if (a.teamSize === "solo" && a.fullTime !== "oui")
    risks.push("Dépendance à une seule personne à temps partiel : risque de lenteur ou d'arrêt.");
  if (a.paying === "aucun")
    risks.push("Aucun revenu client encore : le besoin réel et le prix restent à prouver.");
  if (a.competition !== "oui")
    risks.push("Concurrence non analysée : risque de mal positionner votre offre ou votre prix.");
  if (a.revenueModel === "aucun")
    risks.push("Modèle de revenus non défini : difficile d'estimer la rentabilité.");
  if (a.formalized !== "oui" && a.needs?.includes("financement"))
    risks.push(
      "Structure non formalisée : de nombreux financeurs demandent une entreprise immatriculée. À vérifier auprès de chaque organisme.",
    );
  if (!risks.length)
    risks.push(
      "Aucun risque majeur ne ressort de vos réponses ; vérifiez régulièrement trésorerie et conformité.",
    );

  const pr = priorityList(a);
  const picked = new Map<string, CourseLink>();
  const add = (c: { to: string; title: string }, why: string) => {
    if (!picked.has(c.to)) picked.set(c.to, { ...c, why });
  };
  if (a.stage === "idee" || a.stage === "prototype")
    add(C.idee, "Structurer votre idée en projet.");
  if (a.customers !== "valide" || a.competition !== "oui")
    add(C.marche, "Valider votre marché et votre positionnement.");
  if (a.revenueModel !== "teste") add(C.bp, "Chiffrer et tester votre modèle économique.");
  if (a.formalized !== "oui") add(C.formaliser, "Comprendre les démarches de formalisation.");
  if (a.needs?.includes("financement"))
    add(C.financement, "Préparer un dossier de financement solide.");
  if (a.paying !== "reguliers" || a.needs?.includes("commercialisation"))
    add(C.ventes, "Obtenir et fidéliser des clients payants.");
  if (a.needs?.includes("commercialisation"))
    add(C.marketing, "Gagner en visibilité sans budget publicitaire.");
  if (a.teamSkills !== "oui" || a.teamSize === "solo")
    add(C.equipe, "Compléter et organiser votre équipe.");
  if (a.stage === "lancement" || a.stage === "croissance")
    add(C.gestion, "Piloter l'activité au quotidien.");
  if (a.stage === "croissance") add(C.croissance, "Préparer le passage à l'échelle.");

  const recommendations = [
    ...pr.map((p) => p),
    ...(a.needs?.includes("reseau")
      ? ["Rejoindre des événements et structures d'accompagnement de votre région."]
      : []),
    "Mettre à jour ce diagnostic après chaque étape importante pour suivre vos progrès.",
  ];

  const roadmap: FullReport["roadmap"] = [
    { horizon: "30 jours", actions: pr.slice(0, 2) },
    { horizon: "60 jours", actions: pr.slice(2, 4) },
    {
      horizon: "90 jours",
      actions: [...pr.slice(4), "Refaire le diagnostic et comparer votre niveau."],
    },
  ];
  if (!roadmap[0]!.actions.length)
    roadmap[0]!.actions.push("Fixer des objectifs de croissance mesurables pour le trimestre.");
  if (!roadmap[1]!.actions.length)
    roadmap[1]!.actions.push("Rechercher des partenaires ou de nouveaux marchés adaptés.");

  return {
    dimensions: dims,
    strengths: strengthsOf(a),
    weaknesses,
    risks,
    priorities: pr,
    recommendations,
    courses: [...picked.values()].slice(0, 5),
    roadmap,
  };
}

type Diag = { answers: unknown; status: string } | null;

/**
 * Decides what the caller may see. The full report is built only when a confirmed
 * server-side entitlement exists; otherwise the response carries no paid content at all.
 */
export async function assembleReportResponse(input: {
  diag: Diag;
  parse: (v: unknown) => Answers | null;
  hasAccess: () => Promise<boolean>;
  loadMatches: (a: Answers) => Promise<{
    opportunities: { id: string; title: string; reasons: string[] }[];
    organizations: { id: string; slug: string; name: string; reasons: string[] }[];
  }>;
}) {
  const answers = input.diag ? input.parse(input.diag.answers) : null;
  if (!input.diag || input.diag.status !== "completed" || !answers)
    return { state: "incomplete" as const };
  const { buildPreview } = await import("./diagnostic-report");
  const preview = buildPreview(answers);
  if (!(await input.hasAccess())) return { state: "preview" as const, preview, full: null };
  const matches = await input.loadMatches(answers);
  return {
    state: "full" as const,
    preview,
    full: { ...buildFullReport(answers), ...matches },
  };
}
