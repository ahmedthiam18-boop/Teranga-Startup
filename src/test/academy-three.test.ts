import { describe, expect, it } from "vitest";
import {
  commercialThirtyDayPlan,
  courseThree,
  courseThreePassPercent,
  courseThreeProgress,
  courseThreeQuiz,
  courseThreeResult,
  marketStudyFields,
} from "@/lib/academy-three";
import { courseOne } from "@/lib/academy-one";
import { courseTwo } from "@/lib/academy";
import { mergeProgress, progressInput } from "@/lib/learning-progress";

const lessonIds = courseThree.modules.flatMap((module) =>
  module.lessons.map((lesson) => lesson.id),
);

describe("Formation 3 — contenu et progression", () => {
  it("contient six modules, douze leçons et six exercices rédigés", () => {
    expect(courseThree.modules).toHaveLength(6);
    expect(lessonIds).toHaveLength(12);
    expect(new Set(lessonIds).size).toBe(12);
    for (const module of courseThree.modules) {
      expect(module.lessons).toHaveLength(2);
      expect(module.exercise.prompt.length).toBeGreaterThan(100);
      expect(module.exercise.guide.length).toBeGreaterThan(100);
      for (const lesson of module.lessons) {
        expect(lesson.paragraphs).toHaveLength(3);
        expect(lesson.objective.length).toBeGreaterThan(30);
        expect(lesson.takeaway.length).toBeGreaterThan(30);
      }
    }
  });

  it("couvre les dix sujets demandés dans un parcours progressif", () => {
    const text = JSON.stringify(courseThree).toLocaleLowerCase("fr");
    for (const topic of [
      "marché",
      "segment",
      "demande",
      "concurren",
      "enquête",
      "questionnaire",
      "proposition de valeur",
      "positionnement",
      "stratégie commerciale",
      "distribution",
      "plan d’action",
    ])
      expect(text).toContain(topic);
  });

  it("exige dix réponses et applique le seuil pédagogique de 70 %", () => {
    expect(courseThreeQuiz).toHaveLength(10);
    expect(courseThreePassPercent).toBe(70);
    expect(courseThreeResult({}).complete).toBe(false);
    const seven = Object.fromEntries(
      courseThreeQuiz.map((question, index) => [
        question.id,
        index < 7 ? question.correct : (question.correct + 1) % question.choices.length,
      ]),
    );
    expect(courseThreeResult(seven)).toMatchObject({ correct: 7, complete: true, passed: true });
  });

  it("refuse le seuil avec six bonnes réponses ou une réponse invalide", () => {
    const six = Object.fromEntries(
      courseThreeQuiz.map((question, index) => [
        question.id,
        index < 6 ? question.correct : (question.correct + 1) % question.choices.length,
      ]),
    );
    expect(courseThreeResult(six).passed).toBe(false);
    expect(
      courseThreeResult(Object.fromEntries(courseThreeQuiz.map((question) => [question.id, 99])))
        .answered,
    ).toBe(0);
  });

  it("compte chaque leçon une fois et ignore les autres formations", () => {
    expect(courseThreeProgress(["perimetre-marche", "perimetre-marche", "activite"])).toEqual({
      done: 1,
      total: 12,
      percent: 8,
      modulesDone: 0,
    });
    expect(courseThreeProgress(["perimetre-marche", "segmentation-cible"]).modulesDone).toBe(1);
    expect(courseThreeProgress(lessonIds)).toEqual({
      done: 12,
      total: 12,
      percent: 100,
      modulesDone: 6,
    });
  });

  it("accepte la nouvelle formation dans la sauvegarde existante sans user_id client", () => {
    expect(
      progressInput.safeParse({
        courseSlug: "etude-de-marche-strategie-commerciale",
        lessonId: "perimetre-marche",
      }).success,
    ).toBe(true);
    expect(
      mergeProgress(lessonIds, ["inconnue", "segmentation-cible", "perimetre-marche"]),
    ).toEqual(["perimetre-marche", "segmentation-cible"]);
  });

  it("préserve le contenu et les identifiants des formations 1 et 2", () => {
    expect(courseOne.modules).toHaveLength(5);
    expect(courseOne.modules.flatMap((module) => module.lessons)).toHaveLength(10);
    expect(courseTwo.modules).toHaveLength(6);
    expect(courseTwo.modules.flatMap((module) => module.lessons)).toHaveLength(12);
    expect(lessonIds.some((id) => courseOne.modules.some((module) => module.id === id))).toBe(
      false,
    );
  });

  it("fournit une étude personnelle et un plan continu sur 30 jours", () => {
    expect(marketStudyFields).toHaveLength(9);
    expect(commercialThirtyDayPlan.map((step) => step.period)).toEqual([
      "Jours 1 à 7",
      "Jours 8 à 14",
      "Jours 15 à 21",
      "Jours 22 à 30",
    ]);
  });
});
