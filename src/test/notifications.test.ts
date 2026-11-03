import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import {
  deadlineTier,
  filterNotifications,
  filterSchema,
  markSchema,
  safeInternalLink,
  unreadCount,
} from "@/lib/notifications";

const rows = [
  { category: "application", read_at: null },
  { category: "deadline", read_at: "2026-11-01" },
  { category: "opportunity", read_at: null },
];
const ID = "11111111-1111-4111-8111-111111111111";

describe("Notifications : filtres et compteur", () => {
  it("Toutes / par catégorie", () => {
    expect(filterNotifications(rows, "all")).toHaveLength(3);
    expect(filterNotifications(rows, "deadline")).toHaveLength(1);
  });
  it("état vide", () => expect(filterNotifications([], "application")).toEqual([]));
  it("non lues", () => expect(unreadCount(rows)).toBe(2));
  it("filtre inconnu → Toutes", () => expect(filterSchema.parse("x")).toBe("all"));
  it("marquer comme lu exige des identifiants valides", () => {
    expect(markSchema.safeParse({ ids: [] }).success).toBe(false);
    expect(markSchema.safeParse({ ids: ["abc"] }).success).toBe(false);
  });
});

describe("Notifications : rappels d'échéance déterministes", () => {
  it("paliers J-14, J-7, J-1", () => {
    expect(deadlineTier("2026-11-17", "2026-11-03")).toBe(14);
    expect(deadlineTier("2026-11-10", "2026-11-03")).toBe(7);
    expect(deadlineTier("2026-11-04", "2026-11-03")).toBe(1);
    expect(deadlineTier("2026-11-03", "2026-11-03")).toBe(1);
  });
  it("aucun rappel au-delà de 14 jours ni après la date", () => {
    expect(deadlineTier("2026-11-18", "2026-11-03")).toBeNull();
    expect(deadlineTier("2026-11-02", "2026-11-03")).toBeNull();
  });
});

describe("Notifications : liens et sécurité", () => {
  it("liens internes uniquement", () => {
    expect(safeInternalLink(`/opportunites/${ID}`)).toEqual({ kind: "opportunites", id: ID });
    expect(safeInternalLink("https://evil.example")).toBeNull();
    expect(safeInternalLink("/admin")).toBeNull();
  });
  it("migration : lecture/marquage propriétaire, aucune création par l'utilisateur", () => {
    const sql = readFileSync("drizzle/migrations/0015_notifications.sql", "utf8");
    expect(sql).toContain("GRANT UPDATE (read_at) ON public.notifications TO authenticated");
    expect(sql).not.toMatch(/GRANT[^;]*INSERT[^;]*notifications TO authenticated/);
    expect(sql).toContain("USING (user_id = auth.uid())");
    expect(sql).toContain("UNIQUE (user_id, dedupe_key)");
  });
});
