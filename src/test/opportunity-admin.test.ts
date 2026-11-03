import { friendlyStatusError } from "@/lib/opportunities-admin/functions";
import { describe, expect, it } from "vitest";
import {
  canChangeStatus,
  emptyOpportunityForm,
  opportunityFormSchema,
  publishBlockers,
} from "@/lib/opportunities-admin/schema";

const valid = {
  ...emptyOpportunityForm,
  title: "Programme test",
  organization: "Org",
  summary: "Un résumé suffisamment long.",
  source: "Site officiel",
};

describe("Formulaire opportunité", () => {
  it("refuse les dates normalisées hors calendrier", () =>
    expect(opportunityFormSchema.safeParse({ ...valid, deadline: "2026-02-30" }).success).toBe(
      false,
    ));
  it("accepte un formulaire complet", () =>
    expect(opportunityFormSchema.safeParse(valid).success).toBe(true));
  it("refuse un lien non http(s)", () =>
    expect(
      opportunityFormSchema.safeParse({ ...valid, official_url: "javascript:alert(1)" }).success,
    ).toBe(false));
  it("refuse un titre trop court", () =>
    expect(opportunityFormSchema.safeParse({ ...valid, title: "ab" }).success).toBe(false));
  it("refuse une vérification dans le futur", () =>
    expect(opportunityFormSchema.safeParse({ ...valid, verified_at: "2999-01-01" }).success).toBe(
      false,
    ));
  it("exige une source", () =>
    expect(opportunityFormSchema.safeParse({ ...valid, source: "" }).success).toBe(false));
});

describe("Publication", () => {
  it("bloquée sans date de vérification", () =>
    expect(publishBlockers({ source: "x", verified_at: null, summary: "x".repeat(30) })).toContain(
      "Date de vérification manquante",
    ));
  it("brouillon → publiée autorisé ; publiée → brouillon autorisé pour modifier", () => {
    expect(canChangeStatus("draft", "published")).toBe(true);
    expect(canChangeStatus("published", "draft")).toBe(true);
  });
  it("aucune transition vers le même statut", () => {
    for (const s of ["draft", "published", "archived"] as const)
      expect(canChangeStatus(s, s)).toBe(false);
  });
  it("les erreurs base sûres sont relayées, les autres masquées", () => {
    expect(friendlyStatusError("Publication impossible : x")).toBe("Publication impossible : x");
    expect(friendlyStatusError("permission denied for table opportunities")).toBe(
      "Changement de statut impossible. Réessayez.",
    );
  });
});
