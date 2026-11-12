import { describe, expect, it } from "vitest";
import { courseTen, courseTenProgress, courseTenQuiz, courseTenResult } from "@/lib/academy-ten";
import { courseOne } from "@/lib/academy-one";
import { courseTwo } from "@/lib/academy";
import { courseThree } from "@/lib/academy-three";
import { courseFour } from "@/lib/academy-four";
import { courseFive } from "@/lib/academy-five";
import { courseSix } from "@/lib/academy-six";
import { courseSeven } from "@/lib/academy-seven";
import { courseEight } from "@/lib/academy-eight";
import { courseNine } from "@/lib/academy-nine";
import { growthRemainingCapacity, growthFundingGap, growthRate } from "@/lib/academy-ten";
import { COURSE_SLUGS, mergeProgress, progressInput } from "@/lib/learning-progress";
const ids = courseTen.modules.flatMap((m) => m.lessons.map((l) => l.id));
const answers = (count: number) =>
  Object.fromEntries(
    courseTenQuiz.map((q, i) => [q.id, i < count ? q.correct : (q.correct + 1) % q.choices.length]),
  );
describe("Formation 10 — règles pédagogiques et progression", () => {
  it("compte six modules et douze leçons distinctes", () => {
    expect(courseTen.modules).toHaveLength(6);
    expect(new Set(courseTen.modules.map((m) => m.id)).size).toBe(6);
    expect(courseTen.modules.map((m) => m.lessons.length)).toEqual([2, 2, 2, 2, 2, 2]);
    expect(ids).toHaveLength(12);
    expect(new Set(ids).size).toBe(12);
    expect(courseTenProgress(ids)).toEqual({ done: 12, total: 12, percent: 100, modulesDone: 6 });
  });
  it("ignore doublons et identifiants inconnus", () => {
    expect(courseTenProgress([ids[0] ?? "", ids[0] ?? "", "unknown"])).toEqual({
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
    expect(courseTenProgress(ids.slice(0, 1)).modulesDone).toBe(0);
    expect(courseTenProgress(ids.slice(0, 2)).modulesDone).toBe(1);
  });
  it("préserve les neuf parcours sans collision de leçons", () => {
    const old = [
      courseOne,
      courseTwo,
      courseThree,
      courseFour,
      courseFive,
      courseSix,
      courseSeven,
      courseEight,
      courseNine,
    ];
    expect(old.map((c) => c.modules.flatMap((m) => m.lessons).length)).toEqual([
      10, 12, 12, 12, 12, 12, 12, 12, 12,
    ]);
    const oldIds = old.flatMap((c) => c.modules.flatMap((m) => m.lessons.map((l) => l.id)));
    expect(ids.filter((id) => oldIds.includes(id))).toEqual([]);
    expect(COURSE_SLUGS).toHaveLength(10);
    expect(new Set(COURSE_SLUGS).size).toBe(10);
  });
  it("accepte le dixième slug et tous les précédents", () => {
    expect(
      progressInput.safeParse({
        courseSlug: "developper-entreprise-croissance-partenariats-marches",
        lessonId: "croissance-preparation",
      }).success,
    ).toBe(true);
    for (const courseSlug of COURSE_SLUGS)
      expect(
        progressInput.safeParse({ courseSlug, lessonId: "croissance-preparation" }).success,
      ).toBe(true);
    expect(
      progressInput.safeParse({ courseSlug: "unknown", lessonId: "croissance-preparation" })
        .success,
    ).toBe(false);
  });
  it("refuse une identité fournie par le demandeur", () =>
    expect(
      progressInput.safeParse({
        courseSlug: "developper-entreprise-croissance-partenariats-marches",
        lessonId: "croissance-preparation",
        userId: "other",
      }).success,
    ).toBe(false));
  it("corrige dix questions uniques et refuse les réponses absentes ou invalides", () => {
    expect(courseTenQuiz).toHaveLength(10);
    expect(new Set(courseTenQuiz.map((q) => q.id)).size).toBe(10);
    expect(courseTenResult(answers(10))).toMatchObject({
      correct: 10,
      complete: true,
      passed: true,
    });
    expect(courseTenResult({})).toMatchObject({ answered: 0, passed: false });
    expect(courseTenResult(Object.fromEntries(courseTenQuiz.map((q) => [q.id, 99])))).toMatchObject(
      { answered: 0, passed: false },
    );
  });
  it("réussit exactement à 70 pour cent", () =>
    expect(courseTenResult(answers(7))).toMatchObject({ correct: 7, passed: true }));
  it("échoue à 60 pour cent", () =>
    expect(courseTenResult(answers(6))).toMatchObject({ correct: 6, passed: false }));
  it("ne réussit pas avec sept bonnes réponses et trois absentes", () => {
    const partial = Object.fromEntries(courseTenQuiz.slice(0, 7).map((q) => [q.id, q.correct]));
    expect(courseTenResult(partial)).toMatchObject({ correct: 7, complete: false, passed: false });
  });
  it("calcule le restant de capacité du cas fictif sans masquer une surcharge", () => {
    expect(growthRemainingCapacity(40, 30, 8)).toBe(2);
    expect(growthRemainingCapacity(40, 30, 12)).toBe(-2);
  });
  it("calcule l’écart de trésorerie fictif au même moment", () => {
    expect(growthFundingGap(120, 90)).toBe(30);
    expect(growthFundingGap(120, 150)).toBe(0);
  });
  it("calcule 9 remises conformes sur 10 sans objectif recommandé", () =>
    expect(growthRate(9, 10)).toBe(90));
  it("ne fabrique pas de conformité sans base", () => expect(growthRate(0, 0)).toBeNull());
});
