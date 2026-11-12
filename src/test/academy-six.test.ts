import { describe, expect, it } from "vitest";
import {
  courseSix,
  courseSixProgress,
  courseSixQuiz,
  courseSixResult,
  digitalRate,
  digitalMediaCost,
} from "@/lib/academy-six";
import { courseOne } from "@/lib/academy-one";
import { courseTwo } from "@/lib/academy";
import { courseThree } from "@/lib/academy-three";
import { courseFour } from "@/lib/academy-four";
import { courseFive } from "@/lib/academy-five";
import { progressInput, mergeProgress } from "@/lib/learning-progress";

const ids = courseSix.modules.flatMap((m) => m.lessons.map((l) => l.id));
const answers = Object.fromEntries(courseSixQuiz.map((q) => [q.id, q.correct]));

describe("Formation 6 — règles pédagogiques et progression", () => {
  it("compte six modules et douze leçons distinctes", () => {
    expect(courseSix.modules).toHaveLength(6);
    expect(ids).toHaveLength(12);
    expect(new Set(ids).size).toBe(12);
    expect(courseSixProgress(ids)).toEqual({ done: 12, total: 12, percent: 100, modulesDone: 6 });
  });
  it("ignore les leçons inconnues et doublons", () => {
    expect(courseSixProgress(["digital-objectif", "digital-objectif", "unknown"])).toEqual({
      done: 1,
      total: 12,
      percent: 8,
      modulesDone: 0,
    });
    expect(mergeProgress(ids, ["digital-parcours"], ["digital-objectif", "unknown"])).toEqual(
      ids.slice(0, 2),
    );
  });
  it("accepte le slug de la formation 6 sans identité fournie", () => {
    expect(
      progressInput.safeParse({
        courseSlug: "marketing-digital-reseaux-sociaux",
        lessonId: "digital-objectif",
      }).success,
    ).toBe(true);
    expect(
      progressInput.safeParse({
        courseSlug: "marketing-digital-reseaux-sociaux",
        lessonId: "digital-objectif",
        userId: "other",
      }).success,
    ).toBe(false);
  });
  it("conserve les cinq cours sans réutiliser leurs identifiants", () => {
    const earlier = [courseOne, courseTwo, courseThree, courseFour, courseFive];
    expect(earlier.map((c) => c.modules.flatMap((m) => m.lessons).length)).toEqual([
      10, 12, 12, 12, 12,
    ]);
    const oldIds = earlier.flatMap((c) => c.modules.flatMap((m) => m.lessons.map((l) => l.id)));
    expect(ids.filter((id) => oldIds.includes(id))).toEqual([]);
  });
  it("corrige dix questions et exige toutes les réponses valides", () => {
    expect(courseSixQuiz).toHaveLength(10);
    expect(courseSixResult(answers)).toMatchObject({ correct: 10, complete: true, passed: true });
    expect(courseSixResult({})).toMatchObject({ complete: false, passed: false });
    expect(courseSixResult(Object.fromEntries(courseSixQuiz.map((q) => [q.id, 99]))).answered).toBe(
      0,
    );
  });
  it("applique le seuil pédagogique existant de 70 pour cent", () => {
    const response = (count: number) =>
      Object.fromEntries(
        courseSixQuiz.map((q, i) => [
          q.id,
          i < count ? q.correct : (q.correct + 1) % q.choices.length,
        ]),
      );
    expect(courseSixResult(response(7)).passed).toBe(true);
    expect(courseSixResult(response(6)).passed).toBe(false);
  });
  it("calcule l’engagement fictif avec la portée comme base", () =>
    expect(digitalRate(20, 400)).toBe(5));
  it("calcule les clics fictifs avec les impressions comme base", () =>
    expect(digitalRate(12, 600)).toBe(2));
  it("calcule la conversion des demandes fictives", () => expect(digitalRate(1, 4)).toBe(25));
  it("calcule les coûts média fictifs sans les confondre avec des tarifs", () => {
    expect(digitalMediaCost(6000, 12)).toBe(500);
    expect(digitalMediaCost(6000, 4)).toBe(1500);
    expect(digitalMediaCost(0, 4)).toBe(0);
  });
  it("ne calcule pas de ratio ou coût pour un dénominateur nul", () => {
    expect(digitalRate(0, 0)).toBeNull();
    expect(digitalMediaCost(6000, 0)).toBeNull();
  });
});
