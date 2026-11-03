import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  DIRECTORY_PAGE_SIZE,
  PUBLIC_ORG_COLUMNS,
  canChangeOrgStatus,
  orgFormSchema,
  orgPublishBlockers,
  orgRow,
  parseDirectorySearch,
  publicOrgsOnly,
  type OrgStatus,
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
  if (/Publication impossible|statut non autorisé/i.test(message)) return message;
  return "Enregistrement impossible. Vérifiez les champs et réessayez.";
}

export const listAdminOrgs = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { data, error } = await context.supabase
      .from("ecosystem_organizations")
      .select(`${PUBLIC_ORG_COLUMNS},created_at`)
      .order("updated_at", { ascending: false });
    if (error) throw new Error("Impossible de charger les fiches.");
    return data ?? [];
  });

export const saveOrg = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z.object({ id: z.string().uuid().optional(), form: orgFormSchema }).parse(input),
  )
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const row = orgRow(data.form);
    const db = context.supabase.from("ecosystem_organizations");
    const res = data.id
      ? await db.update(row).eq("id", data.id).select("id").single()
      : await db.insert(row).select("id").single();
    if (res.error) throw new Error(friendly(res.error.message));
    return res.data.id;
  });

export const setOrgStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z
      .object({ id: z.string().uuid(), status: z.enum(["draft", "published", "archived"]) })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const db = context.supabase;
    const cur = await db
      .from("ecosystem_organizations")
      .select("status,description,verification_source,verified_at")
      .eq("id", data.id)
      .single();
    if (cur.error) throw new Error("Fiche introuvable.");
    if (!canChangeOrgStatus(cur.data.status as OrgStatus, data.status))
      throw new Error("Changement de statut non autorisé.");
    if (data.status === "published") {
      const issues = orgPublishBlockers(cur.data);
      if (issues.length) throw new Error(`Publication impossible : ${issues.join(", ")}.`);
    }
    // The database trigger re-checks transitions and publish requirements atomically.
    const up = await db
      .from("ecosystem_organizations")
      .update({ status: data.status })
      .eq("id", data.id);
    if (up.error) throw new Error(friendly(up.error.message));
    return null;
  });
