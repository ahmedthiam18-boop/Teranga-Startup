import { describe, expect, it } from "vitest";
import {
  dueTrialAlerts,
  isTrialEligible,
  launchOffers,
  trialActionSchema,
  trialDaysLeft,
  trialEnd,
  trialRequestSchema,
} from "@/lib/commercial/model";

const offer = (k: string) => launchOffers.find((o) => o.key === k)!;
describe("essai 30 jours", () => {
  it("dure 30 jours à partir de l'activation", () => {
    expect(trialEnd(new Date("2026-11-01T10:00:00Z")).toISOString()).toBe(
      "2026-12-01T10:00:00.000Z",
    );
  });
  it("alertes J-7, J-3, J-1", () => {
    const now = new Date("2026-11-01T00:00:00Z");
    expect(dueTrialAlerts("2026-11-10T00:00:00Z", now)).toEqual([]);
    expect(dueTrialAlerts("2026-11-07T00:00:00Z", now)).toEqual([7]);
    expect(dueTrialAlerts("2026-11-03T00:00:00Z", now)).toEqual([7, 3]);
    expect(dueTrialAlerts("2026-11-01T12:00:00Z", now)).toEqual([7, 3, 1]);
    expect(dueTrialAlerts("2026-10-31T00:00:00Z", now)).toEqual([]);
    expect(trialDaysLeft("2026-10-31T00:00:00Z", now)).toBe(0);
  });
  it("seules les offres PRO et INVEST sont éligibles", () => {
    for (const k of ["pro-essentiel", "pro-business", "pro-reseau", "invest", "invest-pro"])
      expect(isTrialEligible(offer(k))).toBe(true);
    for (const k of ["institution", "visibilite-evenement", "partenariat-annuel"])
      expect(isTrialEligible(offer(k))).toBe(false);
    expect(isTrialEligible({ ...offer("invest"), active: false })).toBe(false);
  });
  it("demande exige choix explicite et consentement", () => {
    expect(trialRequestSchema.safeParse({ offer_key: "invest", consent: true }).success).toBe(true);
    expect(trialRequestSchema.safeParse({ offer_key: "invest", consent: false }).success).toBe(
      false,
    );
    expect(trialRequestSchema.safeParse({ offer_key: "free", consent: true }).success).toBe(false);
    expect(
      trialRequestSchema.safeParse({ offer_key: "invest", consent: true, user_id: "x" }).data,
    ).not.toHaveProperty("user_id");
  });
  it("action admin exige confirmation et note", () => {
    const id = "00000000-0000-4000-8000-000000000000";
    expect(
      trialActionSchema.safeParse({ id, action: "activer", note: "ok", confirm: true }).success,
    ).toBe(false);
    expect(
      trialActionSchema.safeParse({ id, action: "activer", note: "Validé CEO", confirm: false })
        .success,
    ).toBe(false);
    expect(
      trialActionSchema.safeParse({ id, action: "activer", note: "Validé CEO", confirm: true })
        .success,
    ).toBe(true);
  });
});
