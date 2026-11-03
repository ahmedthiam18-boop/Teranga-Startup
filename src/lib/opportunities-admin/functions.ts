import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  opportunityFormSchema,
} from "./schema";

type Ctx = { supabase: SupabaseClient<Database>; userId: string };

export function friendlyStatusError(message: string) {
  return /Publication impossible|non autorisé|introuvable|repassez-la en brouillon/.test(message)
    ? message
    : "Changement de statut impossible. Réessayez.";
}

async function assertAdmin(context: Ctx) {
  const { data, error } = await context.supabase.rpc("has_role", {
    _user_id: context.userId,
    _role: "admin",
  });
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
      opportunity_criteria: [...(o.opportunity_criteria ?? [])].sort(
        (a, b) => a.position - b.position,
      ),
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
      title: f.title,
      organization: f.organization,
      type: f.type,
      sector: f.sector,
      region: f.region,
      summary: f.summary,
      amount_text: f.amount_text || null,
      deadline: f.deadline || null,
      official_url: f.official_url || null,
      source: f.source,
      verified_at: f.verified_at ? `${f.verified_at}T12:00:00Z` : null,
    };
    const db = context.supabase;
    // One invoker transaction saves both the opportunity and its ordered criteria.
    // Generated RPC types omit SQL's nullable uuid argument; null means create.
    const args = {
      p_id: data.id ?? null,
      p_form: { ...row, criteria },
    } as Database["public"]["Functions"]["save_admin_opportunity"]["Args"];
    const result = await db.rpc("save_admin_opportunity", args);
    if (result.error) throw new Error(result.error.message);
    return result.data;
  });

const statusSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["draft", "published", "archived"]),
});

export const setOpportunityStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => statusSchema.parse(input))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    // Role, row lock, transition and publication invariant run in one database transaction.
    const res = await context.supabase.rpc("set_opportunity_status", {
      p_id: data.id,
      p_to: data.status,
    });
    if (res.error) throw new Error(friendlyStatusError(res.error.message));
    return null;
  });
