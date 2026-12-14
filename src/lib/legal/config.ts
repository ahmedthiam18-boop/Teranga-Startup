/**
 * ZONE DE CONFIGURATION JURIDIQUE (administrateur).
 * Chaque valeur laissée à `null` s'affiche « À compléter » sur les pages légales : ne jamais
 * y mettre une information non confirmée. Changer un texte juridique impose de changer sa version.
 */
export const LEGAL_DOCS = {
  cgu: {
    path: "/cgu",
    title: "Conditions générales d’utilisation",
    short: "CGU",
    version: "2026-12-14",
    updatedLabel: "14 décembre 2026",
  },
  privacy: {
    path: "/confidentialite",
    title: "Politique de confidentialité",
    short: "Confidentialité",
    version: "2026-12-14",
    updatedLabel: "14 décembre 2026",
  },
  cgv: {
    path: "/cgv",
    title: "Conditions générales de vente",
    short: "CGV",
    version: "2026-12-14",
    updatedLabel: "14 décembre 2026",
  },
} as const;

export type LegalDocKey = keyof typeof LEGAL_DOCS;

/** Informations que seul le propriétaire peut confirmer. `null` = non établi, affiché « À compléter ». */
export const LEGAL_SETTINGS: {
  contactEmail: string | null;
  paymentMethods: string | null;
  billingTerms: string | null;
  refundPolicy: string | null;
  cancellationTerms: string | null;
  retentionPeriods: string | null;
  hostingAndProcessors: string | null;
} = {
  contactEmail: null,
  paymentMethods: null,
  billingTerms: null,
  refundPolicy: null,
  cancellationTerms: null,
  retentionPeriods: null,
  hostingAndProcessors: null,
};

/** Metadata recorded with the account when the CGU box is ticked at sign-up. */
export function cguAcceptance(now: Date = new Date()) {
  return { cgu_version: LEGAL_DOCS.cgu.version, cgu_accepted_at: now.toISOString() };
}
