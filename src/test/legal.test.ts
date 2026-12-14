import { describe, expect, it } from "vitest";
import { LEGAL_DOCS, LEGAL_SETTINGS, cguAcceptance, type LegalDocKey } from "@/lib/legal/config";
import { legalPlainText, legalTodos } from "@/lib/legal/content";
import { DIAGNOSTIC_REPORT_OFFER, formatFcfa } from "@/lib/diagnostic-offer";

const DOCS = Object.keys(LEGAL_DOCS) as LegalDocKey[];

describe("legal documents", () => {
  it("never mention registration, NINEA, RCCM or a constituted company", () => {
    const banned =
      /ninea|rccm|immatricul|registre du commerce|soci[ée]t[ée]|sarl|suarl|agr[ée]ment|formalisation|si[èe]ge social/i;
    for (const d of DOCS) expect(legalPlainText(d)).not.toMatch(banned);
  });

  it("publish no invented contact: no email, phone number or DPO", () => {
    for (const d of DOCS) {
      const t = legalPlainText(d);
      expect(t).not.toMatch(/[\w.-]+@[\w-]+\.\w+/);
      expect(t).not.toMatch(/\+221|\bDPO\b|délégué à la protection/i);
    }
  });

  it("show unset owner settings as gaps instead of made-up terms", () => {
    expect(Object.values(LEGAL_SETTINGS).every((v) => v === null)).toBe(true);
    const cgv = legalTodos("cgv").join(" ");
    expect(cgv).toMatch(/Moyens de paiement/);
    expect(cgv).toMatch(/remboursement/);
    expect(cgv).toMatch(/résiliation/);
    expect(legalTodos("privacy").join(" ")).toMatch(/Durées de conservation/);
    expect(legalTodos("privacy").join(" ")).toMatch(/Adresse de contact/);
  });

  it("CGV quote only the configured diagnostic price and state that no payment is taken", () => {
    const t = legalPlainText("cgv");
    expect(t).toContain(formatFcfa(DIAGNOSTIC_REPORT_OFFER.priceFcfa));
    const amounts = t.match(/\d[\d ]*FCFA/g) ?? [];
    expect(amounts).toEqual([formatFcfa(DIAGNOSTIC_REPORT_OFFER.priceFcfa)]);
    expect(t).toMatch(/aucun paiement en ligne n’est encaissé/);
    expect(t).not.toMatch(/Wave|Orange Money|carte bancaire/i);
  });

  it("promise neither funding nor a diagnostic result", () => {
    expect(legalPlainText("cgu")).toMatch(/ne garantit ni l’obtention d’un financement/);
    expect(legalPlainText("cgv")).toMatch(/ne garantit ni un financement/);
  });

  it("records the accepted CGU version and date at sign-up", () => {
    const at = new Date("2026-12-14T20:48:00.000Z");
    expect(cguAcceptance(at)).toEqual({
      cgu_version: LEGAL_DOCS.cgu.version,
      cgu_accepted_at: "2026-12-14T20:48:00.000Z",
    });
  });

  it("keeps stable URLs", () => {
    expect(DOCS.map((d) => LEGAL_DOCS[d].path)).toEqual(["/cgu", "/confidentialite", "/cgv"]);
  });
});
