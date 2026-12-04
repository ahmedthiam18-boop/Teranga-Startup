import { maturity, priorities, type Answers } from "./diagnostic";

/** Free preview: level, indicative index, short synthesis, two strengths and two priorities. */
export type DiagnosticPreview = {
  level: string;
  levelText: string;
  total: number;
  max: number;
  strengths: string[];
  priorities: string[];
  hiddenSections: string[];
};

const STRENGTH_TEXT: Record<string, string> = {
  stage: "Votre projet a déjà avancé au-delà de l'idée.",
  team: "Votre équipe apporte des bases solides (taille, compétences, disponibilité).",
  market: "Vous avez une bonne connaissance de vos clients et de votre marché.",
  business: "Votre modèle économique et votre structure sont déjà posés.",
};

export function strengthsOf(a: Answers) {
  return maturity(a)
    .dims.filter((d) => d.points / d.max >= 0.5)
    .sort((x, y) => y.points / y.max - x.points / x.max)
    .map((d) => STRENGTH_TEXT[d.key] ?? d.label);
}

export function buildPreview(a: Answers): DiagnosticPreview {
  const m = maturity(a);
  return {
    level: m.level.label,
    levelText: m.level.text,
    total: m.total,
    max: m.max,
    strengths: strengthsOf(a).slice(0, 2),
    priorities: priorities(a).slice(0, 2),
    hiddenSections: [
      "Analyse détaillée de vos quatre dimensions",
      "Forces et points faibles complets",
      "Risques et points à vérifier",
      "Toutes vos priorités, dans l'ordre",
      "Formations TERANGA ACADÉMIE recommandées",
      "Opportunités et structures correspondant à vos critères",
      "Feuille de route 30 / 60 / 90 jours",
    ],
  };
}
