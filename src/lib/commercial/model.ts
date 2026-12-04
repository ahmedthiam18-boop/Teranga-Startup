import { z } from "zod";
export const DISCLAIMER = "Tarifs de lancement indicatifs, soumis à devis/confirmation";
export const audiences = ["Structures", "Investisseurs", "Institutions", "Visibilité"] as const;
export const offerSchema = z.object({
  key: z.string().regex(/^[a-z0-9-]{3,80}$/),
  name: z.string().trim().min(2).max(160),
  audience: z.enum(audiences),
  price: z.number().int().min(0).max(2147483647).nullable(),
  period: z.string().trim().min(1).max(80),
  quote_only: z.boolean(),
  description: z.string().max(2000),
  features: z.array(z.string().trim().min(1).max(300)).max(30),
  cta: z.enum(["devis", "demonstration"]),
  active: z.boolean(),
  position: z.number().int().min(0).max(10000),
});
export type Offer = z.infer<typeof offerSchema>;
const make = (
  key: string,
  name: string,
  audience: Offer["audience"],
  price: number | null,
  features: string[],
  position: number,
  period = "mois",
  quote_only = false,
): Offer => ({
  key,
  name,
  audience,
  price,
  features,
  position,
  period,
  quote_only,
  description: "Prestations proposées, périmètre et disponibilité à confirmer avant engagement.",
  cta: audience === "Structures" || audience === "Investisseurs" ? "demonstration" : "devis",
  active: true,
});
const essential = [
  "Profil professionnel vérifié",
  "Présentation de la structure et des programmes",
  "Publication d’événements",
  "Tableau de bord simple",
];
const business = [
  ...essential,
  "Gestion des candidatures",
  "Suivi des entrepreneurs accompagnés",
  "Cohortes et programmes",
  "Statistiques et rapports",
  "Plusieurs collaborateurs",
];
export const launchOffers: Offer[] = [
  make("pro-essentiel", "TERANGA PRO — Essentiel", "Structures", 15000, essential, 0),
  make("pro-business", "TERANGA PRO — Business", "Structures", 35000, business, 1),
  make(
    "pro-reseau",
    "TERANGA PRO — Réseau",
    "Structures",
    75000,
    [
      ...business,
      "Multi-programmes",
      "Plusieurs équipes et administrateurs",
      "Rapports personnalisés",
      "Accompagnement prioritaire",
    ],
    2,
  ),
  make(
    "invest",
    "TERANGA INVEST",
    "Investisseurs",
    25000,
    ["Recherche et consultation des profils publics de startups"],
    3,
  ),
  make(
    "invest-pro",
    "TERANGA INVEST PRO",
    "Investisseurs",
    75000,
    ["Filtres avancés", "Cartographie sectorielle", "Outils de prospection"],
    4,
  ),
  make(
    "institution",
    "TERANGA INSTITUTION",
    "Institutions",
    150000,
    [
      "Gestion de programmes",
      "Candidatures",
      "Tableaux de bord personnalisés",
      "Devis et contrat requis",
    ],
    5,
    "mois",
    true,
  ),
  make(
    "visibilite-evenement",
    "Mise en avant événement",
    "Visibilité",
    25000,
    ["Mise en avant ponctuelle, contenu identifié comme sponsorisé"],
    6,
    "prestation",
  ),
  make(
    "visibilite-programme",
    "Campagne programme",
    "Visibilité",
    75000,
    ["Campagne ponctuelle, contenu identifié comme sponsorisé"],
    7,
    "prestation",
  ),
  make(
    "visibilite-complete",
    "Campagne complète",
    "Visibilité",
    150000,
    ["Périmètre convenu sur devis, contenu identifié comme sponsorisé"],
    8,
    "prestation",
  ),
  make(
    "partenariat-annuel",
    "Partenariat annuel",
    "Visibilité",
    null,
    ["Périmètre et conditions sur devis"],
    9,
    "an",
    true,
  ),
];
// Approved policy defaults, not subscriptions or proof of service availability.
export function mergeOffers(overrides: Offer[], publicOnly = true) {
  const merged = new Map(launchOffers.map((o) => [o.key, o]));
  overrides.forEach((o) => merged.set(o.key, o));
  return [...merged.values()]
    .filter((o) => !publicOnly || o.active)
    .sort((a, b) => a.position - b.position || a.key.localeCompare(b.key));
}
export type Audience = (typeof audiences)[number];
export type CommercialViewer =
  "anonymous" | "admin" | "entrepreneur" | "startup" | "investor" | "partner" | "institution";
/** Mirror of the database rule commercial_allowed_audiences (the database stays authoritative). */
export function allowedAudiences(viewer: CommercialViewer): Audience[] {
  if (viewer === "admin") return [...audiences];
  if (viewer === "partner") return ["Structures", "Visibilité"];
  if (viewer === "investor") return ["Investisseurs", "Visibilité"];
  if (viewer === "institution") return ["Institutions", "Visibilité"];
  return ["Visibilité"];
}
export function filterOffersForAudiences<T extends Pick<Offer, "audience">>(
  offers: T[],
  allowed: readonly string[],
): T[] {
  return offers.filter((o) => allowed.includes(o.audience));
}
export const requestSchema = z.object({
  offer_key: offerSchema.shape.key,
  kind: z.enum(["devis", "demonstration"]),
  organization: z.string().trim().min(2).max(200),
  contact_name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(254),
  message: z.string().max(2000),
  consent: z.literal(true),
  website: z.string().max(0),
});
const commercialDate = z.union([z.literal(""), z.string().date("Date invalide.")]);
export const subscriptionSchema = z
  .object({
    organization: z.string().trim().min(2).max(200),
    offer_key: offerSchema.shape.key,
    status: z.enum(["essai", "actif", "en_attente", "suspendu", "expire"]),
    start_date: commercialDate,
    end_date: commercialDate,
    notes: z.string().max(3000),
    confirm_activation: z.boolean(),
  })
  .superRefine((v, ctx) => {
    if (v.end_date && v.start_date && v.end_date < v.start_date)
      ctx.addIssue({ code: "custom", message: "La fin doit suivre le début." });
    if (
      v.status === "actif" &&
      (!v.confirm_activation || !v.start_date || v.notes.trim().length < 5)
    )
      ctx.addIssue({
        code: "custom",
        message: "Confirmez l’activation, la date de début et une note de validation.",
      });
  });
export const saveSchema = z.discriminatedUnion("entity", [
  z.object({ entity: z.literal("offer"), id: z.string().optional(), form: offerSchema }),
  z.object({
    entity: z.literal("request"),
    id: z.string().uuid(),
    form: z.object({
      status: z.enum(["nouvelle", "contactee", "en_cours", "cloturee"]),
      notes: z.string().max(3000),
    }),
  }),
  z.object({
    entity: z.literal("subscription"),
    id: z.string().uuid().optional(),
    form: subscriptionSchema,
  }),
]);
export function priceLabel(o: Offer) {
  return o.price === null
    ? "Sur devis"
    : `${o.quote_only ? "À partir de " : ""}${new Intl.NumberFormat("fr-FR").format(o.price)} FCFA / ${o.period}`;
}
// 30-day trial: only an explicit choice of an eligible paid offer; dates are set by the database.
export const TRIAL_DAYS = 30;
export const TRIAL_ALERT_DAYS = [7, 3, 1] as const;
export const TRIAL_ELIGIBLE_KEYS = [
  "pro-essentiel",
  "pro-business",
  "pro-reseau",
  "invest",
  "invest-pro",
] as const;
export const trialRequestSchema = z.object({
  offer_key: z.enum(TRIAL_ELIGIBLE_KEYS),
  consent: z.literal(true),
});
export const trialActionSchema = z.object({
  id: z.string().uuid(),
  action: z.enum(["activer", "convertir", "annuler"]),
  note: z.string().trim().min(5).max(3000),
  confirm: z.literal(true),
});
export function isTrialEligible(o: Pick<Offer, "key" | "active" | "price" | "quote_only">) {
  return (
    (TRIAL_ELIGIBLE_KEYS as readonly string[]).includes(o.key) &&
    o.active &&
    o.price !== null &&
    o.price > 0 &&
    !o.quote_only
  );
}
export function trialEnd(start: Date) {
  return new Date(start.getTime() + TRIAL_DAYS * 86_400_000);
}
export function trialDaysLeft(endsAt: string | Date, now = new Date()) {
  return Math.max(0, Math.ceil((new Date(endsAt).getTime() - now.getTime()) / 86_400_000));
}
export function dueTrialAlerts(endsAt: string | Date, now = new Date()) {
  const ms = new Date(endsAt).getTime() - now.getTime();
  return ms <= 0 ? [] : TRIAL_ALERT_DAYS.filter((d) => ms <= d * 86_400_000);
}
export const trialStatusLabel: Record<string, string> = {
  demande: "Demandé",
  actif: "Actif",
  expire: "Expiré",
  converti: "Converti",
  annule: "Annulé",
};
