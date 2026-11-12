import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { proposalSchema, decisionSchema } from "./schema";

export const getGrowth = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: admin, error: roleError } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (roleError || !admin) throw new Error("Accès réservé aux administrateurs.");
    const db = context.supabase;
    const results = await Promise.all([
      db.from("growth_tasks").select("*").order("created_at", { ascending: false }),
      db.from("growth_calendar_items").select("*").order("planned_at"),
      db.from("growth_approvals").select("*").order("created_at", { ascending: false }),
      db.from("growth_audit_logs").select("*").order("created_at", { ascending: false }).limit(100),
      db.from("growth_metrics").select("*").order("measured_at", { ascending: false }),
      db.from("growth_settings").select("*").maybeSingle(),
      db.from("growth_integrations").select("*"),
      db.rpc("growth_platform_counts"),
    ]);
    const failed = results.find((r: { error: { message: string } | null }) => r.error);
    if (failed?.error) throw new Error(failed.error.message);
    return {
      tasks: results[0].data ?? [],
      calendar: results[1].data ?? [],
      approvals: results[2].data ?? [],
      audit: results[3].data ?? [],
      metrics: results[4].data ?? [],
      settings: results[5].data,
      integrations: results[6].data ?? [],
      counts: results[7].data,
      aiConfigured: Boolean(process.env["LOVABLE_API_KEY"]),
    };
  });

const actionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("save"),
    id: z.string().uuid().optional(),
    proposal: proposalSchema,
    revision: z.number().int().positive().optional(),
  }),
  z.object({ action: z.literal("submit"), id: z.string().uuid() }),
  z.object({ action: z.literal("decide"), ...decisionSchema.innerType().shape }),
  z.object({
    action: z.literal("review"),
    ...decisionSchema.innerType().shape,
    revision: z.number().int().positive(),
  }),
  z.object({ action: z.literal("pause"), paused: z.boolean(), confirmation: z.literal(true) }),
  z.object({ action: z.literal("schedule"), id: z.string().uuid(), date: z.string().datetime() }),
  z.object({
    action: z.literal("metric"),
    name: z.string().trim().min(2).max(200),
    value: z.number().nonnegative(),
    classification: z.enum(["real", "estimate", "goal"]),
    source: z.string().trim().min(2).max(500),
    channel: z.string().min(2).max(100),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  }),
  z.object({
    action: z.literal("settings"),
    tone: z.string().min(2).max(500),
    audiences: z.string().min(2).max(2000),
    objectives: z.string().min(2).max(4000),
  }),
]);
export type GrowthAction = z.infer<typeof actionSchema>;
export const growthAction = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => actionSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { data: admin, error } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (error || admin !== true) throw new Error("Accès réservé aux administrateurs.");
    const db = context.supabase;
    if (data.action === "save") {
      const result = await db.rpc("save_growth_proposal", {
        // Generated RPC types omit PostgreSQL argument nullability; null means create.
        p_id: (data.id ?? null) as unknown as string,
        p_form: data.proposal,
        ...(data.revision ? { p_revision: data.revision } : {}),
      });
      if (result.error) throw new Error(result.error.message);
      return result.data;
    }
    if (data.action === "pause") {
      const current = await db.from("growth_settings").select("ai_pause_reason").maybeSingle();
      if (current.error) throw new Error(current.error.message);
      if (
        !data.paused &&
        current.data?.ai_pause_reason &&
        current.data.ai_pause_reason !== "Pause manuelle du CEO"
      )
        throw new Error(
          "Pause fournisseur : accès ou crédits à rétablir avant reprise. Aucune nouvelle tentative automatique.",
        );
      const result = await db.from("growth_settings").upsert({
        id: "brand",
        ai_pause_reason: data.paused ? "Pause manuelle du CEO" : null,
        updated_by: context.userId,
      });
      if (result.error) throw new Error(result.error.message);
    } else if (data.action === "decide" || data.action === "review") {
      const d = decisionSchema.parse(data);
      if (data.action !== "review")
        throw new Error("Rechargez la proposition : une révision explicite est requise.");
      const result = await db.rpc("review_growth_revision", {
        p_task_id: d.id,
        p_revision: data.revision,
        p_decision: d.decision,
        p_comment: d.comment,
      });
      if (result.error) throw new Error(result.error.message);
    } else if (data.action === "submit") {
      const result = await db
        .from("growth_tasks")
        .update({ status: "pending" })
        .eq("id", data.id)
        .select()
        .single();
      if (result.error) throw new Error(result.error.message);
    } else if (data.action === "schedule") {
      const result = await db
        .from("growth_calendar_items")
        .upsert({ task_id: data.id, planned_at: data.date }, { onConflict: "task_id" });
      if (result.error) throw new Error(result.error.message);
    } else if (data.action === "metric") {
      const result = await db.from("growth_metrics").insert({
        name: data.name,
        value: data.value,
        classification: data.classification,
        source: data.source,
        channel: data.channel,
        measured_at: data.date,
      });
      if (result.error) throw new Error(result.error.message);
    } else {
      const result = await db.from("growth_settings").upsert({
        id: "brand",
        tone: data.tone,
        audiences: data.audiences,
        objectives: data.objectives,
        updated_by: context.userId,
        updated_at: new Date().toISOString(),
      });
      if (result.error) throw new Error(result.error.message);
    }
    return null;
  });
