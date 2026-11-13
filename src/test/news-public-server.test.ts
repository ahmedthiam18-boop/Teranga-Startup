import { describe, expect, it } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { readPublicNews, readPublicNewsArticle } from "@/lib/news-public.server";
import type { PublicNewsArticle } from "@/lib/news";

const row: PublicNewsArticle = {
  id: "11111111-1111-4111-8111-111111111111",
  slug: "fixture-memoire",
  title: "Fixture exclusivement en mémoire",
  summary: "Fixture de test non persistée et jamais présentée comme une actualité.",
  content: "Contenu de fixture en mémoire.",
  cover_image_url: "https://example.com/cover.jpg",
  category: "Institutionnel",
  author_name: "Fixture",
  sources: [{ label: "Fixture", url: "https://example.com/source" }],
  status: "published",
  published_at: "2026-11-13T00:00:00Z",
  updated_at: "2026-11-13T00:00:00Z",
};

function mockDb(response: unknown) {
  const calls: [string, ...unknown[]][] = [];
  const builder: Record<string, unknown> = {
    then: (resolve: (value: unknown) => unknown) => Promise.resolve(response).then(resolve),
  };
  for (const method of ["select", "eq", "or", "order", "range", "returns", "maybeSingle"])
    builder[method] = (...args: unknown[]) => {
      calls.push([method, ...args]);
      return builder;
    };
  return { db: { from: () => builder } as unknown as SupabaseClient<Database>, calls };
}

describe("Actualités — lecteurs publics simulés", () => {
  it("impose publié, recherche assainie, catégorie et pagination de 9", async () => {
    const { db, calls } = mockDb({
      data: [row, { ...row, status: "draft" }],
      count: 10,
      error: null,
    });
    const result = await readPublicNews(db, {
      q: "Sénégal%,test",
      category: "Institutionnel",
      page: 2,
    });
    expect(calls).toContainEqual(["eq", "status", "published"]);
    expect(calls).toContainEqual(["eq", "category", "Institutionnel"]);
    expect(calls).toContainEqual(["range", 9, 17]);
    expect(calls.find((call) => call[0] === "or")?.[1]).toContain("Sénégal  test");
    expect(result.items).toHaveLength(1);
  });

  it("retourne une liste vide honnête et ne demande pas de page inexistante", async () => {
    const { db, calls } = mockDb({ data: [], count: 0, error: null });
    expect(await readPublicNews(db, {})).toEqual({ items: [], total: 0 });
    expect(await readPublicNews(db, { page: 2 })).toEqual({ items: [], total: 0 });
    expect(calls).not.toContainEqual(["range", 9, 17]);
  });

  it("exige le statut publié et le slug pour la lecture", async () => {
    const { db, calls } = mockDb({ data: row, error: null });
    expect((await readPublicNewsArticle(db, row.slug))?.title).toBe(row.title);
    expect(calls).toContainEqual(["eq", "status", "published"]);
    expect(calls).toContainEqual(["eq", "slug", row.slug]);
  });

  it("masque une réponse non publiée même si la base la renvoie", async () => {
    const { db } = mockDb({ data: { ...row, status: "scheduled" }, error: null });
    expect(await readPublicNewsArticle(db, row.slug)).toBeNull();
  });

  it("ne révèle pas les diagnostics de la base", async () => {
    const { db } = mockDb({ data: null, error: { message: "diagnostic privé" } });
    await expect(readPublicNews(db, {})).rejects.toThrow("Impossible de charger les actualités");
    await expect(readPublicNewsArticle(db, row.slug)).rejects.toThrow(
      "Impossible de charger cette actualité",
    );
  });
});
