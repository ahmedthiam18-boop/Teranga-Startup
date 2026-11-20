import { z } from "zod";

export const STAGES = [
  { value: "idee", label: "Idée" },
  { value: "prototype", label: "Prototype" },
  { value: "lancement", label: "Lancement" },
  { value: "croissance", label: "Croissance" },
] as const;
export type Stage = (typeof STAGES)[number]["value"];

/** Champs visibles publiquement si is_public = true. Jamais email, téléphone ni identifiant. */
export const PUBLIC_ENTREPRENEUR_FIELDS = [
  "sector",
  "stage",
  "region",
  "description",
  "website",
] as const;

export const entrepreneurProfileSchema = z.object({
  sector: z.string().trim().min(2, "Indiquez votre secteur").max(80, "80 caractères maximum"),
  stage: z.enum(["idee", "prototype", "lancement", "croissance"], {
    errorMap: () => ({ message: "Choisissez un stade" }),
  }),
  region: z.string().trim().min(2, "Indiquez votre région").max(80, "80 caractères maximum"),
  department: z.string().trim().max(80).optional(),
  commune: z.string().trim().max(80).optional(),
  description: z.string().trim().max(1000, "1000 caractères maximum"),
  website: z
    .string()
    .trim()
    .max(255, "255 caractères maximum")
    .refine(
      (v) => v === "" || /^https?:\/\/[^\s]+\.[^\s]+$/i.test(v),
      "Adresse invalide (ex. https://monprojet.sn)",
    ),
  isPublic: z.boolean(),
});
export type EntrepreneurProfileInput = z.infer<typeof entrepreneurProfileSchema>;

/** Ligne écrite en base : user_id vient toujours de la session, jamais du formulaire. */
export function entrepreneurRow(userId: string, d: EntrepreneurProfileInput) {
  return {
    user_id: userId,
    sector: d.sector.trim(),
    stage: d.stage,
    region: d.region.trim(),
    // Omitted fields in older forms must not erase existing geography on upsert.
    ...(d.department !== undefined ? { department: d.department.trim() } : {}),
    ...(d.commune !== undefined ? { commune: d.commune.trim() } : {}),
    description: d.description.trim(),
    website: d.website.trim() === "" ? null : d.website.trim(),
    is_public: d.isPublic,
  };
}

/** Projection publique : ne garde que les champs prévus, et rien si le profil est privé. */
export function publicEntrepreneurView<T extends Record<string, unknown> & { is_public: boolean }>(
  row: T,
) {
  if (!row.is_public) return null;
  return Object.fromEntries(PUBLIC_ENTREPRENEUR_FIELDS.map((k) => [k, row[k] ?? null]));
}
