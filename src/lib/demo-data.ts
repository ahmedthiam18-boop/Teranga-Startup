// DONNÉES DE DÉMONSTRATION — fictives, à remplacer par la base de données.
// Ne jamais présenter ces éléments comme de vraies opportunités.

export type OpportunityType = "Financement" | "Appel à projets" | "Formation" | "Concours" | "Incubation";

export interface Opportunity {
  id: string;
  title: string;
  organization: string;
  type: OpportunityType;
  sector: string;
  region: string;
  deadline: string;
  amount?: string;
  matchScore: number;
  summary: string;
  eligibility: string[];
  isDemo: true;
}

export interface Startup {
  id: string;
  name: string;
  tagline: string;
  sector: string;
  stage: "Idée" | "Prototype" | "Lancement" | "Croissance";
  city: string;
  founded: number;
  team: number;
  description: string;
  isDemo: true;
}

export const opportunities: Opportunity[] = [
  {
    id: "demo-fonds-agritech",
    title: "Fonds d'amorçage AgriTech (exemple)",
    organization: "Organisme fictif — Démo",
    type: "Financement",
    sector: "Agriculture",
    region: "Toutes régions",
    deadline: "2026-12-15",
    amount: "jusqu'à 10 M FCFA",
    matchScore: 87,
    summary: "Exemple de subvention d'amorçage destinée aux jeunes entreprises de transformation agricole.",
    eligibility: ["Entreprise immatriculée au Sénégal", "Moins de 3 ans d'existence", "Prototype fonctionnel"],
    isDemo: true,
  },
  {
    id: "demo-appel-femmes-tech",
    title: "Appel à projets Femmes & Tech (exemple)",
    organization: "Partenaire fictif — Démo",
    type: "Appel à projets",
    sector: "Numérique",
    region: "Dakar, Thiès",
    deadline: "2026-11-30",
    matchScore: 74,
    summary: "Exemple d'appel à projets pour des startups numériques fondées ou co-fondées par des femmes.",
    eligibility: ["Fondatrice ou co-fondatrice", "Solution numérique", "Équipe de 2 personnes minimum"],
    isDemo: true,
  },
  {
    id: "demo-incubation-saint-louis",
    title: "Programme d'incubation 6 mois (exemple)",
    organization: "Incubateur fictif — Démo",
    type: "Incubation",
    sector: "Multisectoriel",
    region: "Saint-Louis",
    deadline: "2027-01-20",
    matchScore: 68,
    summary: "Exemple d'accompagnement : mentorat, espace de travail et accès à un réseau d'experts.",
    eligibility: ["Projet au stade idée ou prototype", "Disponibilité à temps plein"],
    isDemo: true,
  },
  {
    id: "demo-concours-impact",
    title: "Concours Impact Social (exemple)",
    organization: "Fondation fictive — Démo",
    type: "Concours",
    sector: "Économie sociale",
    region: "Toutes régions",
    deadline: "2026-12-05",
    amount: "Prix de 5 M FCFA",
    matchScore: 59,
    summary: "Exemple de concours récompensant des projets à fort impact communautaire.",
    eligibility: ["Impact social mesurable", "Porteur de 18 à 35 ans"],
    isDemo: true,
  },
];

export const startups: Startup[] = [
  { id: "demo-sunu-recolte", name: "SunuRécolte", tagline: "Traçabilité des récoltes par mobile", sector: "AgriTech", stage: "Prototype", city: "Kaolack", founded: 2025, team: 4, description: "Startup fictive de démonstration : application de suivi des récoltes pour coopératives.", isDemo: true },
  { id: "demo-jappo-pay", name: "Jappo Pay", tagline: "Paiements groupés pour tontines", sector: "FinTech", stage: "Lancement", city: "Dakar", founded: 2024, team: 7, description: "Startup fictive de démonstration : digitalisation des tontines et épargne collective.", isDemo: true },
  { id: "demo-xam-xam", name: "Xam Xam Lab", tagline: "Cours en wolof sur mobile", sector: "EdTech", stage: "Croissance", city: "Thiès", founded: 2023, team: 12, description: "Startup fictive de démonstration : micro-formations audio en langues nationales.", isDemo: true },
  { id: "demo-wer-sante", name: "Wér Santé", tagline: "Téléconsultation de proximité", sector: "HealthTech", stage: "Idée", city: "Ziguinchor", founded: 2026, team: 3, description: "Startup fictive de démonstration : mise en relation patients et centres de santé.", isDemo: true },
];

export const courses = [
  { id: "c1", title: "Construire son business model", level: "Débutant", duration: "2 h", modules: 6 },
  { id: "c2", title: "Préparer une levée de fonds", level: "Intermédiaire", duration: "3 h 30", modules: 8 },
  { id: "c3", title: "Formaliser son entreprise au Sénégal", level: "Débutant", duration: "1 h 45", modules: 5 },
];

export const resources = [
  { id: "r1", title: "Modèle de pitch deck", kind: "Modèle" },
  { id: "r2", title: "Checklist de création d'entreprise", kind: "Guide" },
  { id: "r3", title: "Prévisionnel financier simplifié", kind: "Tableur" },
  { id: "r4", title: "Glossaire de l'investissement", kind: "Guide" },
];

export const actors = [
  { id: "a1", name: "Incubateurs", count: "—", icon: "Sprout" },
  { id: "a2", name: "Investisseurs", count: "—", icon: "Landmark" },
  { id: "a3", name: "Structures publiques", count: "—", icon: "Building2" },
  { id: "a4", name: "Mentors & experts", count: "—", icon: "Users" },
] as const;

export const news = [
  { id: "n1", title: "Exemple d'article : bien préparer son dossier de candidature", date: "2026-10-20" },
  { id: "n2", title: "Exemple d'article : comprendre le capital-risque en Afrique de l'Ouest", date: "2026-10-12" },
];

export function getOpportunity(id: string) {
  return opportunities.find((o) => o.id === id);
}
export function getStartup(id: string) {
  return startups.find((s) => s.id === id);
}
