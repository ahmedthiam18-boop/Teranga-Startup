import { describe, expect, it } from "vitest";
import {
  courseNine,
  courseNineProgress,
  courseNineQuiz,
  courseNineResult,
} from "@/lib/academy-nine";
import { courseOne } from "@/lib/academy-one";
import { courseTwo } from "@/lib/academy";
import { courseThree } from "@/lib/academy-three";
import { courseFour } from "@/lib/academy-four";
import { courseFive } from "@/lib/academy-five";
import { courseSix } from "@/lib/academy-six";
import { courseSeven } from "@/lib/academy-seven";
import { courseEight } from "@/lib/academy-eight";
import { COURSE_SLUGS, mergeProgress, progressInput } from "@/lib/learning-progress";
const ids = courseNine.modules.flatMap((m) => m.lessons.map((l) => l.id));
const answers = (count: number) =>
  Object.fromEntries(
    courseNineQuiz.map((q, i) => [
      q.id,
      i < count ? q.correct : (q.correct + 1) % q.choices.length,
    ]),
  );
describe("Formation 9 — règles pédagogiques et progression", () => {
  it("compte six modules et douze leçons distinctes", () => {
    expect(courseNine.modules).toHaveLength(6);
    expect(new Set(courseNine.modules.map((m) => m.id)).size).toBe(6);
    expect(courseNine.modules.map((m) => m.lessons.length)).toEqual([2, 2, 2, 2, 2, 2]);
    expect(ids).toHaveLength(12);
    expect(new Set(ids).size).toBe(12);
    expect(courseNineProgress(ids)).toEqual({ done: 12, total: 12, percent: 100, modulesDone: 6 });
  });
  it("ignore doublons et identifiants inconnus", () => {
    expect(courseNineProgress([ids[0] ?? "", ids[0] ?? "", "unknown"])).toEqual({
      done: 1,
      total: 12,
      percent: 8,
      modulesDone: 0,
    });
    expect(mergeProgress(ids, ids.slice(0, 2), ["unknown"], ids.slice(0, 1))).toEqual(
      ids.slice(0, 2),
    );
  });
  it("ne valide un module que lorsque ses deux leçons sont terminées", () => {
    expect(courseNineProgress(ids.slice(0, 1)).modulesDone).toBe(0);
    expect(courseNineProgress(ids.slice(0, 2)).modulesDone).toBe(1);
  });
  it("préserve les huit parcours sans collision de leçons", () => {
    const old = [
      courseOne,
      courseTwo,
      courseThree,
      courseFour,
      courseFive,
      courseSix,
      courseSeven,
      courseEight,
    ];
    expect(old.map((c) => c.modules.flatMap((m) => m.lessons).length)).toEqual([
      10, 12, 12, 12, 12, 12, 12, 12,
    ]);
    const oldIds = old.flatMap((c) => c.modules.flatMap((m) => m.lessons.map((l) => l.id)));
    expect(ids.filter((id) => oldIds.includes(id))).toEqual([]);
    expect(COURSE_SLUGS.slice(0, 9)).toEqual([
      "de-lidee-au-projet-entrepreneurial",
      "creer-formaliser-entreprise-senegal",
      "etude-de-marche-strategie-commerciale",
      "business-plan-previsionnel-financier",
      "rechercher-financement-preparer-dossier",
      "marketing-digital-reseaux-sociaux",
      "developper-ventes-negocier-fideliser-clients",
      "gerer-entreprise-quotidien-organisation-pilotage",
      "recruter-manager-developper-equipe",
    ]);
    expect(new Set(COURSE_SLUGS).size).toBe(COURSE_SLUGS.length);
  });
  it("accepte le neuvième slug et tous les précédents", () => {
    expect(
      progressInput.safeParse({
        courseSlug: "recruter-manager-developper-equipe",
        lessonId: "equipe-diagnostic",
      }).success,
    ).toBe(true);
    for (const courseSlug of COURSE_SLUGS)
      expect(progressInput.safeParse({ courseSlug, lessonId: "equipe-diagnostic" }).success).toBe(
        true,
      );
    expect(
      progressInput.safeParse({ courseSlug: "unknown", lessonId: "equipe-diagnostic" }).success,
    ).toBe(false);
  });
  it("refuse une identité fournie par le demandeur", () =>
    expect(
      progressInput.safeParse({
        courseSlug: "recruter-manager-developper-equipe",
        lessonId: "equipe-diagnostic",
        userId: "other",
      }).success,
    ).toBe(false));
  it("corrige dix questions uniques et refuse les réponses absentes ou invalides", () => {
    expect(courseNineQuiz).toHaveLength(10);
    expect(new Set(courseNineQuiz.map((q) => q.id)).size).toBe(10);
    expect(courseNineResult(answers(10))).toMatchObject({
      correct: 10,
      complete: true,
      passed: true,
    });
    expect(courseNineResult({})).toMatchObject({ answered: 0, passed: false });
    expect(
      courseNineResult(Object.fromEntries(courseNineQuiz.map((q) => [q.id, 99]))),
    ).toMatchObject({ answered: 0, passed: false });
  });
  it("réussit exactement à 70 pour cent", () =>
    expect(courseNineResult(answers(7))).toMatchObject({ correct: 7, passed: true }));
  it("échoue à 60 pour cent", () =>
    expect(courseNineResult(answers(6))).toMatchObject({ correct: 6, passed: false }));
  it("ne réussit pas avec sept bonnes réponses et trois absentes", () => {
    const partial = Object.fromEntries(courseNineQuiz.slice(0, 7).map((q) => [q.id, q.correct]));
    expect(courseNineResult(partial)).toMatchObject({ correct: 7, complete: false, passed: false });
  });
});
