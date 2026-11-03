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
export const ORG_STATUSES = [
  "draft",
  "pending_review",
  "verified",
  "published",
  "archived",
] as const;
export type OrgStatus = (typeof ORG_STATUSES)[number];
export const ORG_STATUS_LABEL: Record<OrgStatus, string> = {
  draft: "Brouillon",
  pending_review: "À vérifier",
  verified: "Vérifiée",
  published: "Publiée",
  archived: "Archivée",
};

/** Columns readable by visitors. Never add private contact fields here. */
export const PUBLIC_ORG_COLUMNS =
  "id,slug,name,category,description,region,city,website,logo_url,source_url,verification_source,verified_at,status,updated_at";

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
  source_url: string | null;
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
  source_url: optionalUrl(false),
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
  source_url: "",
  verification_source: "",
  verified_at: "",
};

export function orgRow(f: OrgForm) {
  return {
    ...f,
    website: f.website || null,
    logo_url: f.logo_url || null,
    source_url: f.source_url || null,
    verified_at: f.verified_at || null,
  };
}

/** Mirrors public.ecosystem_transition; the database remains the authority. */
export const ORG_TRANSITIONS: Record<OrgStatus, OrgStatus[]> = {
  draft: ["pending_review", "archived"],
  pending_review: ["verified", "draft"],
  verified: ["published", "draft"],
  published: ["archived", "draft"],
  archived: ["draft"],
};
export function canChangeOrgStatus(from: OrgStatus, to: OrgStatus) {
  return ORG_TRANSITIONS[from].includes(to);
}
/** A return to draft from the review steps needs a correction reason. */
export const needsReason = (from: OrgStatus, to: OrgStatus) =>
  to === "draft" && (from === "pending_review" || from === "verified");

export type ControlInput = {
  name: string;
  description: string;
  region: string;
  city: string;
  source_url: string | null;
  verification_source: string;
  verified_at: string | null;
};
/** Structured control sheet: each item must pass before review, validation or publication. */
export function controlChecklist(o: ControlInput, today = new Date().toISOString().slice(0, 10)) {
  return [
    { key: "name", label: "Identité officielle (nom)", ok: o.name.trim().length >= 2 },
    { key: "description", label: "Description factuelle", ok: !!o.description.trim() },
    { key: "place", label: "Région ou ville", ok: !!(o.region.trim() || o.city.trim()) },
    {
      key: "source_url",
      label: "Source URL consultable",
      ok: !!o.source_url && safeOfficialUrl(o.source_url) !== null,
    },
    { key: "source", label: "Source probante décrite", ok: !!o.verification_source.trim() },
    {
      key: "date",
      label: "Date de vérification (non future)",
      ok: !!o.verified_at && o.verified_at <= today,
    },
  ];
}
export function orgPublishBlockers(o: ControlInput) {
  return controlChecklist(o)
    .filter((c) => !c.ok)
    .map((c) => c.label);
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
