import { describe, expect, it } from "vitest";
import {
  parsePublicSearch,
  safeOfficialUrl,
  deadlineLabel,
  publishedOnly,
  type PublicOpportunity,
} from "@/lib/public-opportunities";
import { readPublicList, readPublicDetail } from "@/lib/public-opportunities.server";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

const id = "11111111-1111-4111-8111-111111111111";
const row: PublicOpportunity = {
  id,
  title: "Fixture non persistante",
  organization: "Fixture",
  type: "Formation",
  sector: "Numérique",
  region: "Sénégal",
  summary: "Fixture exclusivement en mémoire",
  amount_text: null,
  deadline: null,
  official_url: "https://example.org",
  source: "Fixture",
  verified_at: null,
  status: "published",
  opportunity_criteria: [
    { id: "b", label: "Second", position: 1, opportunity_id: id },
    { id: "a", label: "Premier", position: 0, opportunity_id: id },
    { id: "foreign", label: "Exclu", position: 0, opportunity_id: "other" },
  ],
};
function mockDb(response: unknown) {
  const calls: [string, ...unknown[]][] = [];
  const builder: Record<string, unknown> = {
    then: (resolve: (value: unknown) => unknown) => Promise.resolve(response).then(resolve),
  };
  for (const method of ["select", "eq", "or", "ilike", "order", "range", "returns", "maybeSingle"])
    builder[method] = (...args: unknown[]) => {
      calls.push([method, ...args]);
      return builder;
    };
  return { db: { from: () => builder } as unknown as SupabaseClient<Database>, calls };
}
describe("Public search and links", () => {
  it("normalizes filters and bounds page size", () =>
    expect(
      parsePublicSearch({ q: "  Sénégal  ", type: "Formation", region: " Dakar ", page: "2.9" }),
    ).toEqual({ q: "Sénégal", type: "Formation", region: "Dakar", page: 2 }));
  it("drops unknown filters and non-finite pages", () => {
    expect(parsePublicSearch({ type: "admin", page: Infinity })).toEqual({});
    expect(parsePublicSearch({ page: 9000 }).page).toBe(1000);
    expect(parsePublicSearch({ q: "x".repeat(150) }).q?.length).toBe(100);
  });
  it.each([
    "javascript:alert(1)",
    "data:text/html,x",
    "https://user:pass@example.org",
    "//example.org",
    "not a url",
  ])("rejects unsafe link %s", (value) => expect(safeOfficialUrl(value)).toBeNull());
  it("accepts a credential-free https URL", () =>
    expect(safeOfficialUrl("https://example.org/path")).toBe("https://example.org/path"));
  it("marks a past deadline without implying availability", () =>
    expect(deadlineLabel("2026-11-02", "2026-11-03")).toBe("Date limite dépassée"));
  it("distinguishes today from a future deadline", () => {
    expect(deadlineLabel("2026-11-03", "2026-11-03")).toContain("aujourd’hui");
    expect(deadlineLabel(null)).toBe("Date limite non renseignée");
  });
  it("excludes unpublished rows and foreign criteria, then orders criteria", () => {
    const result = publishedOnly([
      row,
      { ...row, status: "draft" },
      { ...row, status: "archived" },
    ]);
    expect(result).toHaveLength(1);
    expect(result[0]?.opportunity_criteria.map((c) => c.label)).toEqual(["Premier", "Second"]);
    expect(row.opportunity_criteria[0]?.label).toBe("Second");
  });
});
describe("Public readers", () => {
  it("filters published rows, searches and paginates 12 results", async () => {
    const { db, calls } = mockDb({
      data: [row, { ...row, status: "draft" }],
      count: 13,
      error: null,
    });
    const result = await readPublicList(db, {
      q: "Sénégal%,test",
      type: "Formation",
      region: "Dakar",
      page: 2,
    });
    expect(calls).toContainEqual(["eq", "status", "published"]);
    expect(calls).toContainEqual(["eq", "type", "Formation"]);
    expect(calls).toContainEqual(["ilike", "region", "Dakar"]);
    expect(calls).toContainEqual(["range", 12, 23]);
    expect(calls.find((c) => c[0] === "or")?.[1]).toContain("Sénégal  test");
    expect(result.items).toHaveLength(1);
  });
  it("returns an honest empty list", async () => {
    const { db } = mockDb({ data: [], count: 0, error: null });
    expect(await readPublicList(db, {})).toEqual({ items: [], total: 0 });
  });
  it("does not request a range beyond available rows", async () => {
    const { db, calls } = mockDb({ data: [], count: 0, error: null });
    expect(await readPublicList(db, { page: 2 })).toEqual({ items: [], total: 0 });
    expect(calls).not.toContainEqual(["range", 12, 23]);
  });
  it("detail requires published status and rejects a hidden response", async () => {
    const { db, calls } = mockDb({ data: { ...row, status: "archived" }, error: null });
    expect(await readPublicDetail(db, id)).toBeNull();
    expect(calls).toContainEqual(["eq", "status", "published"]);
    expect(calls).toContainEqual(["eq", "id", id]);
  });
  it("propagates safe errors, not database details", async () => {
    const { db } = mockDb({ data: null, error: { message: "private diagnostic" } });
    await expect(readPublicList(db, {})).rejects.toThrow("Impossible de charger les opportunités");
    await expect(readPublicDetail(db, id)).rejects.toThrow(
      "Impossible de charger cette opportunité",
    );
  });
});
