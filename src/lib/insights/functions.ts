import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assertCommercialAdmin } from "@/lib/commercial/functions";
import { insightsFilterSchema } from "./model";

type Counts = Record<string, number | null>;
export type InsightsData = {
  overview: {
    accounts_total: number | null;
    accounts_new: number | null;
    accounts_prev: number | null;
    entrepreneur_profiles: number | null;
    active_users: number | null;
    returning_users: number | null;
  };
  by_role: Counts;
  by_sector: Counts;
  by_region: Counts;
  by_stage: Counts;
  by_department: Counts;
  by_commune: Counts;
  traffic: { page_views: number; opportunity_views: number; started_on: string | null };
  signups_by_month: Counts;
  profile_completeness: { complete: number | null; partial: number | null; avg_pct: number | null };
  diagnostics_completed: number | null;
  organizations: Counts;
  proposals: Counts;
  opportunities: {
    published: number;
    favorites: number | null;
    applications_by_status: Counts;
    submitted_in_period: number | null;
  };
  learning: {
    active_learners: number | null;
    lessons_completed: number | null;
    by_course: Record<string, { lessons: number | null; learners: number | null }>;
  };
  commercial: {
    requests: Counts;
    subscriptions: Counts;
    subscriptions_by_offer: Counts;
    trials: {
      requested: number | null;
      activated: number | null;
      expired: number | null;
      converted: number | null;
    };
    confirmed_payments: number;
  };
};

export const getInsights = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((v: unknown) => {
    const parsed = insightsFilterSchema.safeParse(v);
    if (!parsed.success) throw new Error("Filtres invalides.");
    return parsed.data;
  })
  .handler(async ({ data, context }) => {
    await assertCommercialAdmin(context);
    const { data: res, error } = await context.supabase.rpc("insights_summary_v2", {
      p_from: data.from,
      p_to: data.to,
      ...(data.region ? { p_region: data.region } : {}),
      ...(data.sector ? { p_sector: data.sector } : {}),
      ...(data.role ? { p_role: data.role } : {}),
    });
    if (error) throw new Error("Impossible de calculer les indicateurs.");
    return res as unknown as InsightsData;
  });
