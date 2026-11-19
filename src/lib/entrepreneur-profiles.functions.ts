import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { entrepreneurProfileSchema, entrepreneurRow } from "./entrepreneur-profiles";

export const getMyEntrepreneurProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("entrepreneur_profiles")
      .select("sector,stage,region,department,commune,description,website,is_public,updated_at")
      .eq("user_id", context.userId)
      .maybeSingle();
    if (error) throw new Error("Impossible de charger votre profil entrepreneurial.");
    return data;
  });

export const saveMyEntrepreneurProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => entrepreneurProfileSchema.parse(d))
  .handler(async ({ context, data }) => {
    const { data: saved, error } = await context.supabase
      .from("entrepreneur_profiles")
      .upsert(entrepreneurRow(context.userId, data), { onConflict: "user_id" })
      .select("sector,stage,region,department,commune,description,website,is_public,updated_at")
      .single();
    if (error || !saved) throw new Error("Impossible d'enregistrer. Réessayez.");
    return saved;
  });
