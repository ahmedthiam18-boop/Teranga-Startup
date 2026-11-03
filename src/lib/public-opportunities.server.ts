import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import {
  PUBLIC_PAGE_SIZE,
  publishedOnly,
  type PublicSearch,
  type PublicOpportunity,
} from "./public-opportunities";

const projection: string =
  "id,title,organization,type,sector,region,summary,amount_text,deadline,official_url,source,verified_at,status,opportunity_criteria(id,label,position,opportunity_id)";

export function publicClient() {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key)
    throw new Error("La consultation des opportunités est temporairement indisponible.");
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

export async function readPublicList(db: SupabaseClient<Database>, filters: PublicSearch) {
  let query = db
    .from("opportunities")
    .select(projection, { count: "exact" })
    .eq("status", "published");
  // Strip PostgREST syntax and wildcard characters before composing an OR search.
  const term = (filters.q ?? "").replace(/[^\p{L}\p{N}\s-]/gu, " ").trim();
  if (term)
    query = query.or(
      ["title", "organization", "sector", "summary", "region"]
        .map((field) => `${field}.ilike.%${term}%`)
        .join(","),
    );
  else if (filters.q) query = query.eq("id", "00000000-0000-4000-8000-000000000000");
  if (filters.type) query = query.eq("type", filters.type);
  if (filters.region) query = query.ilike("region", filters.region.replace(/[%_\\]/g, "\\$&"));
  const start = ((filters.page ?? 1) - 1) * PUBLIC_PAGE_SIZE;
  if (start > 0) {
    // PostgREST may return 416 without a count for an offset beyond the last row.
    const result = await query.range(0, 0).returns<PublicOpportunity[]>();
    if (result.error)
      throw new Error("Impossible de charger les opportunités. Réessayez dans un instant.");
    if (start >= (result.count ?? 0)) return { items: [], total: result.count ?? 0 };
  }
  const { data, error, count } = await query
    .order("created_at", { ascending: false })
    .order("id")
    .range(start, start + PUBLIC_PAGE_SIZE - 1)
    .returns<PublicOpportunity[]>();
  if (error?.code === "PGRST103" && count !== null) return { items: [], total: count };
  if (error) throw new Error("Impossible de charger les opportunités. Réessayez dans un instant.");
  return { items: publishedOnly(data ?? []), total: count ?? 0 };
}

export async function readPublicDetail(db: SupabaseClient<Database>, id: string) {
  const { data, error } = await db
    .from("opportunities")
    .select(projection)
    .eq("status", "published")
    .eq("id", id)
    .returns<PublicOpportunity[]>()
    .maybeSingle();
  if (error) throw new Error("Impossible de charger cette opportunité. Réessayez dans un instant.");
  return publishedOnly(data ? [data] : [])[0] ?? null;
}
