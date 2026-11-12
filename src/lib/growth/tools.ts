import { proposalSchema } from "./schema";
import type { z } from "zod";

export const manualTemplates = [
  "Publication",
  "Série hebdomadaire",
  "FAQ",
  "Réponse communautaire",
  "Partenariat",
] as const;
export type ManualTemplate = (typeof manualTemplates)[number];
export function registrationLink(origin: string, channel: string, campaign: string) {
  const url = new URL("/auth", origin);
  url.searchParams.set("utm_source", channel.toLowerCase());
  url.searchParams.set("utm_medium", "organic_social");
  url.searchParams.set(
    "utm_campaign",
    campaign
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 80) || "teranga-startup",
  );
  return url.toString();
}
export function manualDraft(input: z.infer<typeof proposalSchema>, template: ManualTemplate) {
  const bodies: Record<ManualTemplate, string> = {
    Publication:
      "Votre projet mérite les bonnes connexions. TERANGA STARTUP réunit information, formation et orientation pour les entrepreneurs au Sénégal.\nÀ compléter : une difficulté concrète de votre public et une ressource interne vérifiée.\nBrief visuel : projet réel avec consentement, ou composition de marque sans témoignage inventé.",
    "Série hebdomadaire":
      "Lundi — Informer : question fréquente et information vérifiée.\nMercredi — Former : ressource Academy existante et action pratique.\nVendredi — Orienter : question pour identifier un besoin, sans promesse de financement.\nDimanche — Connecter : bilan des demandes qualifiées et préparation de la semaine suivante.\nPour chaque contenu : message, format, visuel autorisé, CTA, date, responsable et validation ALL. Ces jours sont un planning de préparation, pas des envois programmés.",
    FAQ: "Question : Que puis-je trouver sur TERANGA STARTUP ?\nRéponse : des informations, des formations et des outils d’orientation pour préparer votre projet. Vérifiez les sources et conditions de chaque ressource. Aucun financement ni accompagnement individuel n’est garanti.\nÀ compléter : question réelle anonymisée et lien interne vérifié.",
    "Réponse communautaire":
      "Bonjour, merci pour votre question. Quel est votre besoin prioritaire : clarifier votre idée, vous former ou préparer vos prochaines étapes ? Nous pouvons vous orienter vers une ressource existante de TERANGA STARTUP.\nÀ compléter : ressource vérifiée pertinente. Ne demandez pas de document privé dans un commentaire public. Réponse à copier manuellement après validation, jamais envoyée ici.",
    Partenariat:
      "Destinataire : à identifier et vérifier.\nPrise de contact : présenter TERANGA STARTUP, le public concerné et une idée de coopération précise.\nÀ compléter : bénéfice mutuel, périmètre, interlocuteur autorisé et prochaine étape. Aucun partenariat existant affirmé. Message à copier après validation, pas d’envoi automatique.",
  };
  return `BROUILLON MANUEL — À personnaliser et valider\nObjectif : ${input.objective}\nPublic : ${input.audience}\nCanal : ${input.channel}\nTon : ${input.tone}\n\n${bodies[template]}\n\nCTA : Découvrez TERANGA STARTUP et créez votre compte via le lien d’inscription vérifié.\nHashtags proposés : #Entrepreneuriat #Senegal #TerangaStartup\nContrôle : sources, droits visuels, consentement, transparence, lien et approbation humaine. Budget publicitaire : 0 FCFA.`;
}
