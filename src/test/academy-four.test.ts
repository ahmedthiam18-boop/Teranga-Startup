import { describe, expect, it } from "vitest";
import {
  breakEvenUnits,
  businessPlanFields,
  closingCash,
  courseFour,
  courseFourPassPercent,
  courseFourProgress,
  courseFourQuiz,
  courseFourResult,
  financialThirtyDayPlan,
  grossMargin,
} from "@/lib/academy-four";
import { courseOne } from "@/lib/academy-one";
import { courseTwo } from "@/lib/academy";
import { courseThree } from "@/lib/academy-three";
import { mergeProgress, progressInput } from "@/lib/learning-progress";

const lessonIds = courseFour.modules.flatMap((module) =>
  module.lessons.map((lesson) => lesson.id),
);

describe("Formation 4 — contenu, calculs et progression", () => {
  it("contient six modules, douze leçons et six exercices avec corrigés", () => {
    expect(courseFour.modules).toHaveLength(6);
    expect(lessonIds).toHaveLength(12);
    expect(new Set(lessonIds).size).toBe(12);
    for (const module of courseFour.modules) {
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

  it("couvre toutes les parties demandées du business plan", () => {
    const text = JSON.stringify(courseFour).toLocaleLowerCase("fr");
    for (const topic of [
      "synthèse",
      "problème",
      "solution",
      "marché",
      "modèle économique",
      "stratégie commerciale",
      "organisation",
      "opérations",
      "investissements",
      "financement",
      "chiffre d’affaires",
      "charges",
      "trésorerie",
      "compte de résultat",
      "seuil de rentabilité",
    ])
      expect(text).toContain(topic);
  });

  it("identifie le cas et ses montants comme entièrement fictifs", () => {
    const text = JSON.stringify(courseFour).toLocaleLowerCase("fr");
    expect(text).toContain("entièrement fictif");
    expect(text).toContain("unités monétaires fictives");
    expect(text).not.toContain("taux de tva");
    expect(text).not.toContain("délai administratif garanti");
  });

  it("vérifie les calculs fictifs du cas : marge et seuil de 300 paniers", () => {
    expect(grossMargin(2500, 1500)).toBe(1000);
    expect(breakEvenUnits(300000, 2500, 1500)).toBe(300);
    expect(300 * 2500).toBe(750000);
    expect(300 * 1500 + 300000).toBe(750000);
  });

  it("arrondit le seuil à l’unité supérieure et refuse une marge non positive", () => {
    expect(breakEvenUnits(300001, 2500, 1500)).toBe(301);
    expect(breakEvenUnits(300000, 1500, 1500)).toBeNull();
    expect(breakEvenUnits(300000, 1400, 1500)).toBeNull();
  });

  it("calcule la trésorerie de clôture du cas fictif", () => {
    expect(closingCash(300000, 500000, 650000)).toBe(150000);
    expect(closingCash(150000, 0, 200000)).toBe(-50000);
  });

  it("exige dix réponses et applique le seuil pédagogique de 70 %", () => {
    expect(courseFourQuiz).toHaveLength(10);
    expect(courseFourPassPercent).toBe(70);
    expect(courseFourResult({}).complete).toBe(false);
    const answers = Object.fromEntries(
      courseFourQuiz.map((question) => [question.id, question.correct]),
    );
    expect(courseFourResult(answers)).toMatchObject({
      correct: 10,
      complete: true,
      passed: true,
    });
  });

  it("refuse six bonnes réponses et les choix invalides", () => {
    const six = Object.fromEntries(
      courseFourQuiz.map((question, index) => [
        question.id,
        index < 6 ? question.correct : (question.correct + 1) % question.choices.length,
      ]),
    );
    expect(courseFourResult(six).passed).toBe(false);
    expect(
      courseFourResult(Object.fromEntries(courseFourQuiz.map((question) => [question.id, 99])))
        .answered,
    ).toBe(0);
  });

  it("accepte la sauvegarde de la formation 4 et déduplique les leçons", () => {
    expect(
      progressInput.safeParse({
        courseSlug: "business-plan-previsionnel-financier",
        lessonId: "utilite-structure",
      }).success,
    ).toBe(true);
    expect(mergeProgress(lessonIds, ["utilite-structure", "utilite-structure", "inconnue"])).toEqual([
      "utilite-structure",
    ]);
    expect(courseFourProgress(lessonIds)).toEqual({
      done: 12,
      total: 12,
      percent: 100,
      modulesDone: 6,
    });
  });

  it("fournit le plan imprimable et conserve les formations 1 à 3", () => {
    expect(businessPlanFields).toHaveLength(10);
    expect(financialThirtyDayPlan).toHaveLength(4);
    expect(courseOne.modules.flatMap((module) => module.lessons)).toHaveLength(10);
    expect(courseTwo.modules.flatMap((module) => module.lessons)).toHaveLength(12);
    expect(courseThree.modules.flatMap((module) => module.lessons)).toHaveLength(12);
    expect(
      lessonIds.some((id) =>
        [...courseOne.modules, ...courseTwo.modules, ...courseThree.modules].some((module) =>
          module.lessons.some((lesson) => lesson.id === id),
        ),
      ),
    ).toBe(false);
  });
});
