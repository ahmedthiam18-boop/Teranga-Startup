import { describe, expect, it } from "vitest";
import {
  launchOffers,
  mergeOffers,
  requestSchema,
  subscriptionSchema,
  saveSchema,
} from "@/lib/commercial/model";

describe("Politique commerciale — catalogue unique", () => {
  it.each([
    ["pro-essentiel", 15000, "mois"],
    ["pro-business", 35000, "mois"],
    ["pro-reseau", 75000, "mois"],
    ["invest", 25000, "mois"],
    ["invest-pro", 75000, "mois"],
    ["institution", 150000, "mois"],
    ["visibilite-evenement", 25000, "prestation"],
    ["visibilite-programme", 75000, "prestation"],
    ["visibilite-complete", 150000, "prestation"],
    ["partenariat-annuel", null, "an"],
  ])("préserve %s à %s FCFA / %s", (key, price, period) => {
    expect(launchOffers.find((o) => o.key === key)).toMatchObject({ price, period });
  });
  it("rend administrables les dix valeurs par défaut sans doublon", () => {
    const rows = mergeOffers([], false);
    expect(rows).toHaveLength(10);
    expect(new Set(rows.map((o) => o.key)).size).toBe(10);
  });
  it("une désactivation persistée supprime aussi la valeur par défaut publique", () => {
    const offer = launchOffers[0];
    if (!offer) throw new Error("Offre absente");
    const overrides = [{ ...offer, active: false, price: 17000 }];
    expect(mergeOffers(overrides).some((o) => o.key === offer.key)).toBe(false);
    expect(mergeOffers(overrides, false).find((o) => o.key === offer.key)).toMatchObject({
      price: 17000,
      active: false,
    });
  });
  it("l’ordre persisté remplace celui du modèle", () => {
    const offer = launchOffers[0];
    if (!offer) throw new Error("Offre absente");
    expect(mergeOffers([{ ...offer, position: 100 }]).at(-1)?.key).toBe(offer.key);
  });
});
const request = {
  offer_key: "pro-essentiel",
  kind: "devis",
  organization: "Organisation",
  contact_name: "Contact",
  email: "contact@example.test",
  message: "",
  consent: true,
  website: "",
};
const subscription = {
  organization: "Organisation",
  offer_key: "pro-essentiel",
  status: "actif",
  start_date: "2026-11-15",
  end_date: "",
  notes: "Validation manuelle",
  confirm_activation: true,
};
describe("Demandes et activations manuelles — validation", () => {
  it("exige consentement, adresse valide et champs bornés", () => {
    expect(requestSchema.safeParse(request).success).toBe(true);
    expect(requestSchema.safeParse({ ...request, consent: false }).success).toBe(false);
    expect(requestSchema.safeParse({ ...request, email: "invalid" }).success).toBe(false);
    expect(requestSchema.safeParse({ ...request, message: "x".repeat(2001) }).success).toBe(false);
    expect(requestSchema.safeParse({ ...request, website: "robot" }).success).toBe(false);
  });
  it("exige une confirmation explicite pour Actif", () => {
    expect(subscriptionSchema.safeParse(subscription).success).toBe(true);
    expect(
      subscriptionSchema.safeParse({ ...subscription, confirm_activation: false }).success,
    ).toBe(false);
  });
  it("exige date de début et justification pour Actif", () => {
    expect(subscriptionSchema.safeParse({ ...subscription, start_date: "" }).success).toBe(false);
    expect(subscriptionSchema.safeParse({ ...subscription, notes: "" }).success).toBe(false);
  });
  it("refuse une fin antérieure au début", () =>
    expect(subscriptionSchema.safeParse({ ...subscription, end_date: "2026-11-14" }).success).toBe(
      false,
    ));
  it("refuse les statuts arbitraires", () =>
    expect(
      saveSchema.safeParse({ entity: "subscription", form: { ...subscription, status: "paid" } })
        .success,
    ).toBe(false));
  it.each(["2026-02-30", "2026-13-01", "2026-00-10", "2026-11-31"])(
    "refuse une date impossible %s avant la commande serveur",
    (date) => {
      expect(subscriptionSchema.safeParse({ ...subscription, start_date: date }).success).toBe(
        false,
      );
      expect(subscriptionSchema.safeParse({ ...subscription, end_date: date }).success).toBe(false);
    },
  );
  it("accepte le jour bissextile valide et refuse celui d’une année ordinaire", () => {
    expect(
      subscriptionSchema.safeParse({ ...subscription, start_date: "2028-02-29" }).success,
    ).toBe(true);
    expect(
      subscriptionSchema.safeParse({ ...subscription, start_date: "2027-02-29" }).success,
    ).toBe(false);
  });
  it.each(["nouvelle", "contactee", "en_cours", "cloturee"])(
    "accepte uniquement les statuts de demande prévus : %s",
    (status) => {
      expect(
        saveSchema.safeParse({
          entity: "request",
          id: "00000000-0000-4000-8000-000000000001",
          form: { status, notes: "" },
        }).success,
      ).toBe(true);
    },
  );
  it("refuse un statut de demande inconnu et les notes trop longues", () => {
    const input = {
      entity: "request",
      id: "00000000-0000-4000-8000-000000000001",
      form: { status: "paid", notes: "" },
    };
    expect(saveSchema.safeParse(input).success).toBe(false);
    expect(
      saveSchema.safeParse({ ...input, form: { status: "nouvelle", notes: "x".repeat(3001) } })
        .success,
    ).toBe(false);
  });
});
