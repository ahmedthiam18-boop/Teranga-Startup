import type { GrowthTask } from "./schema";

export const visualTemplates = {
  square: { label: "Post carré", width: 1080, height: 1080 },
  portrait: { label: "Portrait", width: 1080, height: 1350 },
  vertical: { label: "Story / Reel / TikTok", width: 1080, height: 1920 },
  carousel: { label: "Carrousel (pages carrées)", width: 1080, height: 1080 },
} as const;
export type VisualTemplate = keyof typeof visualTemplates;

/** TikTok is vertical short video only. */
export function templatesFor(channel: string): VisualTemplate[] {
  return channel === "TikTok" ? ["vertical"] : ["square", "portrait", "vertical", "carousel"];
}

export type Scene = {
  id: string;
  duration: number;
  screenText: string;
  voiceOver: string;
  subtitle: string;
  mediaUrl?: string;
  mediaKind?: "image" | "video";
};

export const clampDuration = (s: number) => Math.min(15, Math.max(1, Math.round(s) || 3));

/** Builds scenes from the draft script: lines like "Scène 1: ..." or paragraphs. */
export function scenesFromScript(body: string, makeId: (i: number) => string): Scene[] {
  const text = body.trim();
  if (!text) return [];
  const sceneParts = text.split(/\n(?=\s*(?:sc[eè]ne|plan)\s*\d+)/i).map((p) => p.trim());
  const parts = sceneParts.length > 1 ? sceneParts : text.split(/\n\s*\n/).map((p) => p.trim());
  return parts
    .filter(Boolean)
    .slice(0, 12)
    .map((part, i) => {
      const clean = part.replace(/^\s*(?:sc[eè]ne|plan)\s*\d+\s*[:.\-–]?\s*/i, "");
      const first = clean.split("\n")[0]?.trim() ?? "";
      return {
        id: makeId(i),
        duration: 3,
        screenText: first.slice(0, 90),
        voiceOver: clean.slice(0, 600),
        subtitle: first.slice(0, 120),
      };
    });
}

export function moveScene(scenes: Scene[], index: number, delta: -1 | 1): Scene[] {
  const target = index + delta;
  if (target < 0 || target >= scenes.length) return scenes;
  const next = [...scenes];
  const [item] = next.splice(index, 1);
  if (item) next.splice(target, 0, item);
  return next;
}

const stamp = (s: number) => {
  const ms = Math.round(s * 1000);
  const p = (n: number, l = 2) => String(n).padStart(l, "0");
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`;
};

export function toSrt(scenes: Scene[]): string {
  let t = 0;
  return scenes
    .map((s, i) => {
      const start = t;
      t += s.duration;
      return `${i + 1}\n${stamp(start)} --> ${stamp(t)}\n${s.subtitle || s.screenText}\n`;
    })
    .join("\n");
}

export function storyboardText(task: Pick<GrowthTask, "title" | "channel">, scenes: Scene[]) {
  const total = scenes.reduce((a, s) => a + s.duration, 0);
  return [
    `Storyboard 9:16 — ${task.title} (${task.channel})`,
    `Durée totale : ${total} s · Voix off à enregistrer ou importer (aucune synthèse vocale).`,
    ...scenes.map(
      (s, i) =>
        `\nScène ${i + 1} · ${s.duration} s\nTexte écran : ${s.screenText}\nVoix off : ${s.voiceOver}\nSous-titre : ${s.subtitle}\nMédia : ${s.mediaKind ? "fichier importé (local)" : "aucun"}`,
    ),
  ].join("\n");
}

/** No storage bucket is configured for Growth: media are never persisted to the cloud. */
export const mediaPersistence = { cloud: false, mode: "download-local" } as const;

/** First supported recorder type; never claims MP4 unless the browser supports it. */
export function pickVideoMime(isSupported: (t: string) => boolean): string | null {
  for (const t of ["video/mp4", "video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"])
    if (isSupported(t)) return t;
  return null;
}
export const extensionFor = (mime: string) => (mime.startsWith("video/mp4") ? "mp4" : "webm");

/** Studio may only start from a draft; transfers stay limited to approved revisions. */
export const videoEligible = (t: Pick<GrowthTask, "channel"> & { format?: string | null }) =>
  t.channel === "TikTok" || t.format === "Reel" || t.format === "Story";
