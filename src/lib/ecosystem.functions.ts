import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  DIRECTORY_PAGE_SIZE,
  PUBLIC_ORG_COLUMNS,
  ORG_STATUSES,
  orgFormSchema,
  orgRow,
  parseDirectorySearch,
  publicOrgsOnly,
  type PublicOrg,
} from "./ecosystem";

export const listDirectory = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) => parseDirectorySearch(z.record(z.unknown()).parse(input)))
  .handler(async ({ data }) => {
    const { publicClient } = await import("./public-opportunities.server");
    let query = publicClient()
      .from("ecosystem_organizations")
      .select(PUBLIC_ORG_COLUMNS, { count: "exact" })
      .eq("status", "published");
    const term = (data.q ?? "").replace(/[^\p{L}\p{N}\s-]/gu, " ").trim();
    if (term)
      query = query.or(
        ["name", "description", "city", "region"].map((f) => `${f}.ilike.%${term}%`).join(","),
      );
    if (data.category) query = query.eq("category", data.category);
    if (data.region) query = query.ilike("region", data.region.replace(/[%_\\]/g, "\\$&"));
    const start = ((data.page ?? 1) - 1) * DIRECTORY_PAGE_SIZE;
    const res = await query
      .order("name")
      .range(start, start + DIRECTORY_PAGE_SIZE - 1)
      .returns<PublicOrg[]>();
    if (res.error?.code === "PGRST103") return { items: [], total: res.count ?? 0 };
    if (res.error) throw new Error("Impossible de charger l'annuaire. Réessayez dans un instant.");
    return { items: publicOrgsOnly(res.data ?? []), total: res.count ?? 0 };
  });

export const getDirectoryEntry = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) =>
    z.object({ slug: z.string().regex(/^[a-z0-9-]{1,80}$/) }).parse(input),
  )
  .handler(async ({ data }) => {
    const { publicClient } = await import("./public-opportunities.server");
    const res = await publicClient()
      .from("ecosystem_organizations")
      .select(PUBLIC_ORG_COLUMNS)
      .eq("status", "published")
      .eq("slug", data.slug)
      .returns<PublicOrg[]>()
      .maybeSingle();
    if (res.error) throw new Error("Impossible de charger cette fiche. Réessayez dans un instant.");
    return publicOrgsOnly(res.data ? [res.data] : [])[0] ?? null;
  });

type Ctx = { supabase: SupabaseClient<Database>; userId: string };
async function assertAdmin(context: Ctx) {
  const { data, error } = await context.supabase.rpc("has_role", {
    _user_id: context.userId,
    _role: "admin",
  });
  if (error || !data) throw new Error("Accès réservé aux administrateurs.");
}
function friendly(message: string) {
  if (/duplicate key|unique/i.test(message)) return "Cet identifiant (slug) est déjà utilisé.";
  if (/repassez-la en brouillon/i.test(message)) return message;
  return "Enregistrement impossible. Vérifiez les champs et réessayez.";
}

export const listAdminOrgs = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const db = context.supabase;
    const [orgs, reviews] = await Promise.all([
      db
        .from("ecosystem_organizations")
        .select(`${PUBLIC_ORG_COLUMNS},created_at`)
        .order("updated_at", { ascending: false }),
      db.from("ecosystem_org_reviews").select("org_id,internal_notes,review_reason,validated_at"),
    ]);
    if (orgs.error || reviews.error) throw new Error("Impossible de charger les fiches.");
    const byId = new Map((reviews.data ?? []).map((r) => [r.org_id, r]));
    return (orgs.data ?? []).map((o) => {
      const r = byId.get(o.id);
      return {
        ...o,
        internal_notes: r?.internal_notes ?? "",
        review_reason: r?.review_reason ?? "",
        validated_at: r?.validated_at ?? null,
      };
    });
  });

export const listOrgEvents = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const res = await context.supabase
      .from("ecosystem_org_events")
      .select("id,from_status,to_status,note,created_at")
      .eq("org_id", data.id)
      .order("created_at", { ascending: false })
      .limit(50);
    if (res.error) throw new Error("Impossible de charger l'historique.");
    return res.data ?? [];
  });

export const saveOrg = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z
      .object({
        id: z.string().uuid().optional(),
        form: orgFormSchema,
        internal_notes: z.string().max(4000).default(""),
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const row = orgRow(data.form);
    const db = context.supabase;
    const res = data.id
      ? await db.from("ecosystem_organizations").update(row).eq("id", data.id).select("id").single()
      : await db.from("ecosystem_organizations").insert(row).select("id").single();
    if (res.error) throw new Error(friendly(res.error.message));
    const notes = await db
      .from("ecosystem_org_reviews")
      .upsert(
        { org_id: res.data.id, internal_notes: data.internal_notes },
        { onConflict: "org_id" },
      );
    if (notes.error)
      throw new Error("Fiche enregistrée, mais les notes internes n'ont pas pu l'être.");
    return res.data.id;
  });

export const transitionOrg = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z
      .object({
        id: z.string().uuid(),
        to: z.enum(ORG_STATUSES),
        note: z.string().trim().max(1000).default(""),
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    // Transition, validation and audit are written atomically by the database function.
    const res = await context.supabase.rpc("ecosystem_transition", {
      p_id: data.id,
      p_to: data.to,
      p_note: data.note,
    });
    if (res.error) {
      const m = res.error.message;
      throw new Error(
        /Contrôle incomplet|non autorisé|Motif|validation explicite|introuvable/.test(m)
          ? m
          : "Action impossible. Réessayez.",
      );
    }
    return null;
  });
