import { describe, expect, it } from "vitest";
import {
  clampDuration,
  extensionFor,
  mediaPersistence,
  moveScene,
  pickVideoMime,
  scenesFromScript,
  templatesFor,
  toSrt,
  videoEligible,
  visualTemplates,
} from "@/lib/growth/studio";

describe("growth studio", () => {
  it("dimensions", () => {
    expect(visualTemplates.square).toMatchObject({ width: 1080, height: 1080 });
    expect(visualTemplates.portrait).toMatchObject({ width: 1080, height: 1350 });
    expect(visualTemplates.vertical).toMatchObject({ width: 1080, height: 1920 });
  });
  it("TikTok vertical only", () => {
    expect(templatesFor("TikTok")).toEqual(["vertical"]);
    expect(templatesFor("LinkedIn")).toContain("carousel");
    expect(videoEligible({ channel: "LinkedIn", format: "Post" })).toBe(false);
    expect(videoEligible({ channel: "TikTok", format: "Reel" })).toBe(true);
  });
  it("builds scenes from script", () => {
    const s = scenesFromScript(
      "Scène 1: Accroche forte\nVoix\nScène 2: CTA inscription",
      (i) => `id${i}`,
    );
    expect(s.map((x) => x.screenText)).toEqual(["Accroche forte", "CTA inscription"]);
    expect(scenesFromScript("", String)).toEqual([]);
  });
  it("reorders and clamps", () => {
    const s = scenesFromScript("a\n\nb", (i) => `id${i}`);
    expect(moveScene(s, 0, 1).map((x) => x.id)).toEqual(["id1", "id0"]);
    expect(moveScene(s, 0, -1)).toBe(s);
    expect(clampDuration(40)).toBe(15);
    expect(clampDuration(0)).toBe(3);
  });
  it("srt timings", () => {
    const srt = toSrt([
      { id: "a", duration: 2, screenText: "x", voiceOver: "", subtitle: "Bonjour" },
      { id: "b", duration: 3, screenText: "y", voiceOver: "", subtitle: "" },
    ]);
    expect(srt).toContain("00:00:00,000 --> 00:00:02,000\nBonjour");
    expect(srt).toContain("00:00:02,000 --> 00:00:05,000\ny");
  });
  it("no cloud storage claimed, never fake MP4", () => {
    expect(mediaPersistence.cloud).toBe(false);
    expect(pickVideoMime((t) => t === "video/webm")).toBe("video/webm");
    expect(extensionFor("video/webm")).toBe("webm");
    expect(pickVideoMime(() => false)).toBeNull();
  });
});
