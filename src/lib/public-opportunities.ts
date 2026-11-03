import { OPPORTUNITY_TYPES } from "@/lib/opportunities-admin/schema";

export const PUBLIC_PAGE_SIZE = 12;
export type PublicSearch = {
  q?: string;
  type?: (typeof OPPORTUNITY_TYPES)[number];
  region?: string;
  page?: number | undefined;
};
export function parsePublicSearch(input: Record<string, unknown>): PublicSearch {
  const q = typeof input["q"] === "string" ? input["q"].trim().slice(0, 100) : "";
  const region = typeof input["region"] === "string" ? input["region"].trim().slice(0, 100) : "";
  const type = OPPORTUNITY_TYPES.find((t) => t === input["type"]);
  const rawPage = input["page"];
  const parsedPage =
    typeof rawPage === "number" || typeof rawPage === "string" ? Number(rawPage) : 1;
  const page = Number.isFinite(parsedPage)
    ? Math.min(1000, Math.max(1, Math.floor(parsedPage)))
    : 1;
  return {
    ...(q ? { q } : {}),
    ...(region ? { region } : {}),
    ...(type ? { type } : {}),
    ...(page > 1 ? { page } : {}),
  };
}

export function safeOfficialUrl(value: string | null): string | null {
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

export function deadlineLabel(
  deadline: string | null,
  today = new Date().toISOString().slice(0, 10),
) {
  if (!deadline) return "Date limite non renseignée";
  if (deadline === today) return "Date limite aujourd’hui — voir les conditions officielles";
  return deadline < today
    ? "Date limite dépassée"
    : "Date limite à venir — voir les conditions officielles";
}

export function dateLabel(value: string | null) {
  return value
    ? new Date(value.slice(0, 10) + "T12:00:00Z").toLocaleDateString("fr-FR", {
        timeZone: "Africa/Dakar",
      })
    : "Non renseignée";
}

export const opportunityEmptyTitle = (filtered: boolean, page = 1) =>
  page > 1
    ? "Aucune opportunité sur cette page"
    : filtered
      ? "Aucune opportunité ne correspond à votre recherche"
      : "Aucune opportunité publiée pour le moment";

export type PublicOpportunity = {
  id: string;
  title: string;
  organization: string;
  type: string;
  sector: string;
  region: string;
  summary: string;
  amount_text: string | null;
  deadline: string | null;
  official_url: string | null;
  source: string;
  verified_at: string | null;
  status: string;
  opportunity_criteria: { id: string; label: string; position: number; opportunity_id: string }[];
};

// Defense in depth beyond the published-only Data API policy and query.
export function publishedOnly(rows: PublicOpportunity[]) {
  return rows
    .filter((row) => row.status === "published")
    .map((row) => ({
      ...row,
      official_url: safeOfficialUrl(row.official_url),
      opportunity_criteria: row.opportunity_criteria
        .filter((c) => c.opportunity_id === row.id)
        .sort((a, b) => a.position - b.position),
    }));
}
