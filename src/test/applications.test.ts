import { describe, expect, it } from "vitest";
import {
  applicationFormSchema,
  draftSchema,
  reviewSchema,
  applicationOpen,
} from "@/lib/applications";
import { candidateCanTransition, adminCanReview } from "@/lib/opportunities";

const id = "11111111-1111-4111-8111-111111111111";
const form = {
  id,
  pitch: "Projet entrepreneurial",
  criteria_answers: { [id]: true },
  submit: false,
};
describe("Application validations", () => {
  it("rejects demo opportunity identifiers", () =>
    expect(draftSchema.safeParse({ opportunityId: "demo-formation" }).success).toBe(false));
  it("allows an empty draft but requires motivation to submit", () => {
    expect(applicationFormSchema.safeParse({ ...form, pitch: "" }).success).toBe(true);
    expect(applicationFormSchema.safeParse({ ...form, pitch: " ", submit: true }).success).toBe(
      false,
    );
  });
  it("bounds motivation to 10000 characters", () =>
    expect(applicationFormSchema.safeParse({ ...form, pitch: "x".repeat(10001) }).success).toBe(
      false,
    ));
  it("rejects malformed answers and non-boolean claims", () => {
    expect(
      applicationFormSchema.safeParse({ ...form, criteria_answers: { [id]: "yes" } }).success,
    ).toBe(false);
    expect(
      applicationFormSchema.safeParse({ ...form, criteria_answers: { arbitrary: true } }).success,
    ).toBe(false);
  });
  it("rejects invented information-request statuses", () =>
    expect(
      reviewSchema.safeParse({ id, decision: "information_requested", note: "" }).success,
    ).toBe(false));
  it("requires a rejection note and bounds it to 4000", () => {
    expect(reviewSchema.safeParse({ id, decision: "rejected", note: " " }).success).toBe(false);
    expect(
      reviewSchema.safeParse({ id, decision: "accepted", note: "x".repeat(4001) }).success,
    ).toBe(false);
  });
});
describe("Opportunity availability", () => {
  it.each(["draft", "archived"])("refuses %s", (status) =>
    expect(applicationOpen(status, null, "2026-11-03")).toBe(false),
  );
  it("refuses expired opportunities and accepts deadline day", () => {
    expect(applicationOpen("published", "2026-11-02", "2026-11-03")).toBe(false);
    expect(applicationOpen("published", "2026-11-03", "2026-11-03")).toBe(true);
  });
});
describe("Explicit transitions", () => {
  it("candidates may withdraw only submitted/under-review applications", () => {
    expect(candidateCanTransition("under_review", "withdrawn")).toBe(true);
    for (const status of ["draft", "accepted", "rejected", "withdrawn"] as const)
      expect(candidateCanTransition(status, "withdrawn")).toBe(false);
  });
  it("candidates cannot select administrative statuses", () => {
    for (const status of ["accepted", "rejected", "under_review"] as const)
      expect(candidateCanTransition("draft", status)).toBe(false);
  });
  it("admin cannot reopen final decisions or review a draft", () => {
    for (const status of ["draft", "accepted", "rejected", "withdrawn"] as const)
      expect(adminCanReview(status, "accepted", "Décision")).toBe(false);
  });
});
