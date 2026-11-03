import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { markSchema, type NotificationRow } from "./notifications";

const COLS = "id,category,title,message,link,read_at,created_at";

/** Refreshes computed alerts for the caller (idempotent), then returns their own notifications. */
export const getMyNotifications = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const sync = await context.supabase.rpc("sync_my_notifications");
    const rows = await context.supabase
      .from("notifications")
      .select(COLS)
      .eq("user_id", context.userId)
      .order("created_at", { ascending: false })
      .limit(200)
      .returns<NotificationRow[]>();
    if (rows.error) throw new Error("Impossible de charger vos notifications.");
    return { items: rows.data, syncFailed: !!sync.error };
  });

export const getMyUnreadCount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const r = await context.supabase
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .eq("user_id", context.userId)
      .is("read_at", null);
    if (r.error) throw new Error("Compteur indisponible.");
    return r.count ?? 0;
  });

export const markNotificationsRead = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => markSchema.parse(input))
  .handler(async ({ context, data }) => {
    const r = await context.supabase
      .from("notifications")
      .update({ read_at: new Date().toISOString() })
      .eq("user_id", context.userId)
      .in("id", data.ids)
      .is("read_at", null);
    if (r.error) throw new Error("Impossible de marquer comme lu.");
    return { ok: true };
  });

export const markAllNotificationsRead = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const r = await context.supabase
      .from("notifications")
      .update({ read_at: new Date().toISOString() })
      .eq("user_id", context.userId)
      .is("read_at", null);
    if (r.error) throw new Error("Impossible de tout marquer comme lu.");
    return { ok: true };
  });
