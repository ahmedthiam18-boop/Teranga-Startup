import { describe, expect, it } from "vitest";
import { deadlineReminderKeys, deadlineTier } from "@/lib/notifications";

const today = "2026-11-05";
const opp = { id: "o1", deadline: "2026-11-10", status: "published" };
const keys = (status: string, fav: string[] = []) =>
  deadlineReminderKeys([opp], fav, [{ opportunity_id: "o1", status }], today);

describe("rappels d'échéance", () => {
  it.each(["draft", "submitted", "under_review"])("inclut une candidature %s", (s) => {
    expect(keys(s)).toEqual(["deadline:o1:7"]);
  });
  it.each(["withdrawn", "rejected", "accepted"])("exclut une candidature %s", (s) => {
    expect(keys(s)).toEqual([]);
  });
  it("garde le favori si la candidature est retirée ou refusée", () => {
    expect(keys("withdrawn", ["o1"])).toEqual(["deadline:o1:7"]);
  });
  it("aucun rappel pour une candidature acceptée même en favori", () => {
    expect(keys("accepted", ["o1"])).toEqual([]);
  });
  it("un seul rappel quand l'opportunité est favorite et candidate", () => {
    expect(keys("submitted", ["o1"])).toEqual(["deadline:o1:7"]);
  });
  it("ignore une opportunité non publiée", () => {
    expect(deadlineReminderKeys([{ ...opp, status: "draft" }], ["o1"], [], today)).toEqual([]);
  });
  it("paliers J-14 / J-7 / J-1", () => {
    expect(deadlineTier("2026-11-19", today)).toBe(14);
    expect(deadlineTier("2026-11-13", today)).toBe(14);
    expect(deadlineTier("2026-11-12", today)).toBe(7);
    expect(deadlineTier("2026-11-07", today)).toBe(7);
    expect(deadlineTier("2026-11-06", today)).toBe(1);
    expect(deadlineTier("2026-11-05", today)).toBe(1);
    expect(deadlineTier("2026-11-20", today)).toBeNull();
    expect(deadlineTier("2026-11-04", today)).toBeNull();
  });
});
