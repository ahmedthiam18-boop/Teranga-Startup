import { describe, expect, it } from "vitest";
import {
  countLabel,
  defaultRange,
  growthPct,
  insightsFilterSchema,
  SMALL_GROUP,
  toCsv,
} from "@/lib/insights/model";
import {
  entrepreneurProfileSchema,
  entrepreneurRow,
  publicEntrepreneurView,
} from "@/lib/entrepreneur-profiles";

describe("INSIGHTS — règles de confidentialité et cohérence", () => {
  it("masquage des groupes strictement inférieurs à trois", () => {
    expect(SMALL_GROUP).toBe(3);
    expect(countLabel(null)).toBe("< 3");
    expect(countLabel(0)).toBe("0");
    expect(countLabel(3)).toBe("3");
  });
  it("ne calcule pas de croissance à partir de valeurs masquées", () => {
    expect(growthPct(null, 3)).toBeNull();
    expect(growthPct(3, null)).toBeNull();
    expect(growthPct(3, 0)).toBeNull();
    expect(growthPct(6, 3)).toBe(100);
  });
  it("borne et valide les périodes et types de compte", () => {
    expect(insightsFilterSchema.safeParse({ from: "2026-02-30", to: "2026-03-01" }).success).toBe(
      false,
    );
    expect(insightsFilterSchema.safeParse({ from: "2020-01-01", to: "2026-01-01" }).success).toBe(
      false,
    );
    expect(
      insightsFilterSchema.safeParse({ from: "2026-11-01", to: "2026-11-19", role: "admin" })
        .success,
    ).toBe(false);
    expect(defaultRange(new Date("2026-11-19T00:00:00Z"))).toEqual({
      from: "2026-10-21",
      to: "2026-11-19",
    });
  });
  it("CSV Excel neutralise les formules et échappe les séparateurs", () => {
    const csv = toCsv([
      {
        section: "Entrepreneurs",
        indicateur: "=1+1",
        valeur: "< 3",
        fiabilite: "B",
        source: 'profil;"déclaré"',
      },
    ]);
    expect(csv.startsWith("\uFEFF")).toBe(true);
    expect(csv).toContain("'=1+1");
    expect(csv).toContain('"profil;""déclaré"""');
  });
  it("département et commune facultatifs, bornés et jamais ajoutés à la projection publique", () => {
    const profile = {
      sector: "Artisanat",
      stage: "idee" as const,
      region: "Dakar",
      description: "",
      website: "",
      isPublic: false,
    };
    expect(entrepreneurProfileSchema.safeParse(profile).success).toBe(true);
    expect(
      entrepreneurProfileSchema.safeParse({ ...profile, department: "x".repeat(81) }).success,
    ).toBe(false);
    const row = entrepreneurRow("owner", { ...profile, department: " Dakar ", commune: " Yoff " });
    expect(row.department).toBe("Dakar");
    expect(row.commune).toBe("Yoff");
    expect(publicEntrepreneurView({ ...row, is_public: true })).not.toHaveProperty("department");
    expect(publicEntrepreneurView({ ...row, is_public: true })).not.toHaveProperty("commune");
  });
  it("un ancien formulaire n’efface pas la géographie enregistrée", () => {
    const oldForm = entrepreneurProfileSchema.parse({
      sector: "Artisanat",
      stage: "idee",
      region: "Dakar",
      description: "",
      website: "",
      isPublic: false,
    });
    const row = entrepreneurRow("owner", oldForm);
    expect(row).not.toHaveProperty("department");
    expect(row).not.toHaveProperty("commune");
    expect({ department: "Dakar", commune: "Yoff", ...row }).toMatchObject({
      department: "Dakar",
      commune: "Yoff",
    });
    expect(entrepreneurRow("owner", { ...oldForm, department: "", commune: "" })).toMatchObject({
      department: "",
      commune: "",
    });
  });
});
