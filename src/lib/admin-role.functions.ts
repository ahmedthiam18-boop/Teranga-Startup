import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/** Use the same authenticated role authority as Growth, never a product profile. */
export const getMyAdminRole = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (error || typeof data !== "boolean") {
      throw new Error("Impossible de vérifier vos permissions. Réessayez.");
    }
    return { userId: context.userId, isAdmin: data };
  });
