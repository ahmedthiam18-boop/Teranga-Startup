import { describe, expect, it } from "vitest";
import {
  courseSeven,
  courseSevenProgress,
  courseSevenQuiz,
  courseSevenResult,
  salesRate,
  salesAverage,
  salesContribution,
} from "@/lib/academy-seven";
import { courseOne } from "@/lib/academy-one";
import { courseTwo } from "@/lib/academy";
import { courseThree } from "@/lib/academy-three";
import { courseFour } from "@/lib/academy-four";
import { courseFive } from "@/lib/academy-five";
import { courseSix } from "@/lib/academy-six";
import { COURSE_SLUGS, mergeProgress, progressInput } from "@/lib/learning-progress";
const ids = courseSeven.modules.flatMap((m) => m.lessons.map((l) => l.id));
const answers = (count: number) =>
  Object.fromEntries(
    courseSevenQuiz.map((q, i) => [
      q.id,
      i < count ? q.correct : (q.correct + 1) % q.choices.length,
    ]),
  );
describe("Formation 7 — règles pédagogiques et progression", () => {
  it("possède six modules et douze leçons uniques", () => {
    expect(courseSeven.modules).toHaveLength(6);
    expect(new Set(courseSeven.modules.map((m) => m.id)).size).toBe(6);
    expect(ids).toHaveLength(12);
    expect(new Set(ids).size).toBe(12);
    expect(courseSevenProgress(ids)).toEqual({ done: 12, total: 12, percent: 100, modulesDone: 6 });
  });
  it("ignore les doublons et leçons inconnues", () => {
    expect(courseSevenProgress([ids[0] ?? "", ids[0] ?? "", "unknown"])).toEqual({
      done: 1,
      total: 12,
      percent: 8,
      modulesDone: 0,
    });
    expect(mergeProgress(ids, ids.slice(0, 2), ["unknown"], ids.slice(0, 1))).toEqual(
      ids.slice(0, 2),
    );
    expect(courseSevenProgress(ids.slice(0, 2)).modulesDone).toBe(1);
  });
  it("conserve les six formations précédentes sans collision de leçons", () => {
    const earlier = [courseOne, courseTwo, courseThree, courseFour, courseFive, courseSix];
    expect(earlier.map((c) => c.modules.flatMap((m) => m.lessons).length)).toEqual([
      10, 12, 12, 12, 12, 12,
    ]);
    const old = earlier.flatMap((c) => c.modules.flatMap((m) => m.lessons.map((l) => l.id)));
    expect(ids.filter((id) => old.includes(id))).toEqual([]);
    const previousSlugs = COURSE_SLUGS.slice(0, 7);
    expect(previousSlugs).toEqual([
      "de-lidee-au-projet-entrepreneurial",
      "creer-formaliser-entreprise-senegal",
      "etude-de-marche-strategie-commerciale",
      "business-plan-previsionnel-financier",
      "rechercher-financement-preparer-dossier",
      "marketing-digital-reseaux-sociaux",
      "developper-ventes-negocier-fideliser-clients",
    ]);
    expect(new Set(previousSlugs).size).toBe(7);
  });
  it("accepte le nouveau slug dans le mécanisme existant", () => {
    expect(
      progressInput.safeParse({
        courseSlug: "developper-ventes-negocier-fideliser-clients",
        lessonId: "vente-etapes",
      }).success,
    ).toBe(true);
    for (const courseSlug of COURSE_SLUGS)
      expect(progressInput.safeParse({ courseSlug, lessonId: "vente-etapes" }).success).toBe(true);
    expect(
      progressInput.safeParse({ courseSlug: "unknown", lessonId: "vente-etapes" }).success,
    ).toBe(false);
  });
  it("refuse une identité utilisateur fournie dans la progression", () => {
    expect(
      progressInput.safeParse({
        courseSlug: "developper-ventes-negocier-fideliser-clients",
        lessonId: "vente-etapes",
        userId: "other",
      }).success,
    ).toBe(false);
  });
  it("corrige dix questions distinctes et exige une réponse valide à chacune", () => {
    expect(courseSevenQuiz).toHaveLength(10);
    expect(new Set(courseSevenQuiz.map((q) => q.id)).size).toBe(10);
    expect(courseSevenResult(answers(10))).toMatchObject({
      correct: 10,
      complete: true,
      passed: true,
    });
    expect(courseSevenResult({})).toMatchObject({ answered: 0, complete: false, passed: false });
    expect(
      courseSevenResult(Object.fromEntries(courseSevenQuiz.map((q) => [q.id, 99]))),
    ).toMatchObject({ answered: 0, passed: false });
  });
  it("applique le seuil existant de 70 pour cent", () => {
    expect(courseSevenResult(answers(7)).passed).toBe(true);
    expect(courseSevenResult(answers(6)).passed).toBe(false);
  });
  it("calcule la contribution fictive et ne la confond pas avec le prix", () => {
    expect(salesContribution(5000, 3000)).toBe(2000);
    expect(salesContribution(4500, 3000)).toBe(1500);
    expect(salesRate(500, 2000)).toBe(25);
    expect(salesRate(500, 5000)).toBe(10);
  });
  it("calcule la transformation sur les décisions connues", () => expect(salesRate(4, 8)).toBe(50));
  it("calcule le panier fictif des commandes confirmées", () =>
    expect(salesAverage(80000, 4)).toBe(20000));
  it("calcule le réachat d’une cohorte fictive", () => expect(salesRate(3, 10)).toBe(30));
  it("ne calcule pas de ratios avec une base nulle", () => {
    expect(salesRate(0, 0)).toBeNull();
    expect(salesAverage(0, 0)).toBeNull();
  });
});
