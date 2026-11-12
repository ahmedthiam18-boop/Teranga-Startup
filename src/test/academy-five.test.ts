import { describe, expect, it } from "vitest";
import {
  courseFive,
  courseFiveProgress,
  courseFiveQuiz,
  courseFiveResult,
  fundingGap,
} from "@/lib/academy-five";
import { courseOne } from "@/lib/academy-one";
import { courseTwo } from "@/lib/academy";
import { courseThree } from "@/lib/academy-three";
import { courseFour } from "@/lib/academy-four";
import { COURSE_SLUGS, mergeProgress, progressInput } from "@/lib/learning-progress";

const lessonIds = courseFive.modules.flatMap((module) => module.lessons.map((lesson) => lesson.id));
const correctAnswers = Object.fromEntries(courseFiveQuiz.map((q) => [q.id, q.correct]));

describe("Formation 5 — évaluation et progression", () => {
  it("calcule le complément fictif sans compter une aide non confirmée", () => {
    expect(fundingGap(900000, 300000)).toBe(600000);
    expect(fundingGap(900000, 1000000)).toBe(0);
  });

  it("enregistre les douze leçons dans six modules sans doublons", () => {
    expect(courseFive.modules).toHaveLength(6);
    expect(lessonIds).toHaveLength(12);
    expect(new Set(lessonIds).size).toBe(12);
    expect(courseFiveProgress(lessonIds)).toEqual({
      done: 12,
      total: 12,
      percent: 100,
      modulesDone: 6,
    });
  });

  it("ignore les identifiants inconnus et les doublons dans la progression", () => {
    const first = "besoin-usage";
    const second = "ressources-ecart";
    expect(courseFiveProgress([first, first, "unknown"])).toEqual({
      done: 1,
      total: 12,
      percent: 8,
      modulesDone: 0,
    });
    expect(mergeProgress(lessonIds, [first], [first, second, "unknown"])).toEqual(
      lessonIds.slice(0, 2),
    );
  });

  it("valide le nouveau slug sans retirer les quatre formations existantes", () => {
    expect(COURSE_SLUGS).toEqual(
      expect.arrayContaining([
        "de-lidee-au-projet-entrepreneurial",
        "creer-formaliser-entreprise-senegal",
        "etude-de-marche-strategie-commerciale",
        "business-plan-previsionnel-financier",
        "rechercher-financement-preparer-dossier",
      ]),
    );
    for (const courseSlug of COURSE_SLUGS) {
      expect(progressInput.safeParse({ courseSlug, lessonId: "besoin-usage" }).success).toBe(true);
    }
    expect(
      progressInput.safeParse({ courseSlug: "unknown", lessonId: "besoin-usage" }).success,
    ).toBe(false);
  });

  it("n’utilise aucun identifiant de leçon des formations 1 à 4", () => {
    const earlier = [courseOne, courseTwo, courseThree, courseFour].flatMap((c) =>
      c.modules.flatMap((m) => m.lessons.map((l) => l.id)),
    );
    expect(lessonIds.filter((id) => earlier.includes(id))).toEqual([]);
    expect(
      [courseOne, courseTwo, courseThree, courseFour].map(
        (c) => c.modules.flatMap((m) => m.lessons).length,
      ),
    ).toEqual([10, 12, 12, 12]);
  });

  it("corrige dix questions et exige une réponse valide à chacune", () => {
    expect(courseFiveQuiz).toHaveLength(10);
    expect(courseFiveResult(correctAnswers)).toMatchObject({
      correct: 10,
      complete: true,
      passed: true,
    });
    expect(courseFiveResult({})).toMatchObject({ answered: 0, complete: false, passed: false });
    expect(
      courseFiveResult(Object.fromEntries(courseFiveQuiz.map((q) => [q.id, 99]))).answered,
    ).toBe(0);
  });

  it("applique le seuil pédagogique à sept bonnes réponses sur dix", () => {
    function answers(count: number) {
      return Object.fromEntries(
        courseFiveQuiz.map((q, i) => [
          q.id,
          i < count ? q.correct : (q.correct + 1) % q.choices.length,
        ]),
      );
    }
    expect(courseFiveResult(answers(7)).passed).toBe(true);
    expect(courseFiveResult(answers(6)).passed).toBe(false);
  });
});
