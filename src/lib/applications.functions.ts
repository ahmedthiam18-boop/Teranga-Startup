import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  applicationFormSchema,
  applicationIdSchema,
  draftSchema,
  reviewSchema,
  type ApplicationEvent,
  type ApplicationRow,
} from "./applications";

const projection =
  "*,opportunities(id,title,type,status,deadline,opportunity_criteria(id,label,position))";
export const getMyApplications = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const result = await context.supabase
      .from("applications")
      .select(projection)
      .eq("user_id", context.userId)
      .order("updated_at", { ascending: false })
      .returns<ApplicationRow[]>();
    if (result.error) throw new Error("Impossible de charger vos candidatures.");
    // Even an admin using their candidate view must not expose hidden opportunity content.
    return result.data.map((row) => ({
      ...row,
      opportunities: row.opportunities?.status === "published" ? row.opportunities : null,
    }));
  });

export const getApplication = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => applicationIdSchema.parse(input))
  .handler(async ({ context, data }) => {
    const result = await context.supabase
      .from("applications")
      .select(projection)
      .eq("id", data.id)
      .eq("user_id", context.userId)
      .maybeSingle()
      .returns<ApplicationRow | null>();
    if (result.error || !result.data) throw new Error("Candidature introuvable ou inaccessible.");
    const events = await context.supabase
      .from("application_events")
      .select("*")
      .eq("application_id", data.id)
      .order("created_at", { ascending: true })
      .order("id", { ascending: true })
      .returns<ApplicationEvent[]>();
    if (events.error) throw new Error("Impossible de charger l’historique.");
    const profile = await context.supabase
      .from("profiles")
      .select("full_name,email,phone")
      .eq("id", context.userId)
      .maybeSingle();
    if (profile.error) throw new Error("Impossible de charger vos coordonnées.");
    const row = result.data;
    return {
      application: {
        ...row,
        opportunities:
          row.opportunities?.status === "published"
            ? {
                ...row.opportunities,
                opportunity_criteria: [...row.opportunities.opportunity_criteria].sort(
                  (a, b) => a.position - b.position,
                ),
              }
            : null,
      },
      events: events.data,
      profile: profile.data,
    };
  });

export const createMyApplication = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => draftSchema.parse(input))
  .handler(async ({ context, data }) => {
    const existing = await context.supabase
      .from("applications")
      .select("id")
      .eq("user_id", context.userId)
      .eq("opportunity_id", data.opportunityId)
      .maybeSingle();
    if (existing.error) throw new Error("Impossible de vérifier votre candidature.");
    if (existing.data) return existing.data.id;
    const open = await context.supabase.rpc("is_open_opportunity", { _id: data.opportunityId });
    if (open.error || !open.data)
      throw new Error("Cette opportunité n’accepte plus de candidatures.");
    const result = await context.supabase
      .from("applications")
      .insert({ user_id: context.userId, opportunity_id: data.opportunityId })
      .select("id")
      .single();
    if (result.error?.code === "23505") {
      const concurrent = await context.supabase
        .from("applications")
        .select("id")
        .eq("user_id", context.userId)
        .eq("opportunity_id", data.opportunityId)
        .single();
      if (concurrent.data) return concurrent.data.id;
    }
    if (result.error || !result.data)
      throw new Error("Création impossible. Vérifiez que l’opportunité est toujours ouverte.");
    return result.data.id;
  });

export const saveMyApplication = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => applicationFormSchema.parse(input))
  .handler(async ({ context, data }) => {
    const result = await context.supabase.rpc("save_candidate_application", {
      p_id: data.id,
      p_pitch: data.pitch,
      p_answers: data.criteria_answers,
      p_submit: data.submit,
    });
    if (result.error)
      throw new Error(
        "Enregistrement impossible : le dossier doit être un brouillon, les critères à jour et l’opportunité ouverte lors de la soumission.",
      );
    return result.data;
  });
export const withdrawMyApplication = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => applicationIdSchema.parse(input))
  .handler(async ({ context, data }) => {
    const result = await context.supabase
      .from("applications")
      .update({ status: "withdrawn" })
      .eq("id", data.id)
      .eq("user_id", context.userId)
      .in("status", ["submitted", "under_review"])
      .select("id")
      .maybeSingle();
    if (result.error || !result.data)
      throw new Error("Seule une candidature soumise ou en examen peut être retirée.");
    return result.data.id;
  });

export const getAdminApplications = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const role = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (role.error || !role.data) throw new Error("Accès réservé aux administrateurs.");
    const result = await context.supabase
      .from("applications")
      .select(projection)
      .order("updated_at", { ascending: false })
      .returns<ApplicationRow[]>();
    if (result.error) throw new Error("Impossible de charger les candidatures.");
    const ids = result.data.map((row) => row.id);
    const events = ids.length
      ? await context.supabase
          .from("application_events")
          .select("*")
          .in("application_id", ids)
          .order("created_at", { ascending: true })
      : { data: [], error: null };
    if (events.error) throw new Error("Impossible de charger l’historique.");
    return { items: result.data, events: events.data ?? [] };
  });
export const decideApplication = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => reviewSchema.parse(input))
  .handler(async ({ context, data }) => {
    const role = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (role.error || !role.data) throw new Error("Accès réservé aux administrateurs.");
    const result = await context.supabase.rpc("review_application", {
      p_application_id: data.id,
      p_decision: data.decision,
      p_note: data.note,
    });
    if (result.error)
      throw new Error("Décision impossible. Vérifiez le statut actuel et le motif du refus.");
    return { ok: true };
  });
