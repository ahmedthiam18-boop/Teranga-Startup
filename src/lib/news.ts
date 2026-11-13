import { z } from "zod";

export const NEWS_CATEGORIES = [
  "Écosystème entrepreneurial",
  "Startups à la une",
  "Innovation et technologie",
  "Entrepreneuriat et business",
  "Événements",
  "Institutionnel",
] as const;

export const NEWS_STATUSES = ["draft", "review", "scheduled", "published", "archived"] as const;
export type NewsStatus = (typeof NEWS_STATUSES)[number];
export const NEWS_STATUS_LABEL: Record<NewsStatus, string> = {
  draft: "Brouillon",
  review: "En révision",
  scheduled: "Programmé",
  published: "Publié",
  archived: "Archivé",
};

export function safeHttpUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) && !url.username && !url.password
      ? url.href
      : null;
  } catch {
    return null;
  }
}

const safeUrlSchema = z
  .string()
  .trim()
  .max(2000, "L’URL est trop longue.")
  .refine((value) => safeHttpUrl(value) !== null, "Utilisez une URL http(s) sans identifiants.");

export const newsSourceSchema = z.object({
  label: z.string().trim().min(2, "Nommez la source.").max(200),
  url: safeUrlSchema,
});
export const newsSourcesSchema = z.array(newsSourceSchema).max(20, "20 sources maximum.");

export const newsArticleFormSchema = z
  .object({
    slug: z
      .string()
      .trim()
      .min(3)
      .max(180)
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug : minuscules, chiffres et tirets uniquement."),
    title: z.string().trim().min(3, "Le titre est trop court.").max(200),
    summary: z.string().trim().min(10, "Le résumé est trop court.").max(500),
    content: z.string().trim().min(10, "Le contenu est trop court.").max(50000),
    cover_image_url: z.union([z.literal(""), safeUrlSchema]),
    category: z.string().trim().min(2, "La catégorie est requise.").max(100),
    author_name: z.string().trim().min(2, "L’auteur ou l’organisation est requis.").max(160),
    sources: newsSourcesSchema,
    status: z.enum(NEWS_STATUSES),
    scheduled_for: z.string(),
  })
  .superRefine((form, ctx) => {
    if (form.status === "scheduled") {
      const time = new Date(form.scheduled_for).getTime();
      if (!Number.isFinite(time) || time <= Date.now()) {
        ctx.addIssue({
          code: "custom",
          path: ["scheduled_for"],
          message: "Choisissez une date future.",
        });
      }
    }
    if (form.status === "published" && form.sources.length === 0) {
      ctx.addIssue({
        code: "custom",
        path: ["sources"],
        message: "Ajoutez au moins une source avant publication.",
      });
    }
  });

export type NewsArticleForm = z.infer<typeof newsArticleFormSchema>;
export type NewsSource = z.infer<typeof newsSourceSchema>;
export const emptyNewsArticleForm: NewsArticleForm = {
  slug: "",
  title: "",
  summary: "",
  content: "",
  cover_image_url: "",
  category: NEWS_CATEGORIES[0],
  author_name: "",
  sources: [],
  status: "draft",
  scheduled_for: "",
};

export function slugifyNewsTitle(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 180)
    .replace(/-$/, "");
}

export const NEWS_PAGE_SIZE = 9;
export type NewsSearch = { q?: string; category?: string; page?: number | undefined };
export function parseNewsSearch(input: Record<string, unknown>): NewsSearch {
  const q = typeof input["q"] === "string" ? input["q"].trim().slice(0, 100) : "";
  const category =
    typeof input["category"] === "string" ? input["category"].trim().slice(0, 100) : "";
  const raw =
    typeof input["page"] === "string" || typeof input["page"] === "number"
      ? Number(input["page"])
      : 1;
  const page = Number.isFinite(raw) ? Math.min(1000, Math.max(1, Math.floor(raw))) : 1;
  return { ...(q ? { q } : {}), ...(category ? { category } : {}), ...(page > 1 ? { page } : {}) };
}

export type PublicNewsArticle = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  content: string;
  cover_image_url: string | null;
  category: string;
  author_name: string;
  sources: NewsSource[];
  status: string;
  published_at: string | null;
  updated_at: string;
};
export type PublicNewsListItem = Omit<PublicNewsArticle, "content">;

export function publicNewsOnly<
  T extends { status: string; cover_image_url: string | null; sources: unknown },
>(rows: T[]) {
  return rows
    .filter((row) => row.status === "published")
    .map((row) => ({
      ...row,
      cover_image_url: safeHttpUrl(row.cover_image_url),
      sources: newsSourcesSchema.catch([]).parse(row.sources),
    }));
}

export function newsDateLabel(value: string | null) {
  if (!value) return "Date non renseignée";
  return new Date(value).toLocaleDateString("fr-FR", {
    dateStyle: "long",
    timeZone: "Africa/Dakar",
  });
}
