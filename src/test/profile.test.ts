import { describe, it, expect } from "vitest";
import { profileSchema, profileUpdatePayload, missingProfileFields, ROLES } from "@/lib/profiles";

describe("profil utilisateur", () => {
  it("n'envoie que nom et téléphone", () => {
    const p = profileUpdatePayload({ fullName: "  Awa Ndiaye ", phone: "+221  77 123 45 67" });
    expect(p).toEqual({ full_name: "Awa Ndiaye", phone: "+221 77 123 45 67" });
    expect(Object.keys(p).sort()).toEqual(["full_name", "phone"]);
  });
  it("téléphone vide devient null", () => {
    expect(profileUpdatePayload({ fullName: "Awa", phone: "  " }).phone).toBeNull();
  });
  it("refuse nom trop court et téléphone invalide", () => {
    expect(profileSchema.safeParse({ fullName: "A", phone: "" }).success).toBe(false);
    expect(profileSchema.safeParse({ fullName: "Awa", phone: "abc" }).success).toBe(false);
    expect(profileSchema.safeParse({ fullName: "Awa", phone: "+221 77 123 45 67" }).success).toBe(
      true,
    );
  });
  it("liste les champs manquants", () => {
    expect(missingProfileFields({ full_name: "", phone: null })).toEqual([
      "Nom complet",
      "Téléphone",
    ]);
    expect(missingProfileFields({ full_name: "Awa Ndiaye", phone: "+221771234567" })).toEqual([]);
  });
  it("admin n'est jamais un rôle sélectionnable", () => {
    expect(ROLES.map((r) => r.value)).not.toContain("admin");
  });
});
