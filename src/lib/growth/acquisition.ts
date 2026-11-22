import { channels, proposalSchema, type GrowthTask } from "./schema";

export const formats = ["Post", "Carrousel", "Reel", "Story"] as const;
export const pillars = [
  { value: "opportunites", label: "Opportunités vérifiées" },
  { value: "conseils", label: "Conseils pratiques" },
  { value: "portraits", label: "Parcours avec consentement" },
  { value: "fonctionnalites", label: "Outils TERANGA STARTUP" },
  { value: "communaute", label: "Communauté entrepreneuriale" },
  { value: "territoires", label: "Entreprendre dans les régions" },
] as const;
export const WEEKLY_TARGET = 6;
export function channelFormats(channel: string) {
  return channel === "TikTok" ? formats.filter((f) => f === "Reel") : [...formats];
}
export function draftFromTask(task: GrowthTask) {
  return proposalSchema.parse({ ...task, title: `${task.title.slice(0, 180)} — copie` });
}
export function approvedForTransfer(task: Pick<GrowthTask, "status" | "approved_at" | "body">) {
  return task.status === "approved" && Boolean(task.approved_at) && Boolean(task.body.trim());
}
export function transferText(task: GrowthTask) {
  return `${task.title}\n${task.channel} · ${task.format} · révision ${task.revision}\n\nAccroche : ${task.hook}\n\n${task.body}\n\nBrief visuel : ${task.visual_brief}\nCTA : ${task.cta_url || "Lien public à renseigner"}\n${task.hashtags}`;
}
type Metric = {
  channel: string;
  task_id: string | null;
  metric_kind: string;
  measured_at: string;
  source: string;
  value: number;
  classification: string;
  data_origin: string;
};
/** No aggregation across cumulative snapshots. Same content, source, date and channel only. */
export function comparableRate(
  metrics: Metric[],
  kind: "engagement" | "conversion",
  channel: string,
) {
  const numerator = kind === "engagement" ? "interactions" : "registrations";
  const denominator = kind === "engagement" ? "reach" : "clicks";
  const real = metrics.filter(
    (m) =>
      m.channel === channel &&
      m.classification === "real" &&
      m.data_origin === "manual" &&
      m.task_id,
  );
  const ordered = [...real].sort((a, b) => b.measured_at.localeCompare(a.measured_at));
  for (const n of ordered.filter((m) => m.metric_kind === numerator)) {
    const matches = real.filter(
      (m) =>
        m.task_id === n.task_id &&
        m.channel === n.channel &&
        m.measured_at === n.measured_at &&
        m.source === n.source &&
        m.metric_kind === denominator,
    );
    const numerators = real.filter(
      (m) =>
        m.task_id === n.task_id &&
        m.measured_at === n.measured_at &&
        m.source === n.source &&
        m.metric_kind === numerator,
    );
    const d = matches[0];
    if (matches.length === 1 && numerators.length === 1 && d && d.value > 0 && n.value <= d.value)
      return {
        value: Math.round((n.value / d.value) * 1000) / 10,
        date: n.measured_at,
        source: n.source,
        taskId: n.task_id,
      };
  }
  return null;
}
export function weekSlots(start: string) {
  const date = new Date(`${start}T00:00:00Z`);
  if (!Number.isFinite(date.getTime())) return [];
  const mondayOffset = (date.getUTCDay() + 6) % 7;
  date.setUTCDate(date.getUTCDate() - mondayOffset);
  return Array.from({ length: WEEKLY_TARGET }, (_, i) => {
    const day = new Date(date);
    day.setUTCDate(date.getUTCDate() + i);
    return day.toISOString().slice(0, 10);
  });
}
export { channels };
