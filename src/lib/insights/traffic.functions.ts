import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export const trafficSchema = z.discriminatedUnion("metric", [
  z.object({ metric: z.literal("page_views") }).strict(),
  z.object({ metric: z.literal("opportunity_views"), opportunity: z.string().uuid() }).strict(),
]);

// Only a fixed counter can be written. No caller-supplied date, value or identity.
export const recordTraffic = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => trafficSchema.parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.rpc("record_insights_view", {
      p_metric: data.metric,
      ...(data.metric === "opportunity_views" ? { p_opportunity: data.opportunity } : {}),
    });
    if (error) throw new Error("Mesure temporairement indisponible.");
    return { recorded: true };
  });
