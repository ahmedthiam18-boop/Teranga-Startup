import { channels } from "./schema";

export type MetricRow = {
  id: string;
  name: string;
  value: number;
  channel: string;
  classification: string;
  measured_at: string;
  source: string;
};
export type TaskRow = { id: string; channel: string; status: string; title: string };
export type CalendarRow = { id: string; task_id: string; planned_at: string };

export type MetricSummary = {
  key: string;
  name: string;
  channel: string;
  real: MetricRow | null;
  estimate: MetricRow | null;
  goal: MetricRow | null;
  progress: number | null;
};

const latest = (rows: MetricRow[]) =>
  rows.reduce<MetricRow | null>(
    (best, r) => (!best || r.measured_at > best.measured_at ? r : best),
    null,
  );

/** Groups manual measures by indicator+channel. Progress is computed ONLY from a real value and a goal (never from estimates). */
export function summarizeMetrics(metrics: MetricRow[], channel = "all"): MetricSummary[] {
  const groups = new Map<string, MetricRow[]>();
  for (const m of metrics) {
    if (channel !== "all" && m.channel !== channel) continue;
    const key = `${m.name.trim().toLowerCase()}|${m.channel}`;
    groups.set(key, [...(groups.get(key) ?? []), m]);
  }
  return [...groups.entries()]
    .map(([key, rows]) => {
      const real = latest(rows.filter((r) => r.classification === "real"));
      const estimate = latest(rows.filter((r) => r.classification === "estimate"));
      const goal = latest(rows.filter((r) => r.classification === "goal"));
      const progress =
        real &&
        goal &&
        goal.value > 0 &&
        real.measured_at === goal.measured_at &&
        real.source === goal.source
          ? Math.round((real.value / goal.value) * 100)
          : null;
      return {
        key,
        name: rows[0]?.name ?? "",
        channel: rows[0]?.channel ?? "",
        real,
        estimate,
        goal,
        progress,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name, "fr"));
}

export type ChannelPipeline = {
  channel: string;
  draft: number;
  pending: number;
  approved: number;
  rejected: number;
  executed: number;
  upcoming: number;
};

/** Per-network operational pipeline; upcoming = calendar dates within `days` from now. */
export function channelPipeline(
  tasks: TaskRow[],
  calendar: CalendarRow[],
  now = new Date(),
  days = 7,
): ChannelPipeline[] {
  const limit = now.getTime() + days * 86400000;
  return channels.map((channel) => {
    const own = tasks.filter((t) => t.channel === channel);
    const ids = new Set(own.map((t) => t.id));
    const count = (s: string) => own.filter((t) => t.status === s).length;
    const upcoming = calendar.filter(
      (c) =>
        ids.has(c.task_id) &&
        new Date(c.planned_at).getTime() >= now.getTime() &&
        new Date(c.planned_at).getTime() <= limit,
    ).length;
    return {
      channel,
      draft: count("draft"),
      pending: count("pending"),
      approved: count("approved"),
      rejected: count("rejected"),
      executed: count("executed"),
      upcoming,
    };
  });
}

/** Planned dates whose proposal is not approved yet: needs human attention before the date. */
export function unapprovedPlanned(tasks: TaskRow[], calendar: CalendarRow[], now = new Date()) {
  return calendar
    .filter((c) => new Date(c.planned_at) >= now)
    .map((c) => ({ entry: c, task: tasks.find((t) => t.id === c.task_id) }))
    .filter((x) => x.task && x.task.status !== "approved" && x.task.status !== "executed");
}
