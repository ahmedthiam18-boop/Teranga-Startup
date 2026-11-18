import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assertCommercialAdmin } from "@/lib/commercial/functions";
import { insightsFilterSchema } from "./model";

type Counts = Record<string, number | null>;
export type InsightsData = {
  overview: {
    accounts_total: number;
    accounts_new: number;
    accounts_prev: number;
    entrepreneur_profiles: number;
    active_users: number;
    returning_users: number;
  };
  by_role: Counts;
  by_sector: Counts;
  by_region: Counts;
  by_stage: Counts;
  signups_by_month: Counts;
  profile_completeness: { complete: number; partial: number; avg_pct: number | null };
  diagnostics_completed: number;
  organizations: Counts;
  proposals: Counts;
  opportunities: {
    published: number;
    favorites: number;
    applications_by_status: Counts;
    submitted_in_period: number;
  };
  learning: {
    active_learners: number;
    lessons_completed: number;
    by_course: Record<string, { lessons: number; learners: number | null }>;
  };
  commercial: {
    requests: Counts;
    subscriptions: Counts;
    subscriptions_by_offer: Counts;
    trials: { requested: number; activated: number; expired: number; converted: number };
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
    const { data: res, error } = await context.supabase.rpc("insights_summary", {
      p_from: data.from,
      p_to: data.to,
      ...(data.region ? { p_region: data.region } : {}),
      ...(data.sector ? { p_sector: data.sector } : {}),
      ...(data.role ? { p_role: data.role } : {}),
    });
    if (error) throw new Error("Impossible de calculer les indicateurs.");
    return res as unknown as InsightsData;
  });
