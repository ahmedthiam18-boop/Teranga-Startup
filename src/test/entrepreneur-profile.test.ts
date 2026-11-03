import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import {
  entrepreneurProfileSchema,
  entrepreneurRow,
  publicEntrepreneurView,
} from "@/lib/entrepreneur-profiles";

const ok = {
  sector: "Agritech",
  stage: "idee" as const,
  region: "Thiès",
  description: "",
  website: "",
  isPublic: false,
};
const sql = readFileSync(
  "drizzle/migrations/" +
    readdirSync("drizzle/migrations").find((f) => f.includes("entrepreneur_profiles"))!,
  "utf8",
);

describe("profil entrepreneurial", () => {
  it("valide les champs", () => {
    expect(entrepreneurProfileSchema.safeParse(ok).success).toBe(true);
    expect(entrepreneurProfileSchema.safeParse({ ...ok, sector: "" }).success).toBe(false);
    expect(entrepreneurProfileSchema.safeParse({ ...ok, stage: "admin" }).success).toBe(false);
    expect(
      entrepreneurProfileSchema.safeParse({ ...ok, website: "javascript:alert(1)" }).success,
    ).toBe(false);
    expect(
      entrepreneurProfileSchema.safeParse({ ...ok, description: "x".repeat(1001) }).success,
    ).toBe(false);
  });
  it("user_id vient de la session et privé par défaut", () => {
    const row = entrepreneurRow("uid-session", { ...ok, user_id: "autre" } as never);
    expect(row.user_id).toBe("uid-session");
    expect(row.is_public).toBe(false);
    expect(row.website).toBeNull();
  });
  it("projection publique : rien si privé, jamais de coordonnées", () => {
    const row = {
      user_id: "u",
      email: "a@b.sn",
      phone: "77",
      sector: "Agritech",
      stage: "idee",
      region: "Thiès",
      description: "d",
      website: null,
      is_public: false,
    };
    expect(publicEntrepreneurView(row)).toBeNull();
    const pub = publicEntrepreneurView({ ...row, is_public: true })!;
    expect(Object.keys(pub).sort()).toEqual([
      "description",
      "region",
      "sector",
      "stage",
      "website",
    ]);
  });
  it("RLS : propriétaire uniquement, anon limité aux profils publics et aux colonnes prévues", () => {
    expect(sql).toMatch(/ENABLE ROW LEVEL SECURITY/);
    expect(sql).toMatch(/is_public boolean NOT NULL DEFAULT false/);
    expect(sql).toMatch(/TO anon USING \(is_public = true\)/);
    expect(sql).toMatch(
      /GRANT SELECT \(sector, stage, region, description, website\) ON public\.entrepreneur_profiles TO anon/,
    );
    expect(sql).not.toMatch(/GRANT SELECT ON public\.entrepreneur_profiles TO anon/);
    const fix = readFileSync(
      "drizzle/migrations/" +
        readdirSync("drizzle/migrations").find((f) => f.includes("restrict_anon"))!,
      "utf8",
    );
    expect(fix).toMatch(/REVOKE ALL ON public\.entrepreneur_profiles FROM anon/);
    expect((sql.match(/user_id = auth\.uid\(\)/g) ?? []).length).toBeGreaterThanOrEqual(5);
  });
});
