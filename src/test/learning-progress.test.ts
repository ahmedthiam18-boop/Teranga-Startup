import { describe, expect, it } from "vitest";
import { mergeProgress, progressInput } from "@/lib/learning-progress";

describe("progression des formations", () => {
  it("fusionne local et sauvegardé, sans doublon, dans l'ordre du cours", () =>
    expect(mergeProgress(["a", "b", "c"], ["c", "a"], ["a"])).toEqual(["a", "c"]));
  it("ignore les leçons inconnues", () => expect(mergeProgress(["a"], ["x"])).toEqual([]));
  it("refuse une formation inconnue", () =>
    expect(progressInput.safeParse({ courseSlug: "formation-3", lessonId: "a" }).success).toBe(
      false,
    ));
  it("refuse un identifiant de leçon invalide ou un user_id fourni", () => {
    expect(
      progressInput.safeParse({ courseSlug: "de-lidee-au-projet-entrepreneurial", lessonId: "<x>" })
        .success,
    ).toBe(false);
    expect(
      progressInput.safeParse({
        courseSlug: "de-lidee-au-projet-entrepreneurial",
        lessonId: "idee",
        userId: "u",
      }).success,
    ).toBe(false);
  });
});
