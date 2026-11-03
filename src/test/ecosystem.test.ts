import { describe, expect, it } from "vitest";
import {
  PUBLIC_ORG_COLUMNS,
  canChangeOrgStatus,
  controlChecklist,
  needsReason,
  emptyOrgForm,
  orgFormSchema,
  orgPublishBlockers,
  parseDirectorySearch,
  publicOrgsOnly,
  slugify,
} from "@/lib/ecosystem";

const valid = { ...emptyOrgForm, name: "Structure test", slug: "structure-test" };

const full = {
  name: "Structure",
  description: "Fait",
  region: "Dakar",
  city: "",
  source_url: "https://exemple.sn/a-propos",
  verification_source: "Page officielle",
  verified_at: "2026-11-01",
};

describe("Annuaire : file de vérification", () => {
  it("un brouillon ne peut pas être publié directement", () => {
    expect(canChangeOrgStatus("draft", "published")).toBe(false);
    expect(canChangeOrgStatus("draft", "pending_review")).toBe(true);
  });
  it("la publication passe obligatoirement par Vérifiée", () => {
    expect(canChangeOrgStatus("pending_review", "published")).toBe(false);
    expect(canChangeOrgStatus("verified", "published")).toBe(true);
  });
  it("une fiche archivée ne peut pas être republiée directement", () =>
    expect(canChangeOrgStatus("archived", "published")).toBe(false));
  it("demander une correction exige un motif", () => {
    expect(needsReason("pending_review", "draft")).toBe(true);
    expect(needsReason("published", "draft")).toBe(false);
  });
  it("contrôle complet requis : source URL, date non future, lieu", () => {
    expect(orgPublishBlockers(full)).toEqual([]);
    expect(orgPublishBlockers({ ...full, source_url: null })).toHaveLength(1);
    expect(orgPublishBlockers({ ...full, region: "", city: "" })).toHaveLength(1);
    expect(
      controlChecklist({ ...full, verified_at: "2099-01-01" }, "2026-11-03").find(
        (c) => c.key === "date",
      )?.ok,
    ).toBe(false);
    expect(
      controlChecklist({ ...full, source_url: "javascript:alert(1)" }).find(
        (c) => c.key === "source_url",
      )?.ok,
    ).toBe(false);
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
    for (const c of [
      "email",
      "phone",
      "contact",
      "created_by",
      "internal_notes",
      "review_reason",
      "validated",
    ])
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
