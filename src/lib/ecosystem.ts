import { z } from "zod";
import { safeOfficialUrl } from "./public-opportunities";

export const ORG_CATEGORIES = [
  "incubateur",
  "accelerateur",
  "accompagnement",
  "investisseur",
  "financeur",
  "partenaire",
  "startup",
] as const;
export type OrgCategory = (typeof ORG_CATEGORIES)[number];
export const ORG_CATEGORY_LABEL: Record<OrgCategory, string> = {
  incubateur: "Incubateur",
  accelerateur: "Accélérateur",
  accompagnement: "Structure d'accompagnement",
  investisseur: "Investisseur",
  financeur: "Bailleur / financeur",
  partenaire: "Partenaire",
  startup: "Startup",
};
export type OrgStatus = "draft" | "published" | "archived";
export const ORG_STATUS_LABEL: Record<OrgStatus, string> = {
  draft: "Brouillon",
  published: "Publiée",
  archived: "Archivée",
};

/** Columns readable by visitors. Never add private contact fields here. */
export const PUBLIC_ORG_COLUMNS =
  "id,slug,name,category,description,region,city,website,logo_url,verification_source,verified_at,status,updated_at";

export type PublicOrg = {
  id: string;
  slug: string;
  name: string;
  category: string;
  description: string;
  region: string;
  city: string;
  website: string | null;
  logo_url: string | null;
  verification_source: string;
  verified_at: string | null;
  status: string;
  updated_at: string;
};

export function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");
}

const optionalUrl = (https: boolean) =>
  z
    .string()
    .trim()
    .max(300)
    .refine((v) => !v || (safeOfficialUrl(v) !== null && (!https || v.startsWith("https://"))), {
      message: https ? "Adresse https:// valide requise." : "Adresse web http(s) valide requise.",
    });

export const orgFormSchema = z.object({
  name: z.string().trim().min(2, "Nom requis (2 caractères min.).").max(120),
  slug: z
    .string()
    .trim()
    .max(80)
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Identifiant : minuscules, chiffres et tirets."),
  category: z.enum(ORG_CATEGORIES),
  description: z.string().trim().max(2000),
  region: z.string().trim().max(80),
  city: z.string().trim().max(80),
  website: optionalUrl(false),
  logo_url: optionalUrl(true),
  verification_source: z.string().trim().max(300),
  verified_at: z
    .string()
    .trim()
    .refine((v) => !v || /^\d{4}-\d{2}-\d{2}$/.test(v), "Date invalide."),
});
export type OrgForm = z.infer<typeof orgFormSchema>;
export const emptyOrgForm: OrgForm = {
  name: "",
  slug: "",
  category: "incubateur",
  description: "",
  region: "",
  city: "",
  website: "",
  logo_url: "",
  verification_source: "",
  verified_at: "",
};

export function orgRow(f: OrgForm) {
  return {
    ...f,
    website: f.website || null,
    logo_url: f.logo_url || null,
    verified_at: f.verified_at || null,
  };
}

export function canChangeOrgStatus(from: OrgStatus, to: OrgStatus) {
  if (from === to) return false;
  if (from === "draft") return to === "published" || to === "archived";
  if (from === "published") return to === "draft" || to === "archived";
  return to === "draft";
}

export function orgPublishBlockers(o: {
  description: string;
  verification_source: string;
  verified_at: string | null;
}) {
  const issues: string[] = [];
  if (!o.description.trim()) issues.push("description manquante");
  if (!o.verification_source.trim()) issues.push("source de vérification manquante");
  if (!o.verified_at) issues.push("date de vérification manquante");
  return issues;
}

/** Defense in depth: keep only published, verified rows even if a query is misconfigured. */
export function publicOrgsOnly<
  T extends Pick<PublicOrg, "status" | "verified_at" | "verification_source">,
>(rows: T[]) {
  return rows.filter((r) => r.status === "published" && !!r.verified_at && !!r.verification_source);
}

export const DIRECTORY_PAGE_SIZE = 12;
export type DirectorySearch = {
  q?: string;
  category?: OrgCategory;
  region?: string;
  page?: number | undefined;
};
export function parseDirectorySearch(input: Record<string, unknown>): DirectorySearch {
  const q = typeof input["q"] === "string" ? input["q"].trim().slice(0, 100) : "";
  const region = typeof input["region"] === "string" ? input["region"].trim().slice(0, 80) : "";
  const category = ORG_CATEGORIES.find((c) => c === input["category"]);
  const n = Number(input["page"]);
  const page = Number.isFinite(n) ? Math.min(1000, Math.max(1, Math.floor(n))) : 1;
  return {
    ...(q ? { q } : {}),
    ...(category ? { category } : {}),
    ...(region ? { region } : {}),
    ...(page > 1 ? { page } : {}),
  };
}
