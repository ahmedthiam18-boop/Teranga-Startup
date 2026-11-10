import { describe, expect, it } from "vitest";
import {
  courseOne,
  courseOnePassPercent,
  courseOneProgress,
  courseOneQuiz,
  courseOneResult,
  thirtyDayPlan,
} from "@/lib/academy-one";

describe("Formation 1 pedagogical rules", () => {
  it("contains exactly five modules in the requested order", () => {
    expect(courseOne.modules.map((m) => m.id)).toEqual([
      "idee",
      "clients",
      "valeur",
      "modele",
      "action",
    ]);
  });
  it("requires ten final answers", () => {
    expect(courseOneQuiz).toHaveLength(10);
    expect(courseOneResult({}).complete).toBe(false);
  });
  it("passes at seven out of ten, using the internal 70 percent threshold", () => {
    expect(courseOnePassPercent).toBe(70);
    const answers = Object.fromEntries(
      courseOneQuiz.map((q, i) => [q.id, i < 7 ? q.correct : (q.correct + 1) % q.choices.length]),
    );
    expect(courseOneResult(answers)).toMatchObject({ correct: 7, complete: true, passed: true });
  });
  it("does not pass at six out of ten", () => {
    const answers = Object.fromEntries(
      courseOneQuiz.map((q, i) => [q.id, i < 6 ? q.correct : (q.correct + 1) % q.choices.length]),
    );
    expect(courseOneResult(answers)).toMatchObject({ correct: 6, complete: true, passed: false });
  });
  it("does not pass an incomplete attempt even with seven correct answers", () => {
    expect(
      courseOneResult(Object.fromEntries(courseOneQuiz.slice(0, 7).map((q) => [q.id, q.correct])))
        .passed,
    ).toBe(false);
  });
  it("rejects out of range answers", () => {
    expect(courseOneResult(Object.fromEntries(courseOneQuiz.map((q) => [q.id, 99]))).answered).toBe(
      0,
    );
  });
  it("counts lessons once and ignores foreign course ids", () => {
    expect(courseOneProgress(["entreprendre", "entreprendre", "activite"])).toEqual({
      done: 1,
      total: 10,
      percent: 10,
      modulesDone: 0,
    });
  });
  it("completes a module only after its two lessons", () => {
    expect(courseOneProgress(["entreprendre", "observer"]).modulesDone).toBe(1);
  });
  it("completes the five modules for all ten lessons", () => {
    expect(courseOneProgress(courseOne.modules.flatMap((m) => m.lessons.map((l) => l.id)))).toEqual(
      { done: 10, total: 10, percent: 100, modulesDone: 5 },
    );
  });
  it("covers the thirty day plan without gaps between stages", () => {
    expect(thirtyDayPlan.map((s) => s.period)).toEqual([
      "Jours 1 à 7",
      "Jours 8 à 14",
      "Jours 15 à 21",
      "Jours 22 à 30",
    ]);
  });
});
