import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { publishedOnly, type PublicOpportunity } from "./public-opportunities";

export const getMyFavorites = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const result = await context.supabase
      .from("favorites")
      .select("opportunity_id")
      .eq("user_id", context.userId)
      .order("created_at", { ascending: false });
    if (result.error) throw new Error("Impossible de charger vos favoris.");
    const ids = result.data.map((row) => row.opportunity_id);
    if (!ids.length) return { ids, items: [] as PublicOpportunity[] };
    const projection: string =
      "id,title,organization,type,sector,region,summary,amount_text,deadline,official_url,source,verified_at,status,opportunity_criteria(id,label,position,opportunity_id)";
    const rows = await context.supabase
      .from("opportunities")
      .select(projection)
      .eq("status", "published")
      .in("id", ids)
      .returns<PublicOpportunity[]>();
    if (rows.error) throw new Error("Impossible de charger les opportunités sauvegardées.");
    return {
      ids,
      items: publishedOnly(rows.data).sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id)),
    };
  });

export const changeMyFavorite = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z.object({ opportunityId: z.string().uuid(), saved: z.boolean() }).parse(input),
  )
  .handler(async ({ context, data }) => {
    if (data.saved) {
      const published = await context.supabase
        .from("opportunities")
        .select("id")
        .eq("id", data.opportunityId)
        .eq("status", "published")
        .maybeSingle();
      if (published.error || !published.data)
        throw new Error("Cette opportunité n’est plus publiée.");
      const result = await context.supabase
        .from("favorites")
        .insert({ user_id: context.userId, opportunity_id: data.opportunityId });
      if (result.error && result.error.code !== "23505")
        throw new Error("Impossible d’ajouter ce favori.");
    } else {
      const result = await context.supabase
        .from("favorites")
        .delete()
        .eq("user_id", context.userId)
        .eq("opportunity_id", data.opportunityId);
      if (result.error) throw new Error("Impossible de retirer ce favori.");
    }
    return { saved: data.saved };
  });
