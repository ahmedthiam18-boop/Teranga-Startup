import { describe, expect, it } from "vitest";
import { adminCanReview, candidateCanTransition, isRealOpportunityId } from "@/lib/opportunities";

describe("Opportunités réelles vs démo", () => {
  it("rejette les fiches démo", () =>
    expect(isRealOpportunityId("demo-fonds-agritech")).toBe(false));
  it("accepte un identifiant de base", () =>
    expect(isRealOpportunityId("5aeb1e52-1062-448c-848b-62fd45327484")).toBe(true));
});

describe("Transitions candidat", () => {
  it("peut soumettre un brouillon", () =>
    expect(candidateCanTransition("draft", "submitted")).toBe(true));
  it("ne peut pas s'auto-approuver", () => {
    for (const s of ["accepted", "rejected", "under_review"] as const)
      expect(candidateCanTransition("submitted", s)).toBe(false);
  });
  it("peut retirer une candidature soumise", () =>
    expect(candidateCanTransition("submitted", "withdrawn")).toBe(true));
});

describe("Décisions admin", () => {
  it("refus sans motif interdit", () =>
    expect(adminCanReview("submitted", "rejected", "")).toBe(false));
  it("pas de décision sur un brouillon", () =>
    expect(adminCanReview("draft", "accepted")).toBe(false));
  it("accepte une candidature à l'étude", () =>
    expect(adminCanReview("under_review", "accepted")).toBe(true));
});
