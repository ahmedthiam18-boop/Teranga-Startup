import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  answersSchema,
  isComplete,
  matchOpportunities,
  matchOrganizations,
  STEPS,
  type Answers,
} from "./diagnostic";
import { PUBLIC_ORG_COLUMNS, type PublicOrg } from "./ecosystem";

export const getMyDiagnostic = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const db = context.supabase;
    const [diag, profile] = await Promise.all([
      db
        .from("entrepreneur_diagnostics")
        .select("answers,step,status,completed_at,updated_at")
        .eq("user_id", context.userId)
        .maybeSingle(),
      db
        .from("entrepreneur_profiles")
        .select("sector,stage,region,description")
        .eq("user_id", context.userId)
        .maybeSingle(),
    ]);
    if (diag.error || profile.error) throw new Error("Impossible de charger votre diagnostic.");
    const parsed = answersSchema.safeParse(diag.data?.answers ?? {});
    return {
      diagnostic: diag.data
        ? { ...diag.data, answers: (parsed.success ? parsed.data : {}) as Answers }
        : null,
      profile: profile.data,
    };
  });

export const saveMyDiagnostic = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z
      .object({
        answers: answersSchema,
        step: z
          .number()
          .int()
          .min(0)
          .max(STEPS.length - 1),
        complete: z.boolean(),
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    if (data.complete && !isComplete(data.answers))
      throw new Error("Certaines réponses obligatoires manquent encore.");
    const { data: saved, error } = await context.supabase
      .from("entrepreneur_diagnostics")
      .upsert(
        {
          user_id: context.userId,
          answers: data.answers,
          step: data.step,
          status: data.complete ? "completed" : "draft",
        },
        { onConflict: "user_id" },
      )
      .select("status,step,updated_at,completed_at")
      .single();
    if (error || !saved) throw new Error("Enregistrement impossible. Réessayez.");
    return saved;
  });

/** Published opportunities matched against the caller's saved diagnostic only. */
export const getDiagnosticMatches = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const diag = await context.supabase
      .from("entrepreneur_diagnostics")
      .select("answers,status")
      .eq("user_id", context.userId)
      .maybeSingle();
    if (diag.error) throw new Error("Impossible de charger les opportunités.");
    const parsed = answersSchema.safeParse(diag.data?.answers ?? {});
    if (!diag.data || diag.data.status !== "completed" || !parsed.success) return [];
    const opps = await context.supabase
      .from("opportunities")
      .select("id,title,type,sector,region,deadline")
      .eq("status", "published")
      .limit(200);
    if (opps.error) throw new Error("Impossible de charger les opportunités.");
    return matchOpportunities(parsed.data, opps.data ?? []);
  });

/**
 * Directory suggestions read with the public (anonymous) client so that drafts, reviews or
 * internal notes are never returned, even to an admin whose RLS could see them.
 */
export const getDiagnosticOrganizations = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const diag = await context.supabase
      .from("entrepreneur_diagnostics")
      .select("answers,status")
      .eq("user_id", context.userId)
      .maybeSingle();
    if (diag.error) throw new Error("Impossible de charger les structures.");
    const parsed = answersSchema.safeParse(diag.data?.answers ?? {});
    if (!diag.data || diag.data.status !== "completed" || !parsed.success) return [];
    const { publicClient } = await import("./public-opportunities.server");
    const res = await publicClient()
      .from("ecosystem_organizations")
      .select(PUBLIC_ORG_COLUMNS)
      .eq("status", "published")
      .limit(300)
      .returns<PublicOrg[]>();
    if (res.error) throw new Error("Impossible de charger les structures.");
    return matchOrganizations(parsed.data, res.data ?? []);
  });

/** Free preview for every completed diagnostic; full report only with a confirmed entitlement. */
export const getDiagnosticReport = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { assembleReportResponse } = await import("./diagnostic-report.server");
    const { DIAGNOSTIC_REPORT_OFFER, hasConfirmedAccess } = await import("./diagnostic-offer");
    const db = context.supabase;
    const diag = await db
      .from("entrepreneur_diagnostics")
      .select("answers,status")
      .eq("user_id", context.userId)
      .maybeSingle();
    if (diag.error) throw new Error("Impossible de charger votre rapport.");
    return assembleReportResponse({
      diag: diag.data,
      parse: (v) => {
        const p = answersSchema.safeParse(v ?? {});
        return p.success ? p.data : null;
      },
      hasAccess: async () => {
        const res = await db
          .from("diagnostic_report_access")
          .select("status,product_key,confirmed_at")
          .eq("user_id", context.userId)
          .eq("product_key", DIAGNOSTIC_REPORT_OFFER.productKey)
          .eq("status", "paid");
        if (res.error) throw new Error("Impossible de vérifier votre accès.");
        return hasConfirmedAccess(res.data ?? []);
      },
      loadMatches: async (answers) => {
        const { publicClient } = await import("./public-opportunities.server");
        const [opps, orgs] = await Promise.all([
          db
            .from("opportunities")
            .select("id,title,type,sector,region,deadline")
            .eq("status", "published")
            .limit(200),
          publicClient()
            .from("ecosystem_organizations")
            .select(PUBLIC_ORG_COLUMNS)
            .eq("status", "published")
            .limit(300)
            .returns<PublicOrg[]>(),
        ]);
        if (opps.error || orgs.error) throw new Error("Impossible de charger les correspondances.");
        return {
          opportunities: matchOpportunities(answers, opps.data ?? []).map((o) => ({
            id: o.id,
            title: o.title,
            reasons: o.reasons,
          })),
          organizations: matchOrganizations(answers, orgs.data ?? []).map((o) => ({
            id: o.id,
            slug: o.slug,
            name: o.name,
            reasons: o.reasons,
          })),
        };
      },
    });
  });
