import { describe, expect, it } from "vitest";
import { canTransition, decisionSchema, proposalSchema } from "@/lib/growth/schema";

describe("Growth human control", () => {
  it("never permits external execution", () => {
    for (const status of ["draft", "pending", "approved", "rejected"])
      expect(canTransition(status, "executed", true)).toBe(false);
  });
  it("requires an explicit decision to approve a pending draft", () => {
    expect(canTransition("pending", "approved")).toBe(false);
    expect(canTransition("pending", "approved", true)).toBe(true);
    expect(canTransition("draft", "approved", true)).toBe(false);
  });
  it("requires a reason for rejection or correction", () => {
    const id = "00000000-0000-4000-8000-000000000001";
    expect(decisionSchema.safeParse({ id, decision: "rejected", comment: "" }).success).toBe(false);
    expect(
      decisionSchema.safeParse({ id, decision: "correction", comment: "Préciser le public" })
        .success,
    ).toBe(true);
  });
  it("does not accept unconfigured social channels", () => {
    expect(
      proposalSchema.safeParse({
        title: "Proposition",
        task_type: "Contenu",
        objective: "Informer",
        audience: "Startups",
        channel: "TikTok",
        tone: "Humain",
      }).success,
    ).toBe(false);
  });
});
