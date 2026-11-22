import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { proposalSchema, decisionSchema, channels } from "./schema";
import { approvedForTransfer, draftFromTask, transferText } from "./acquisition";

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
  z.object({ action: z.literal("duplicate"), id: z.string().uuid() }),
  z.object({
    action: z.literal("manual-publication"),
    id: z.string().uuid(),
    revision: z.number().int().positive(),
    confirmation: z.literal(true),
    note: z.string().trim().min(3).max(1000),
  }),
  z.object({
    action: z.literal("acquisition-settings"),
    value_prop: z.string().trim().min(3).max(4000),
    cta_label: z.string().trim().min(3).max(200),
    cta_base_url: z
      .string()
      .max(2000)
      .refine((v) => {
        if (!v) return true;
        try {
          const u = new URL(v);
          return u.protocol === "https:" && !u.username && !u.password;
        } catch {
          return false;
        }
      }),
    weekly_target: z.literal(6),
  }),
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
    task_id: z.string().uuid().optional(),
    metric_kind: z.enum(["reach", "interactions", "clicks", "registrations", "other"]).optional(),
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
    if (data.action === "duplicate") {
      const source = await db.from("growth_tasks").select("*").eq("id", data.id).single();
      if (source.error) throw new Error(source.error.message);
      const result = await db.rpc("save_growth_proposal", {
        p_id: null as unknown as string,
        p_form: draftFromTask(source.data),
      });
      if (result.error) throw new Error(result.error.message);
      return result.data;
    }
    if (data.action === "manual-publication") {
      const result = await db.rpc("confirm_growth_manual_publication", {
        p_task_id: data.id,
        p_revision: data.revision,
        p_note: data.note,
      });
      if (result.error) throw new Error(result.error.message);
      return null;
    }
    if (data.action === "acquisition-settings") {
      const result = await db
        .from("growth_settings")
        .upsert({
          id: "brand",
          acquisition_value_prop: data.value_prop,
          cta_label: data.cta_label,
          cta_base_url: data.cta_base_url || null,
          weekly_target: 6,
          updated_by: context.userId,
          updated_at: new Date().toISOString(),
        });
      if (result.error) throw new Error(result.error.message);
      return null;
    }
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
      if (current.data?.ai_pause_reason && current.data.ai_pause_reason !== "Pause manuelle du CEO")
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
      if (data.task_id) {
        const task = await db
          .from("growth_tasks")
          .select("channel,manual_published_at")
          .eq("id", data.task_id)
          .single();
        if (task.error || !task.data?.manual_published_at || task.data.channel !== data.channel)
          throw new Error("Mesure liée : choisissez un contenu déclaré publié sur ce canal.");
      }
      if (
        !Number.isFinite(Date.parse(data.date)) ||
        new Date(data.date).toISOString().slice(0, 10) !== data.date ||
        data.date > new Date().toISOString().slice(0, 10)
      )
        throw new Error("Date de mesure invalide.");
      const result = await db.from("growth_metrics").insert({
        name: data.name,
        value: data.value,
        classification: data.classification,
        source: data.source,
        channel: data.channel,
        measured_at: data.date,
        task_id: data.task_id ?? null,
        metric_kind: data.metric_kind ?? "other",
        data_origin: "manual",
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

/** Fresh server-side approval check; never transfers a client-supplied body. */
export const getGrowthApprovedText = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z.object({ id: z.string().uuid(), revision: z.number().int().positive() }).parse(input),
  )
  .handler(async ({ data, context }) => {
    const role = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (role.error || role.data !== true) throw new Error("Accès réservé aux administrateurs.");
    const result = await context.supabase
      .from("growth_tasks")
      .select("*")
      .eq("id", data.id)
      .single();
    if (result.error) throw new Error(result.error.message);
    if (result.data.revision !== data.revision || !approvedForTransfer(result.data))
      throw new Error("Approbation actuelle requise : rechargez le contenu.");
    return { text: transferText(result.data) };
  });
