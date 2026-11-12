import { describe, expect, it } from "vitest";
import {
  canReviewProposal,
  emptyProposal,
  proposalDecisionSchema,
  proposalSchema,
  requireProposalAdmin,
} from "@/lib/ecosystem-proposals";

const valid = {
  ...emptyProposal,
  name: "Structure X",
  city: "Dakar",
  region: "Dakar",
  website: "https://exemple.sn",
  description: "Accompagne les porteurs de projet au Sénégal.",
  source_url: "https://exemple.sn/a-propos",
};
const id = "00000000-0000-4000-8000-000000000001";

describe("propositions publiques d'annuaire", () => {
  it("accepte une proposition complète", () =>
    expect(proposalSchema.safeParse(valid).success).toBe(true));
  it("refuse le HTML", () =>
    expect(proposalSchema.safeParse({ ...valid, name: "<script>x</script>" }).success).toBe(false));
  it("refuse une URL non http(s) ou avec identifiants", () => {
    expect(proposalSchema.safeParse({ ...valid, website: "javascript:alert(1)" }).success).toBe(
      false,
    );
    expect(
      proposalSchema.safeParse({ ...valid, source_url: "https://user:pw@exemple.sn" }).success,
    ).toBe(false);
  });
  it("refuse une description de moins de 20 caractères", () =>
    expect(proposalSchema.safeParse({ ...valid, description: "court" }).success).toBe(false));
  it("refuse les champs supplémentaires (pas de statut imposé)", () =>
    expect(proposalSchema.safeParse({ ...valid, status: "published" }).success).toBe(false));
  it("exige un motif pour un rejet", () => {
    expect(proposalDecisionSchema.safeParse({ id, decision: "rejected", note: "" }).success).toBe(
      false,
    );
    expect(
      proposalDecisionSchema.safeParse({ id, decision: "rejected", note: "Doublon" }).success,
    ).toBe(true);
    expect(proposalDecisionSchema.safeParse({ id, decision: "approved", note: "" }).success).toBe(
      true,
    );
  });
  it("n'accepte aucune décision de publication directe", () =>
    expect(proposalDecisionSchema.safeParse({ id, decision: "published", note: "" }).success).toBe(
      false,
    ));
  it("seule une proposition en attente est examinable", () => {
    expect(canReviewProposal("pending")).toBe(true);
    expect(canReviewProposal("approved")).toBe(false);
    expect(canReviewProposal("rejected")).toBe(false);
  });
  it("refuse un non-admin", async () => {
    await expect(
      requireProposalAdmin(async () => ({ data: false, error: null }), id),
    ).rejects.toThrow();
    await expect(
      requireProposalAdmin(async () => ({ data: true, error: null }), id),
    ).resolves.toBeUndefined();
  });
});
