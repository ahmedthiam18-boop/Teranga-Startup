import { describe, expect, it } from "vitest";
import {
  courseTwo,
  existenceDeclarationDays,
  finalQuiz,
  gradeQuiz,
  lessonProgress,
} from "@/lib/academy";

describe("Academy learning rules", () => {
  it("uses the DGID declaration deadline, not a processing promise", () => {
    expect(existenceDeclarationDays).toBe(20);
  });
  it("requires all quiz answers before correction", () => {
    expect(gradeQuiz(finalQuiz, {}).complete).toBe(false);
  });
  it("rejects out-of-range answers as incomplete", () => {
    expect(
      gradeQuiz(finalQuiz, Object.fromEntries(finalQuiz.map((q) => [q.id, 99]))).answered,
    ).toBe(0);
  });
  it("grades concrete correct and wrong answers", () => {
    const q = finalQuiz[0];
    if (!q) throw new Error("Missing quiz question");
    expect(gradeQuiz([q], { [q.id]: 1 }).correct).toBe(1);
    expect(gradeQuiz([q], { [q.id]: 0 }).correct).toBe(0);
  });
  it("counts each real lesson once and ignores unknown ids", () => {
    expect(lessonProgress(["activite", "activite", "unknown"])).toEqual({
      done: 1,
      total: 12,
      percent: 8,
    });
  });
  it("reaches full progress only for all twelve lessons", () => {
    expect(
      lessonProgress(courseTwo.modules.flatMap((m) => m.lessons.map((l) => l.id))).percent,
    ).toBe(100);
  });
});
