import { describe, expect, it } from "vitest";
import {
  courseEight,
  courseEightProgress,
  courseEightQuiz,
  courseEightResult,
  operationsRate,
  operationsStock,
  operationsLoad,
} from "@/lib/academy-eight";
import { courseOne } from "@/lib/academy-one";
import { courseTwo } from "@/lib/academy";
import { courseThree } from "@/lib/academy-three";
import { courseFour } from "@/lib/academy-four";
import { courseFive } from "@/lib/academy-five";
import { courseSix } from "@/lib/academy-six";
import { courseSeven } from "@/lib/academy-seven";
import { COURSE_SLUGS, mergeProgress, progressInput } from "@/lib/learning-progress";
const ids = courseEight.modules.flatMap((m) => m.lessons.map((l) => l.id));
const answers = (count: number) =>
  Object.fromEntries(
    courseEightQuiz.map((q, i) => [
      q.id,
      i < count ? q.correct : (q.correct + 1) % q.choices.length,
    ]),
  );
describe("Formation 8 — règles pédagogiques et progression", () => {
  it("compte six modules et douze leçons distinctes", () => {
    expect(courseEight.modules).toHaveLength(6);
    expect(new Set(courseEight.modules.map((m) => m.id)).size).toBe(6);
    expect(ids).toHaveLength(12);
    expect(new Set(ids).size).toBe(12);
    expect(courseEightProgress(ids)).toEqual({ done: 12, total: 12, percent: 100, modulesDone: 6 });
  });
  it("ignore les doublons et identifiants inconnus", () => {
    expect(courseEightProgress([ids[0] ?? "", ids[0] ?? "", "unknown"])).toEqual({
      done: 1,
      total: 12,
      percent: 8,
      modulesDone: 0,
    });
    expect(courseEightProgress(ids.slice(0, 2)).modulesDone).toBe(1);
    expect(mergeProgress(ids, ids.slice(0, 2), ["unknown"], ids.slice(0, 1))).toEqual(
      ids.slice(0, 2),
    );
  });
  it("préserve les sept parcours sans collision de leçons ou de slugs", () => {
    const old = [courseOne, courseTwo, courseThree, courseFour, courseFive, courseSix, courseSeven];
    expect(old.map((c) => c.modules.flatMap((m) => m.lessons).length)).toEqual([
      10, 12, 12, 12, 12, 12, 12,
    ]);
    const oldIds = old.flatMap((c) => c.modules.flatMap((m) => m.lessons.map((l) => l.id)));
    expect(ids.filter((id) => oldIds.includes(id))).toEqual([]);
    expect(COURSE_SLUGS.slice(0, 8)).toEqual([
      "de-lidee-au-projet-entrepreneurial",
      "creer-formaliser-entreprise-senegal",
      "etude-de-marche-strategie-commerciale",
      "business-plan-previsionnel-financier",
      "rechercher-financement-preparer-dossier",
      "marketing-digital-reseaux-sociaux",
      "developper-ventes-negocier-fideliser-clients",
      "gerer-entreprise-quotidien-organisation-pilotage",
    ]);
    expect(new Set(COURSE_SLUGS).size).toBe(COURSE_SLUGS.length);
  });
  it("accepte le huitième slug dans la progression existante", () => {
    expect(
      progressInput.safeParse({
        courseSlug: "gerer-entreprise-quotidien-organisation-pilotage",
        lessonId: "gestion-carte",
      }).success,
    ).toBe(true);
    for (const courseSlug of COURSE_SLUGS)
      expect(progressInput.safeParse({ courseSlug, lessonId: "gestion-carte" }).success).toBe(true);
    expect(
      progressInput.safeParse({ courseSlug: "unknown", lessonId: "gestion-carte" }).success,
    ).toBe(false);
  });
  it("refuse une identité fournie par le demandeur", () =>
    expect(
      progressInput.safeParse({
        courseSlug: "gerer-entreprise-quotidien-organisation-pilotage",
        lessonId: "gestion-carte",
        userId: "other",
      }).success,
    ).toBe(false));
  it("corrige dix questions uniques et exige toutes les réponses valides", () => {
    expect(courseEightQuiz).toHaveLength(10);
    expect(new Set(courseEightQuiz.map((q) => q.id)).size).toBe(10);
    expect(courseEightResult(answers(10))).toMatchObject({
      correct: 10,
      complete: true,
      passed: true,
    });
    expect(courseEightResult({})).toMatchObject({ answered: 0, passed: false });
    expect(
      courseEightResult(Object.fromEntries(courseEightQuiz.map((q) => [q.id, 99]))),
    ).toMatchObject({ answered: 0, passed: false });
  });
  it("applique le seuil de 70 pour cent", () => {
    expect(courseEightResult(answers(7)).passed).toBe(true);
    expect(courseEightResult(answers(6)).passed).toBe(false);
  });
  it("calcule la surcharge fictive sans supprimer la contrainte", () => {
    expect(operationsLoad([90, 90, 90, 90], 300)).toEqual({ load: 360, overload: 60 });
    expect(operationsLoad([240, 90], 300)).toEqual({ load: 330, overload: 30 });
    expect(operationsLoad([240], 300).overload).toBe(0);
  });
  it("calcule le stock puis sépare réservation et écart physique", () => {
    const stock = operationsStock(20, 15, 18, 2);
    expect(stock).toBe(15);
    expect(stock - 5).toBe(10);
    expect(14 - stock).toBe(-1);
  });
  it("calcule la réalisation du plan fictif", () => expect(operationsRate(8, 10)).toBe(80));
  it("calcule la conformité au premier passage", () => expect(operationsRate(17, 20)).toBe(85));
  it("garde toutes les remises dues dans le dénominateur", () =>
    expect(operationsRate(9, 10)).toBe(90));
  it("exprime une baisse des reprises en points et non en causalité", () => {
    expect(operationsRate(4, 20)).toBe(20);
    expect(operationsRate(2, 20)).toBe(10);
    expect((operationsRate(4, 20) ?? 0) - (operationsRate(2, 20) ?? 0)).toBe(10);
  });
  it("ne calcule pas un indicateur sans base", () => expect(operationsRate(0, 0)).toBeNull());
});
