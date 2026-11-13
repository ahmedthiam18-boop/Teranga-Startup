import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import {
  NEWS_PAGE_SIZE,
  publicNewsOnly,
  type NewsSearch,
  type PublicNewsArticle,
  type PublicNewsListItem,
} from "./news";

const listProjection =
  "id,slug,title,summary,cover_image_url,category,author_name,sources,status,published_at,updated_at";
const detailProjection = `${listProjection},content`;

export function newsPublicClient() {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key)
    throw new Error("La consultation des actualités est temporairement indisponible.");
  return createClient<Database>(url, key, {
    auth: {
      storage: undefined,
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(
          typeof Request !== "undefined" && input instanceof Request ? input.headers : undefined,
        );
        new Headers(init?.headers).forEach((value, name) => headers.set(name, value));
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`)
          headers.delete("Authorization");
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
}

export async function readPublicNews(db: SupabaseClient<Database>, filters: NewsSearch) {
  let query = db
    .from("news_articles")
    .select(listProjection, { count: "exact" })
    .eq("status", "published");
  const term = (filters.q ?? "").replace(/[^\p{L}\p{N}\s-]/gu, " ").trim();
  if (term)
    query = query.or(
      ["title", "summary", "author_name", "category"]
        .map((field) => `${field}.ilike.%${term}%`)
        .join(","),
    );
  else if (filters.q) query = query.eq("id", "00000000-0000-4000-8000-000000000000");
  if (filters.category) query = query.eq("category", filters.category);
  const page = filters.page ?? 1;
  const start = (page - 1) * NEWS_PAGE_SIZE;
  if (start > 0) {
    const probe = await query.range(0, 0).returns<PublicNewsListItem[]>();
    if (probe.error) throw new Error("Impossible de charger les actualités.");
    if (start >= (probe.count ?? 0)) return { items: [], total: probe.count ?? 0 };
  }
  const { data, error, count } = await query
    .order("published_at", { ascending: false })
    .order("id")
    .range(start, start + NEWS_PAGE_SIZE - 1)
    .returns<PublicNewsListItem[]>();
  if (error?.code === "PGRST103" && count !== null) return { items: [], total: count };
  if (error) throw new Error("Impossible de charger les actualités.");
  return { items: publicNewsOnly(data ?? []), total: count ?? 0 };
}

export async function readPublicNewsArticle(db: SupabaseClient<Database>, slug: string) {
  const { data, error } = await db
    .from("news_articles")
    .select(detailProjection)
    .eq("status", "published")
    .eq("slug", slug)
    .returns<PublicNewsArticle[]>()
    .maybeSingle();
  if (error) throw new Error("Impossible de charger cette actualité.");
  return publicNewsOnly(data ? [data] : [])[0] ?? null;
}
