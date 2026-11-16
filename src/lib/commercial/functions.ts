import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { mergeOffers, offerSchema, requestSchema, saveSchema } from "./model";
export async function assertCommercialAdmin(context: {
  supabase: SupabaseClient<Database>;
  userId: string;
}) {
  const { data, error } = await context.supabase.rpc("has_role", {
    _user_id: context.userId,
    _role: "admin",
  });
  if (error || data !== true) throw new Error("Accès réservé aux administrateurs.");
}
export const getPublicOffers = createServerFn({ method: "GET" }).handler(async () => {
  const { commercialPublicClient } = await import("./public.server");
  // Includes inactive keys only to suppress policy defaults; no private fields are in this table.
  const { data, error } = await commercialPublicClient().from("commercial_offers").select("*");
  if (error) throw new Error("Impossible de charger les offres.");
  return mergeOffers((data ?? []).map((o) => offerSchema.parse(o)));
});
export const submitCommercialRequest = createServerFn({ method: "POST" })
  .inputValidator((v: unknown) => {
    const parsed = requestSchema.safeParse(v);
    if (!parsed.success)
      throw new Error("Vérifiez les champs obligatoires, l’adresse email et votre consentement.");
    return parsed.data;
  })
  .handler(async ({ data }) => {
    const { commercialPublicClient } = await import("./public.server");
    const db = commercialPublicClient();
    const offers = await db.from("commercial_offers").select("*");
    if (offers.error) throw new Error("Impossible de vérifier l’offre.");
    if (
      !mergeOffers((offers.data ?? []).map((o) => offerSchema.parse(o))).some(
        (o) => o.key === data.offer_key,
      )
    )
      throw new Error("Offre indisponible.");
    const result = await db.rpc("submit_commercial_request", { p_form: data });
    if (result.error)
      throw new Error(
        result.error.message.includes("patienter")
          ? "Veuillez patienter avant une nouvelle demande."
          : "La demande n’a pas pu être enregistrée. Réessayez.",
      );
    return { saved: true };
  });
export const getAdminCommercial = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertCommercialAdmin(context);
    const [offers, requests, subscriptions, audit] = await Promise.all([
      context.supabase.from("commercial_offers").select("*").order("position"),
      context.supabase
        .from("commercial_requests")
        .select("*")
        .order("created_at", { ascending: false }),
      context.supabase
        .from("commercial_subscriptions")
        .select("*")
        .order("updated_at", { ascending: false }),
      context.supabase
        .from("commercial_audit")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(200),
    ]);
    if ([offers, requests, subscriptions, audit].some((r) => r.error))
      throw new Error("Impossible de charger la gestion commerciale.");
    return {
      offers: mergeOffers(
        (offers.data ?? []).map((o) => offerSchema.parse(o)),
        false,
      ),
      requests: requests.data ?? [],
      subscriptions: subscriptions.data ?? [],
      audit: audit.data ?? [],
    };
  });
export const saveCommercial = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: unknown) => saveSchema.parse(v))
  .handler(async ({ data, context }) => {
    await assertCommercialAdmin(context);
    if (data.entity === "subscription") {
      const exists = await context.supabase
        .from("commercial_offers")
        .select("key")
        .eq("key", data.form.offer_key)
        .maybeSingle();
      if (exists.error || !exists.data)
        throw new Error("Enregistrez la formule avant de créer un abonnement.");
    }
    const result = await context.supabase.rpc("save_commercial", {
      p_entity: data.entity,
      p_id: data.entity === "offer" ? data.form.key : (data.id ?? null),
      p_form: data.form,
    } as Database["public"]["Functions"]["save_commercial"]["Args"]);
    if (result.error)
      throw new Error("Enregistrement refusé. Vérifiez les champs et vos permissions.");
    return result.data;
  });
