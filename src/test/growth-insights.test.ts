import { describe, expect, it } from "vitest";
import { channelPipeline, summarizeMetrics, unapprovedPlanned } from "@/lib/growth/insights";

const m = (
  id: string,
  classification: string,
  value: number,
  measured_at: string,
  channel = "LinkedIn",
  name = "Abonnés",
) => ({ id, name, value, channel, classification, measured_at, source: "s" });

describe("summarizeMetrics", () => {
  it("computes progress only from latest real value and goal", () => {
    const [s] = summarizeMetrics([
      m("1", "real", 50, "2026-10-01"),
      m("2", "real", 80, "2026-11-01"),
      m("3", "goal", 200, "2026-11-01"),
    ]);
    expect(s!.real?.value).toBe(80);
    expect(s!.progress).toBe(40);
  });
  it("never derives progress from an estimate", () => {
    const [s] = summarizeMetrics([
      m("1", "estimate", 150, "2026-11-01"),
      m("2", "goal", 200, "2026-11-01"),
    ]);
    expect(s!.progress).toBeNull();
  });
  it("filters by channel and separates channels", () => {
    const rows = [m("1", "real", 1, "2026-11-01"), m("2", "real", 2, "2026-11-01", "Instagram")];
    expect(summarizeMetrics(rows)).toHaveLength(2);
    expect(summarizeMetrics(rows, "Instagram")[0]?.real?.value).toBe(2);
  });
  it("returns nothing without data", () => {
    expect(summarizeMetrics([])).toEqual([]);
  });
});

describe("channelPipeline", () => {
  const now = new Date("2026-11-06T12:00:00Z");
  const tasks = [
    { id: "a", channel: "LinkedIn", status: "pending", title: "A" },
    { id: "b", channel: "LinkedIn", status: "approved", title: "B" },
  ];
  const cal = [
    { id: "c1", task_id: "a", planned_at: "2026-11-08T09:00:00Z" },
    { id: "c2", task_id: "b", planned_at: "2026-12-20T09:00:00Z" },
  ];
  it("counts statuses and upcoming dates per network, always the 4 networks", () => {
    const p = channelPipeline(tasks, cal, now);
    expect(p.map((x) => x.channel)).toEqual(["LinkedIn", "Facebook", "Instagram", "TikTok"]);
    expect(p[0]).toMatchObject({ pending: 1, approved: 1, upcoming: 1 });
    expect(p[1]).toMatchObject({ pending: 0, upcoming: 0 });
  });
  it("flags future planned dates whose proposal is not approved", () => {
    expect(unapprovedPlanned(tasks, cal, now).map((x) => x.entry.id)).toEqual(["c1"]);
  });
});
