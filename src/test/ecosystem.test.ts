import { describe, expect, it } from "vitest";
import {
  PUBLIC_ORG_COLUMNS,
  canChangeOrgStatus,
  emptyOrgForm,
  orgFormSchema,
  orgPublishBlockers,
  parseDirectorySearch,
  publicOrgsOnly,
  slugify,
} from "@/lib/ecosystem";

const valid = { ...emptyOrgForm, name: "Structure test", slug: "structure-test" };

describe("Annuaire : statuts", () => {
  it("une fiche brouillon peut être publiée ou archivée", () => {
    expect(canChangeOrgStatus("draft", "published")).toBe(true);
    expect(canChangeOrgStatus("draft", "archived")).toBe(true);
  });
  it("une fiche archivée ne peut pas être republiée directement", () =>
    expect(canChangeOrgStatus("archived", "published")).toBe(false));
  it("publication exige description, source et date de vérification", () => {
    expect(
      orgPublishBlockers({ description: "", verification_source: "", verified_at: null }),
    ).toHaveLength(3);
    expect(
      orgPublishBlockers({
        description: "x",
        verification_source: "https://a.sn",
        verified_at: "2026-11-01",
      }),
    ).toEqual([]);
  });
});

describe("Annuaire : lecture publique", () => {
  it("ne garde que les fiches publiées et vérifiées", () => {
    const rows = [
      { status: "published", verified_at: "2026-11-01", verification_source: "s" },
      { status: "draft", verified_at: "2026-11-01", verification_source: "s" },
      { status: "archived", verified_at: "2026-11-01", verification_source: "s" },
      { status: "published", verified_at: null, verification_source: "s" },
    ];
    expect(publicOrgsOnly(rows)).toHaveLength(1);
  });
  it("les colonnes publiques n'incluent aucun contact privé ni auteur", () => {
    for (const c of ["email", "phone", "contact", "created_by"])
      expect(PUBLIC_ORG_COLUMNS).not.toContain(c);
  });
  it("filtre les catégories inconnues et borne la page", () =>
    expect(parseDirectorySearch({ category: "admin", page: "-3", q: " dakar " })).toEqual({
      q: "dakar",
    }));
});

describe("Annuaire : formulaire", () => {
  it("génère un slug sans accents", () =>
    expect(slugify("Incubateur Élan – Dakar!")).toBe("incubateur-elan-dakar"));
  it("refuse un site javascript:", () =>
    expect(orgFormSchema.safeParse({ ...valid, website: "javascript:alert(1)" }).success).toBe(
      false,
    ));
  it("refuse un logo non https", () =>
    expect(orgFormSchema.safeParse({ ...valid, logo_url: "http://a.sn/l.png" }).success).toBe(
      false,
    ));
  it("accepte une fiche minimale", () => expect(orgFormSchema.safeParse(valid).success).toBe(true));
});
