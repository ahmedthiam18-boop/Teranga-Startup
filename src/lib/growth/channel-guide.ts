/** Editorial rules per channel and format: pure data shared by the AI prompt, the previews and the tests. */

export const MAX_SLIDES = 10;

const channelRules: Record<string, string> = {
  LinkedIn:
    "LinkedIn : ton professionnel et posé. Accroche de deux lignes maximum, puis paragraphes courts aérés, une idée par paragraphe, une question finale qui invite au commentaire. 900 à 1300 caractères. 3 à 5 hashtags.",
  Facebook:
    "Facebook : ton communautaire et chaleureux, tutoiement évité. Message direct de 400 à 700 caractères, une question simple à la communauté, CTA en dernière ligne. 2 à 3 hashtags.",
  Instagram:
    "Instagram : légende visuelle et courte. Première ligne forte (visible avant « plus »), 300 à 600 caractères, phrases brèves, CTA « lien en bio » uniquement si un lien vérifié est fourni. 8 à 12 hashtags regroupés à la fin.",
  TikTok:
    "TikTok : vidéo courte verticale uniquement. Ton direct et oral, phrases de moins de 12 mots, accroche dans les 2 premières secondes. Description de 150 caractères maximum. 4 à 6 hashtags.",
};

const formatRules: Record<string, string> = {
  Post: "Format Post : un seul texte prêt à relire, sans découpage.",
  Carrousel: `Format Carrousel : 5 à 8 slides (jamais plus de ${MAX_SLIDES}), une ligne par slide écrite exactement « Slide N : titre — texte », 25 mots maximum par slide ; la première slide est l'accroche, la dernière le CTA. Ajoute ensuite la légende d'accompagnement adaptée au canal.`,
  Reel: "Format vidéo courte (20 à 35 secondes, 9:16) : 4 à 7 scènes, un paragraphe par scène écrit exactement « Scène N : texte à l'écran | voix off | sous-titre », durée indicative de chaque scène, puis la description de publication.",
  Story:
    "Format Story : 3 à 5 panneaux verticaux, une ligne par panneau écrite exactement « Panneau N : texte », 15 mots maximum par panneau, dernier panneau = CTA.",
};

export function channelGuide(channel: string, format: string) {
  return [channelRules[channel], formatRules[format]].filter(Boolean).join("\n");
}

export const OUTPUT_BLOCKS = [
  "ACCROCHE",
  "TEXTE",
  "HASHTAGS",
  "BRIEF VISUEL",
  "A VALIDER",
] as const;
export const outputFormat = `Réponds uniquement avec ces cinq blocs, dans cet ordre, chacun précédé de son marqueur sur une ligne seule :
===ACCROCHE===
(une phrase d'accroche, 140 caractères maximum)
===TEXTE===
(le contenu prêt à relire, structuré selon le canal et le format demandés ; il se termine par l'appel à l'action)
===HASHTAGS===
(hashtags contextuels sur une seule ligne, séparés par des espaces)
===BRIEF VISUEL===
(description du visuel ou de la couverture : sujet, cadrage, ambiance ; jamais de texte à incruster ni de personne réelle identifiable)
===A VALIDER===
(points que l'administrateur doit vérifier avant validation)`;

export type ParsedGeneration = {
  hook: string;
  body: string;
  hashtags: string;
  visual_brief: string;
};

/** Splits a generated answer into draft fields. Without markers, the whole text stays in the body. */
export function parseGenerated(text: string): ParsedGeneration {
  const parts = text.split(/^\s*===\s*([A-ZÀ ]+?)\s*===\s*$/m);
  const blocks: Record<string, string> = {};
  for (let i = 1; i < parts.length; i += 2) {
    const key = (parts[i] ?? "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim();
    blocks[key] = (parts[i + 1] ?? "").trim();
  }
  const main = blocks["TEXTE"];
  if (!main) return { hook: "", body: text.trim(), hashtags: "", visual_brief: "" };
  const review = blocks["A VALIDER"];
  return {
    hook: (blocks["ACCROCHE"] ?? "").replace(/\s+/g, " ").slice(0, 500),
    body: review ? `${main}\n\n— Points à valider (ne pas publier) —\n${review}` : main,
    hashtags: (blocks["HASHTAGS"] ?? "").replace(/\s+/g, " ").slice(0, 1000),
    visual_brief: (blocks["BRIEF VISUEL"] ?? "").slice(0, 4000),
  };
}

/** Text meant for the audience: drops the internal review notes. */
export function publicText(body: string) {
  return (body.split(/\n+— Points à valider/)[0] ?? "").trim();
}

export type Slide = { title: string; text: string };
/** Reads « Slide N : titre — texte » or « Panneau N : texte » lines; capped at ten. */
export function slidesFromBody(body: string): Slide[] {
  const slides: Slide[] = [];
  for (const line of publicText(body).split("\n")) {
    const match = line.match(/^\s*(?:slide|panneau|page)\s*\d+\s*[:.\-–—]\s*(.+)$/i);
    if (!match?.[1]) continue;
    const [title, ...rest] = match[1].split(/\s+[—–-]\s+/);
    slides.push({
      title: (title ?? "").trim().slice(0, 90),
      text: rest.join(" — ").trim().slice(0, 220),
    });
    if (slides.length === MAX_SLIDES) break;
  }
  return slides;
}

export type PreviewSpec = { ratio: string; truncate: number; more: string; surface: string };
/** How each network shows a publication before « voir plus »; ratios follow the export formats. */
export function previewSpec(channel: string, format: string): PreviewSpec {
  const vertical = channel === "TikTok" || format === "Reel" || format === "Story";
  const ratio = vertical
    ? "9 / 16"
    : channel === "Instagram" && format === "Carrousel"
      ? "4 / 5"
      : "1 / 1";
  const table: Record<string, Omit<PreviewSpec, "ratio">> = {
    LinkedIn: { truncate: 210, more: "… voir plus", surface: "Fil LinkedIn" },
    Facebook: { truncate: 480, more: "… Voir plus", surface: "Fil Facebook" },
    Instagram: {
      truncate: 125,
      more: "… plus",
      surface: vertical ? "Reel / Story Instagram" : "Fil Instagram",
    },
    TikTok: { truncate: 100, more: "… plus", surface: "Vidéo TikTok" },
  };
  return { ratio, ...(table[channel] ?? { truncate: 300, more: "…", surface: channel }) };
}

export function truncateFor(text: string, spec: PreviewSpec) {
  const clean = text.trim();
  return clean.length <= spec.truncate
    ? { shown: clean, cut: false }
    : { shown: clean.slice(0, spec.truncate).trimEnd(), cut: true };
}
