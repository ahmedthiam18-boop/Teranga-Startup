import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { NewsArticleBody } from "@/components/teranga/NewsArticleBody";
import { parseNewsContent } from "@/lib/news-content";
import {
  emptyNewsArticleForm,
  NEWS_CATEGORIES,
  newsArticleFormSchema,
  parseNewsSearch,
  publicNewsOnly,
  safeHttpUrl,
  slugifyNewsTitle,
} from "@/lib/news";

const validForm = {
  ...emptyNewsArticleForm,
  slug: "article-editorial-test",
  title: "Article éditorial de test",
  summary: "Un résumé suffisamment détaillé pour valider le formulaire.",
  content: "Un contenu suffisamment détaillé pour valider le formulaire.",
  author_name: "Rédaction de test",
  sources: [{ label: "Source de test", url: "https://example.com/reference" }],
};

describe("Actualités — règles éditoriales", () => {
  it("conserve les six catégories initiales tout en acceptant une catégorie extensible", () => {
    expect(NEWS_CATEGORIES).toEqual([
      "Écosystème entrepreneurial",
      "Startups à la une",
      "Innovation et technologie",
      "Entrepreneuriat et business",
      "Événements",
      "Institutionnel",
    ]);
    expect(
      newsArticleFormSchema.safeParse({ ...validForm, category: "Catégorie libre" }).success,
    ).toBe(true);
  });

  it("exige une source valide pour un article publié", () => {
    expect(
      newsArticleFormSchema.safeParse({ ...validForm, status: "published", sources: [] }).success,
    ).toBe(false);
    expect(newsArticleFormSchema.safeParse({ ...validForm, status: "published" }).success).toBe(
      true,
    );
  });

  it("refuse les URL actives, avec identifiants et les sources sans intitulé", () => {
    expect(safeHttpUrl("javascript:alert(1)")).toBeNull();
    expect(safeHttpUrl("https://user:secret@example.com")).toBeNull();
    expect(safeHttpUrl("https://example.com/article")).toBe("https://example.com/article");
    expect(
      newsArticleFormSchema.safeParse({
        ...validForm,
        sources: [{ label: "", url: "https://example.com" }],
      }).success,
    ).toBe(false);
  });

  it("exige une catégorie, un auteur et une date de programmation future", () => {
    expect(newsArticleFormSchema.safeParse({ ...validForm, category: "" }).success).toBe(false);
    expect(newsArticleFormSchema.safeParse({ ...validForm, author_name: "" }).success).toBe(false);
    expect(
      newsArticleFormSchema.safeParse({
        ...validForm,
        status: "scheduled",
        scheduled_for: "2000-01-01T00:00:00.000Z",
      }).success,
    ).toBe(false);
    expect(
      newsArticleFormSchema.safeParse({
        ...validForm,
        status: "scheduled",
        scheduled_for: "2999-01-01T00:00:00.000Z",
      }).success,
    ).toBe(true);
  });

  it("normalise les slugs et impose leur format unique côté validation", () => {
    expect(slugifyNewsTitle("  À la une : l’Écosystème ! ")).toBe("a-la-une-l-ecosysteme");
    expect(newsArticleFormSchema.safeParse({ ...validForm, slug: "Slug Invalide" }).success).toBe(
      false,
    );
  });

  it("filtre toutes les lignes non publiées même si une requête est détournée", () => {
    const rows = (["published", "draft", "review", "scheduled", "archived"] as const).map(
      (status) => ({
        status,
        cover_image_url: null,
        sources: validForm.sources,
      }),
    );
    expect(publicNewsOnly(rows).map((row) => row.status)).toEqual(["published"]);
  });

  it("recherche avec pagination bornée et catégorie dans l’URL", () => {
    expect(parseNewsSearch({ q: "  innovation  ", category: "Institutionnel", page: "2" })).toEqual(
      { q: "innovation", category: "Institutionnel", page: 2 },
    );
    expect(parseNewsSearch({ page: "-4" })).toEqual({});
    expect(parseNewsSearch({ page: "99999" })).toEqual({ page: 1000 });
  });
});

describe("Actualités — contenu riche sécurisé", () => {
  it("structure titres, paragraphes et listes sans dépendance externe", () => {
    expect(parseNewsContent("Introduction\n\n## Titre\n\n- Point A\n- Point B")).toEqual([
      { type: "paragraph", lines: ["Introduction"] },
      { type: "heading", lines: ["Titre"] },
      { type: "list", lines: ["Point A", "Point B"] },
    ]);
  });

  it("échappe le HTML et les scripts au lieu de les exécuter", () => {
    const html = renderToStaticMarkup(
      <NewsArticleBody content={'<script>alert("xss")</script>\n\n<img src=x onerror=alert(1)>'} />,
    );
    expect(html).not.toContain("<script>");
    expect(html).not.toContain("<img");
    expect(html).toContain("&lt;script&gt;");
    expect(html).toContain("&lt;img");
  });
});
