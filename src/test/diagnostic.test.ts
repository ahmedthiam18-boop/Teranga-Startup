import { describe, expect, it } from "vitest";
import {
  answersSchema,
  firstIncompleteStep,
  isComplete,
  matchOpportunities,
  matchOrganizations,
  maturity,
  priorities,
  stepMissing,
  type Answers,
} from "@/lib/diagnostic";

const full: Answers = {
  sector: "Agritech",
  region: "Thiès",
  stage: "lancement",
  teamSize: "2-3",
  teamSkills: "oui",
  fullTime: "oui",
  customers: "valide",
  paying: "quelques",
  competition: "oui",
  revenueModel: "defini",
  formalized: "oui",
  needs: ["financement"],
};

describe("Diagnostic : parcours", () => {
  it("un brouillon vide reprend à la première étape", () =>
    expect(firstIncompleteStep({})).toBe(0));
  it("reprend à l'étape incomplète", () =>
    expect(firstIncompleteStep({ sector: "x", region: "y", stage: "idee" })).toBe(2));
  it("besoin obligatoire", () => expect(stepMissing(5, { ...full, needs: [] })).toEqual(["needs"]));
  it("complet seulement avec toutes les réponses requises", () => {
    expect(isComplete(full)).toBe(true);
    expect(isComplete({ ...full, formalized: undefined })).toBe(false);
  });
  it("refuse des valeurs hors liste", () =>
    expect(answersSchema.safeParse({ stage: "licorne" }).success).toBe(false));
});

describe("Diagnostic : niveau expliqué", () => {
  it("projet minimal → Exploration", () =>
    expect(maturity({ stage: "idee" }).level.label).toBe("Exploration"));
  it("calcul transparent : 2+3+4+2 = 11 → Traction", () => {
    const m = maturity(full);
    expect(m.total).toBe(11);
    expect(m.max).toBe(14);
    expect(m.level.label).toBe("Traction");
  });
  it("priorités issues des réponses", () =>
    expect(priorities({ ...full, paying: "aucun" })[0]).toContain("clients payants"));
});

describe("Diagnostic : opportunités", () => {
  const base = { id: "1", title: "t", deadline: null };
  it("aucune sans besoin déclaré", () =>
    expect(
      matchOpportunities({ ...full, needs: [] }, [
        { ...base, type: "Financement", sector: "", region: "" },
      ]),
    ).toEqual([]));
  it("filtre par type de besoin, secteur et région renseignés", () => {
    const opps = [
      { ...base, id: "a", type: "Financement", sector: "Agritech", region: "Sénégal" },
      { ...base, id: "b", type: "Formation", sector: "", region: "" },
      { ...base, id: "c", type: "Financement", sector: "Santé", region: "" },
      { ...base, id: "d", type: "Concours", sector: "", region: "Dakar" },
    ];
    expect(matchOpportunities(full, opps).map((o) => o.id)).toEqual(["a"]);
  });
  it("exclut les dates limites dépassées", () =>
    expect(
      matchOpportunities(
        full,
        [{ ...base, type: "Financement", sector: "", region: "", deadline: "2020-01-01" }],
        "2026-11-03",
      ),
    ).toEqual([]));
});

describe("Diagnostic : structures de l'annuaire", () => {
  const org = (o: Partial<Parameters<typeof matchOrganizations>[1][number]>) => ({
    id: "x",
    slug: "x",
    name: "X",
    category: "investisseur",
    region: "Dakar",
    city: "Dakar",
    status: "published",
    verified_at: "2026-11-01",
    verification_source: "Site officiel",
    ...o,
  });
  it("une fiche brouillon n'est jamais retournée", () =>
    expect(matchOrganizations(full, [org({ status: "draft", verified_at: null })])).toEqual([]));
  it("une fiche publiée non vérifiée est exclue", () =>
    expect(matchOrganizations(full, [org({ verified_at: null })])).toEqual([]));
  it("une structure publiée pertinente est proposée avec une raison", () => {
    const r = matchOrganizations(full, [org({ id: "inv" })]);
    expect(r.map((o) => o.id)).toEqual(["inv"]);
    expect(r[0]?.reasons[0]).toContain("financement");
  });
  it("une catégorie ne correspondant à aucun besoin est exclue", () =>
    expect(
      matchOrganizations(full, [org({ category: "startup" }), org({ category: "incubateur" })]),
    ).toEqual([]));
  it("état vide sans besoin déclaré", () =>
    expect(matchOrganizations({ ...full, needs: [] }, [org({})])).toEqual([]));
  it("les structures de la même région passent en premier", () => {
    const r = matchOrganizations(full, [
      org({ id: "dkr", name: "A" }),
      org({ id: "ths", name: "B", city: "Thiès", region: "Thiès" }),
    ]);
    expect(r.map((o) => o.id)).toEqual(["ths", "dkr"]);
  });
});
