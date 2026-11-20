import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const sql = readFileSync("drizzle/migrations/0027_insights_privacy_geography_counters.sql", "utf8");
describe("INSIGHTS — invariants SQL (inspection, pas exécution PostgreSQL)", () => {
  it("le masquage récursif couvre 1 et 2, conserve 0 et 3", () => {
    expect(sql).toMatch(/numeric>0 AND \(p_value::text\)::numeric<3 THEN 'null'::jsonb/);
    expect(sql).toContain("public.insights_mask(value)");
    expect(sql).toContain("RETURN public.insights_mask(r||geo)");
    expect((sql.match(/CASE WHEN n<3 THEN NULL ELSE n END/g) ?? []).length).toBe(2);
  });
  it("autorise l’administrateur avant toute lecture et interdit l’ancienne RPC", () => {
    const start = sql.indexOf("CREATE FUNCTION public.insights_summary_v2");
    const summary = sql.slice(start);
    expect(start).toBeGreaterThan(0);
    expect(
      summary.indexOf("auth.uid() IS NULL OR NOT public.has_role(auth.uid(),'admin')"),
    ).toBeLessThan(summary.indexOf("r:=public.insights_summary"));
    expect(summary).toContain(
      "REVOKE ALL ON FUNCTION public.insights_summary_v2(date,date,text,text,text) FROM PUBLIC,anon",
    );
    expect(summary).toContain(
      "REVOKE EXECUTE ON FUNCTION public.insights_summary(date,date,text,text,text) FROM authenticated",
    );
  });
  it("ajoute des champs facultatifs rétrocompatibles et des compteurs sans identité", () => {
    expect(sql).toContain("ADD COLUMN department text NOT NULL DEFAULT ''");
    expect(sql).toContain("ADD COLUMN commune text NOT NULL DEFAULT ''");
    const table = sql.split("CREATE TABLE public.insights_daily_counters(")[1]?.split(";")[0];
    expect(table).toBeDefined();
    expect(table).not.toMatch(/user_id|session|visitor|ip_address|cookie/);
    expect(sql).toContain("status='published'");
    expect(sql).toContain(
      "GRANT EXECUTE ON FUNCTION public.record_insights_view(text,uuid) TO service_role",
    );
  });
});
