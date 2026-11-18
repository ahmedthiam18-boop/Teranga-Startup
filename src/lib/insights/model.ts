import { z } from "zod";

const day = z.string().date();
export const insightsFilterSchema = z
  .object({
    from: day,
    to: day,
    region: z.string().trim().max(80).optional(),
    sector: z.string().trim().max(80).optional(),
    role: z.enum(["entrepreneur", "startup", "investor", "partner"]).optional(),
  })
  .strict()
  .refine((f) => f.from <= f.to, { message: "La date de fin doit suivre le début." });
export type InsightsFilter = z.infer<typeof insightsFilterSchema>;

export type Reliability = "A" | "B" | "C";
export const reliabilityLabel: Record<Reliability, string> = {
  A: "Donnée certaine",
  B: "Déclarative ou approximative",
  C: "Non collectée",
};

/** Breakdown groups below this size are masked server-side (null). */
export const SMALL_GROUP = 3;
export function countLabel(v: number | null | undefined) {
  return v === null || v === undefined ? "< 3" : new Intl.NumberFormat("fr-FR").format(v);
}
export function growthPct(current: number, previous: number) {
  if (previous === 0) return null;
  return Math.round(((current - previous) / previous) * 100);
}

export type CsvRow = { section: string; indicateur: string; valeur: string; fiabilite: Reliability; source: string };
const esc = (v: string) => (/[";\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
/** Semicolon CSV with BOM so Excel (fr) opens accents and columns correctly. */
export function toCsv(rows: CsvRow[], bom = true) {
  const head = ["Section", "Indicateur", "Valeur", "Fiabilité", "Source"];
  const body = rows.map((r) => [r.section, r.indicateur, r.valeur, r.fiabilite, r.source].map(esc).join(";"));
  return (bom ? "\uFEFF" : "") + [head.join(";"), ...body].join("\r\n");
}

export function defaultRange(now = new Date()) {
  const to = now.toISOString().slice(0, 10);
  const from = new Date(now.getTime() - 29 * 86_400_000).toISOString().slice(0, 10);
  return { from, to };
}
