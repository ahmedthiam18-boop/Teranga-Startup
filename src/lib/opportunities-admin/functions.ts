import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { canChangeStatus, opportunityFormSchema, publishBlockers, type OpportunityStatus } from "./schema";

type Ctx = { supabase: any; userId: string };

async function assertAdmin(context: Ctx) {
  const { data, error } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  if (error || !data) throw new Error("Accès réservé aux administrateurs.");
}

export const listAdminOpportunities = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { data, error } = await context.supabase
      .from("opportunities")
      .select("*, opportunity_criteria(id, label, position)")
      .order("updated_at", { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []).map((o) => ({
      ...o,
      opportunity_criteria: [...(o.opportunity_criteria ?? [])].sort((a, b) => a.position - b.position),
    }));
  });

const saveSchema = z.object({ id: z.string().uuid().optional(), form: opportunityFormSchema });

export const saveOpportunity = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => saveSchema.parse(input))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { criteria, ...f } = data.form;
    const row = {
      title: f.title, organization: f.organization, type: f.type, sector: f.sector, region: f.region, summary: f.summary,
      amount_text: f.amount_text || null, deadline: f.deadline || null, official_url: f.official_url || null,
      source: f.source, verified_at: f.verified_at ? `${f.verified_at}T12:00:00Z` : null,
    };
    const db = context.supabase;
    // New opportunities are always drafts; status only changes through setOpportunityStatus.
    const result = data.id
      ? await db.from("opportunities").update(row).eq("id", data.id).select("id").single()
      : await db.from("opportunities").insert({ ...row, status: "draft" }).select("id").single();
    if (result.error) throw new Error(result.error.message);
    const id = result.data.id as string;
    const del = await db.from("opportunity_criteria").delete().eq("opportunity_id", id);
    if (del.error) throw new Error(del.error.message);
    if (criteria.length) {
      const ins = await db.from("opportunity_criteria").insert(criteria.map((label, position) => ({ opportunity_id: id, label, position })));
      if (ins.error) throw new Error(ins.error.message);
    }
    return id;
  });

const statusSchema = z.object({ id: z.string().uuid(), status: z.enum(["draft", "published", "archived"]) });

export const setOpportunityStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => statusSchema.parse(input))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const db = context.supabase;
    const current = await db.from("opportunities").select("status, source, verified_at, summary").eq("id", data.id).single();
    if (current.error) throw new Error(current.error.message);
    if (!canChangeStatus(current.data.status as OpportunityStatus, data.status)) throw new Error("Changement de statut non autorisé.");
    if (data.status === "published") {
      const issues = publishBlockers(current.data);
      if (issues.length) throw new Error(`Publication impossible : ${issues.join(", ")}.`);
    }
    const up = await db.from("opportunities").update({ status: data.status }).eq("id", data.id);
    if (up.error) throw new Error(up.error.message);
    return null;
  });
