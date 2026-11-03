import { describe, expect, it } from "vitest";
import {
  countApplicationsByStatus,
  diagnosticSummary,
  greetingName,
  profileCompletion,
} from "@/lib/dashboard";

describe("Tableau de bord : candidatures", () => {
  it("état vide : tous les statuts à zéro", () =>
    expect(Object.values(countApplicationsByStatus([]))).toEqual([0, 0, 0, 0, 0, 0]));
  it("compte par statut et ignore les statuts inconnus", () => {
    const c = countApplicationsByStatus([
      { status: "draft" },
      { status: "submitted" },
      { status: "submitted" },
      { status: "bogus" },
    ]);
    expect(c.draft).toBe(1);
    expect(c.submitted).toBe(2);
    expect(c.accepted).toBe(0);
  });
});

describe("Tableau de bord : accueil et profil", () => {
  it("n'invente pas de prénom", () => {
    expect(greetingName("")).toBeNull();
    expect(greetingName(null)).toBeNull();
    expect(greetingName("  Awa Diop ")).toBe("Awa");
  });
  it("profil vide : 0/3 et éléments manquants listés", () => {
    const p = profileCompletion({ full_name: "", phone: null }, null);
    expect(p.done).toBe(0);
    expect(p.missing).toEqual(["Nom complet", "Téléphone", "Profil entrepreneurial"]);
  });
  it("profil complet", () =>
    expect(
      profileCompletion(
        { full_name: "Awa Diop", phone: "+221771234567" },
        { sector: "Agri", region: "Dakar" },
      ).complete,
    ).toBe(true));
});

describe("Tableau de bord : diagnostic", () => {
  it("aucun diagnostic", () => expect(diagnosticSummary(null).state).toBe("none"));
  it("brouillon sans niveau", () =>
    expect(diagnosticSummary({ status: "draft", answers: {} })).toEqual({
      state: "draft",
      level: null,
    }));
  it("terminé avec niveau", () =>
    expect(diagnosticSummary({ status: "completed", answers: { stage: "idee" } }).level).toBe(
      "Exploration",
    ));
});
