import { z } from "zod";

export const NOTIFICATION_FILTERS = [
  { value: "all", label: "Toutes" },
  { value: "application", label: "Candidatures" },
  { value: "opportunity", label: "Opportunités" },
  { value: "deadline", label: "Échéances" },
] as const;
export type NotificationFilter = (typeof NOTIFICATION_FILTERS)[number]["value"];
export type NotificationCategory = Exclude<NotificationFilter, "all">;

export type NotificationRow = {
  id: string;
  category: string;
  title: string;
  message: string;
  link: string;
  read_at: string | null;
  created_at: string;
};

export const filterSchema = z.enum(["all", "application", "opportunity", "deadline"]).catch("all");
export const markSchema = z.object({ ids: z.array(z.string().uuid()).min(1).max(200) });

export function filterNotifications<T extends { category: string }>(
  rows: T[],
  f: NotificationFilter,
) {
  return f === "all" ? rows : rows.filter((r) => r.category === f);
}
export const unreadCount = (rows: { read_at: string | null }[]) =>
  rows.filter((r) => !r.read_at).length;

/** Mirrors the SQL reminder tiers: one reminder per tier (J-14, J-7, J-1), none outside 0–14 days. */
export function deadlineTier(deadline: string, today: string): 1 | 7 | 14 | null {
  const days = Math.round((Date.parse(deadline) - Date.parse(today)) / 86_400_000);
  if (Number.isNaN(days) || days < 0 || days > 14) return null;
  return days <= 1 ? 1 : days <= 7 ? 7 : 14;
}

export const REMINDER_APPLICATION_STATUSES = ["draft", "submitted", "under_review"] as const;

/** Mirrors the SQL deadline selection: one reminder per opportunity and tier, never once accepted. */
export function deadlineReminderKeys(
  opps: { id: string; deadline: string | null; status: string }[],
  favorites: string[],
  applications: { opportunity_id: string; status: string }[],
  today: string,
): string[] {
  const keys = new Set<string>();
  for (const o of opps) {
    if (o.status !== "published" || !o.deadline) continue;
    const apps = applications.filter((a) => a.opportunity_id === o.id);
    if (apps.some((a) => a.status === "accepted")) continue;
    const active = apps.some((a) =>
      (REMINDER_APPLICATION_STATUSES as readonly string[]).includes(a.status),
    );
    if (!active && !favorites.includes(o.id)) continue;
    const tier = deadlineTier(o.deadline, today);
    if (tier) keys.add(`deadline:${o.id}:${tier}`);
  }
  return [...keys];
}

/** Only internal paths are followed; anything else is rendered as plain text. */
export function safeInternalLink(link: string) {
  const m = /^\/(mes-candidatures|opportunites)\/([0-9a-f-]{36})$/i.exec(link);
  if (!m?.[1] || !m[2]) return null;
  return { kind: m[1] as "mes-candidatures" | "opportunites", id: m[2] };
}
