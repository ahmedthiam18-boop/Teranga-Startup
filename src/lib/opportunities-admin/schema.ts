import { z } from "zod";

export const OPPORTUNITY_TYPES = [
  "Financement",
  "Appel à projets",
  "Formation",
  "Concours",
  "Incubation",
  "Accompagnement",
] as const;
export const OPPORTUNITY_STATUS_LABEL = {
  draft: "Brouillon",
  published: "Publiée",
  archived: "Archivée",
} as const;
export type OpportunityStatus = keyof typeof OPPORTUNITY_STATUS_LABEL;

const optionalText = (max: number) => z.string().trim().max(max, `${max} caractères maximum`);
const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Date invalide")
  .refine((d) => {
    const parsed = new Date(d);
    return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === d;
  }, "Date invalide");

export const opportunityFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Titre : 3 caractères minimum")
    .max(200, "Titre : 200 caractères maximum"),
  organization: z
    .string()
    .trim()
    .min(2, "Organisme requis")
    .max(200, "Organisme : 200 caractères maximum"),
  type: z.enum(OPPORTUNITY_TYPES, { message: "Type requis" }),
  sector: optionalText(100),
  region: z.string().trim().min(2, "Région / pays requis").max(100, "100 caractères maximum"),
  summary: z
    .string()
    .trim()
    .min(20, "Résumé : 20 caractères minimum")
    .max(5000, "Résumé : 5000 caractères maximum"),
  amount_text: optionalText(200),
  deadline: z.union([z.literal(""), isoDate]),
  official_url: z.union([
    z.literal(""),
    z
      .string()
      .trim()
      .max(500)
      .url("Lien officiel invalide")
      .refine((u) => /^https?:\/\//i.test(u), "Le lien doit commencer par http:// ou https://"),
  ]),
  source: z
    .string()
    .trim()
    .min(2, "Source requise (d'où vient l'information)")
    .max(500, "Source : 500 caractères maximum"),
  verified_at: z
    .union([z.literal(""), isoDate])
    .refine(
      (d) => !d || d <= new Date().toISOString().slice(0, 10),
      "La date de vérification ne peut pas être dans le futur",
    ),
  criteria: z
    .array(
      z.string().trim().min(2, "Critère trop court").max(500, "Critère : 500 caractères maximum"),
    )
    .max(30, "30 critères maximum"),
});
export type OpportunityForm = z.infer<typeof opportunityFormSchema>;

export const emptyOpportunityForm: OpportunityForm = {
  title: "",
  organization: "",
  type: "Financement",
  sector: "",
  region: "Sénégal",
  summary: "",
  amount_text: "",
  deadline: "",
  official_url: "",
  source: "",
  verified_at: "",
  criteria: [],
};

/** Publishing requires verified, sourced information: never publish unverified data. */
export function publishBlockers(o: {
  source: string;
  verified_at: string | null;
  summary: string;
}) {
  const issues: string[] = [];
  if (!o.source.trim()) issues.push("Source manquante");
  if (!o.verified_at) issues.push("Date de vérification manquante");
  if (o.summary.trim().length < 20) issues.push("Résumé trop court");
  return issues;
}

/** Explicit status actions allowed from the admin list. */
export function canChangeStatus(from: OpportunityStatus, to: OpportunityStatus) {
  if (from === to) return false;
  // Mirrors public.set_opportunity_status; the database remains the authority.
  if (to === "published") return from === "draft" || from === "archived";
  if (to === "archived") return from === "published" || from === "draft";
  return from === "archived" || from === "published";
}
