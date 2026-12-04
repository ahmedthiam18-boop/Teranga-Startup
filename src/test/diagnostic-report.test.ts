import { describe, expect, it, vi } from "vitest";
import type { Answers } from "@/lib/diagnostic";
import { buildPreview } from "@/lib/diagnostic-report";
import { assembleReportResponse, buildFullReport } from "@/lib/diagnostic-report.server";
import { DIAGNOSTIC_REPORT_OFFER, formatFcfa, hasConfirmedAccess } from "@/lib/diagnostic-offer";

const a: Answers = {
  sector: "Agritech", region: "Thiès", stage: "idee", teamSize: "solo", teamSkills: "non",
  fullTime: "non", customers: "hypothese", paying: "aucun", competition: "non",
  revenueModel: "aucun", formalized: "non", needs: ["financement"],
};
const matches = { opportunities: [{ id: "o1", title: "Appel", reasons: ["x"] }], organizations: [] };
const base = (over: Partial<Parameters<typeof assembleReportResponse>[0]> = {}) => ({
  diag: { answers: a, status: "completed" },
  parse: (v: unknown) => v as Answers,
  hasAccess: async () => false,
  loadMatches: vi.fn(async () => matches),
  ...over,
});

describe("Diagnostic : offre", () => {
  it("prix central 1 500 FCFA et paiement non ouvert", () => {
    expect(DIAGNOSTIC_REPORT_OFFER.priceFcfa).toBe(1500);
    expect(DIAGNOSTIC_REPORT_OFFER.onlinePaymentAvailable).toBe(false);
    expect(formatFcfa(1500)).toBe("1 500 FCFA");
  });
  it("seul un droit payé ET confirmé donne accès", () => {
    const k = DIAGNOSTIC_REPORT_OFFER.productKey;
    expect(hasConfirmedAccess([])).toBe(false);
    expect(hasConfirmedAccess([{ status: "pending", product_key: k, confirmed_at: "2026-01-01" }])).toBe(false);
    expect(hasConfirmedAccess([{ status: "paid", product_key: k, confirmed_at: null }])).toBe(false);
    expect(hasConfirmedAccess([{ status: "paid", product_key: "autre", confirmed_at: "x" }])).toBe(false);
    expect(hasConfirmedAccess([{ status: "paid", product_key: k, confirmed_at: "x" }])).toBe(true);
  });
});

describe("Diagnostic : aperçu gratuit", () => {
  it("limite forces et priorités à deux", () => {
    const p = buildPreview(a);
    expect(p.level).toBe("Exploration");
    expect(p.priorities).toHaveLength(2);
    expect(p.strengths.length).toBeLessThanOrEqual(2);
  });
  it("sans droit : aucune donnée payante ni chargement des correspondances", async () => {
    const input = base();
    const r = await assembleReportResponse(input);
    expect(r.state).toBe("preview");
    expect(r).toMatchObject({ full: null });
    const json = JSON.stringify(r);
    for (const k of ["roadmap", "risks", "courses", "opportunities", "recommendations", "analysis"])
      expect(json).not.toContain(`"${k}"`);
    expect(input.loadMatches).not.toHaveBeenCalled();
  });
  it("diagnostic non terminé : rien", async () => {
    expect(await assembleReportResponse(base({ diag: { answers: a, status: "draft" } }))).toEqual({ state: "incomplete" });
    expect(await assembleReportResponse(base({ diag: null }))).toEqual({ state: "incomplete" });
  });
  it("erreur de vérification d'accès : refus, pas d'accès par défaut", async () => {
    await expect(assembleReportResponse(base({ hasAccess: async () => { throw new Error("x"); } }))).rejects.toThrow();
  });
});

describe("Diagnostic : rapport complet", () => {
  it("accessible après confirmation serveur, avec correspondances réelles seulement", async () => {
    const r = await assembleReportResponse(base({ hasAccess: async () => true }));
    expect(r.state).toBe("full");
    if (r.state !== "full") return;
    expect(r.full.opportunities).toEqual(matches.opportunities);
    expect(r.full.organizations).toEqual([]);
    expect(r.full.roadmap.map((x) => x.horizon)).toEqual(["30 jours", "60 jours", "90 jours"]);
  });
  it("contenu : dimensions, risques, formations existantes", () => {
    const f = buildFullReport(a);
    expect(f.dimensions).toHaveLength(4);
    expect(f.risks.some((x) => x.includes("À vérifier"))).toBe(true);
    expect(f.courses.length).toBeGreaterThan(0);
    for (const c of f.courses) expect(c.to).toMatch(/^\/formations\/[a-z-]+$/);
    expect(f.priorities.length).toBeGreaterThan(4);
  });
});
