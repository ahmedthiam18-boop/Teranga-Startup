import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import {
  audiences,
  filterOffersForAudiences,
  mergeOffers,
  type Audience,
  type CommercialViewer,
  offerSchema,
  requestSchema,
  saveSchema,
  trialActionSchema,
  trialRequestSchema,
} from "./model";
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
type ViewerDb = Awaited<ReturnType<typeof import("./public.server").commercialViewerClient>>;
/** Reads the real allowed audiences and role from the database; never from browser input. */
async function resolveViewer({ client, userId }: ViewerDb) {
  const aud = await client.rpc("my_commercial_audiences");
  if (aud.error) throw new Error("Impossible de vérifier votre profil.");
  const allowed = ((aud.data as string[] | null) ?? []).filter((a): a is Audience =>
    (audiences as readonly string[]).includes(a),
  );
  let viewer: CommercialViewer = "anonymous";
  if (userId) {
    if (allowed.length === audiences.length) viewer = "admin";
    else {
      const profile = await client.from("profiles").select("role").eq("id", userId).maybeSingle();
      viewer = (profile.data?.role as CommercialViewer | undefined) ?? "entrepreneur";
    }
  }
  return { allowed, viewer };
}
export const getPublicOffers = createServerFn({ method: "GET" }).handler(async () => {
  const { commercialViewerClient } = await import("./public.server");
  const db = await commercialViewerClient();
  const { allowed, viewer } = await resolveViewer(db);
  // RLS returns only overrides of allowed audiences; defaults are filtered the same way below.
  const { data, error } = await db.client.from("commercial_offers").select("*");
  if (error) throw new Error("Impossible de charger les offres.");
  const offers = filterOffersForAudiences(
    mergeOffers((data ?? []).map((o) => offerSchema.parse(o))),
    allowed,
  );
  return { offers, allowed, viewer };
});
export const submitCommercialRequest = createServerFn({ method: "POST" })
  .inputValidator((v: unknown) => {
    const parsed = requestSchema.safeParse(v);
    if (!parsed.success)
      throw new Error("Vérifiez les champs obligatoires, l’adresse email et votre consentement.");
    return parsed.data;
  })
  .handler(async ({ data }) => {
    const { commercialViewerClient } = await import("./public.server");
    const db = await commercialViewerClient();
    const { allowed } = await resolveViewer(db);
    const offers = await db.client.from("commercial_offers").select("*");
    if (offers.error) throw new Error("Impossible de vérifier l’offre.");
    const visible = filterOffersForAudiences(
      mergeOffers((offers.data ?? []).map((o) => offerSchema.parse(o))),
      allowed,
    );
    if (!visible.some((o) => o.key === data.offer_key)) throw new Error("Offre indisponible.");
    const result = await db.client.rpc("submit_commercial_request", { p_form: data });
    if (result.error)
      throw new Error(
        result.error.message.includes("patienter")
          ? "Veuillez patienter avant une nouvelle demande."
          : result.error.message.includes("non autorisée")
            ? "Offre indisponible."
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

const trialErrors: Record<string, string> = {
  "Essai déjà utilisé": "Votre compte a déjà bénéficié d’un essai gratuit.",
  "Offre non éligible": "Cette offre n’ouvre pas droit à un essai.",
  "Consentement requis": "Confirmez votre choix pour demander l’essai.",
  "non autorisée": "Cette offre n’ouvre pas droit à un essai pour votre profil.",
};
export const requestCommercialTrial = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: unknown) => {
    const parsed = trialRequestSchema.safeParse(v);
    if (!parsed.success) throw new Error("Offre non éligible ou confirmation manquante.");
    return parsed.data;
  })
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.rpc("request_commercial_trial", {
      p_offer_key: data.offer_key,
      p_consent: data.consent,
    });
    if (error) {
      const known = Object.keys(trialErrors).find((k) => error.message.includes(k));
      throw new Error(
        known ? trialErrors[known] : "La demande d’essai n’a pas pu être enregistrée.",
      );
    }
    return { requested: true };
  });
export const getMyCommercialTrial = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase.rpc("get_my_commercial_trial");
    if (error) throw new Error("Impossible de charger votre essai.");
    return data?.[0] ?? null;
  });
export const getAdminTrials = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertCommercialAdmin(context);
    const { data, error } = await context.supabase
      .from("commercial_trials")
      .select("*")
      .order("requested_at", { ascending: false });
    if (error) throw new Error("Impossible de charger les essais.");
    return data ?? [];
  });
export const adminCommercialTrial = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: unknown) => trialActionSchema.parse(v))
  .handler(async ({ data, context }) => {
    await assertCommercialAdmin(context);
    const { error } = await context.supabase.rpc("admin_commercial_trial", {
      p_id: data.id,
      p_action: data.action,
      p_note: data.note,
      p_confirm: data.confirm,
    });
    if (error) throw new Error("Action refusée : transition non autorisée ou note manquante.");
    return { saved: true };
  });
