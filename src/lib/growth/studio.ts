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

/** Explicit saving uses private Growth storage; source layers remain local. */
export const mediaPersistence = { cloud: true, mode: "private-storage" } as const;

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

/** Safe margin of every exported visual, in pixels on a 1080 px wide canvas. */
export const VISUAL_MARGIN = 80;
export type Box = { x: number; y: number; w: number; h: number };
/** Editorial grid: official logo top-left, optional image block, text column, CTA anchored at the bottom margin. */
export function visualLayout(w: number, h: number, hasImage: boolean) {
  const m = VISUAL_MARGIN;
  const logo: Box = { x: m, y: m - 16, w: 252, h: 100 };
  const image: Box | null = hasImage
    ? { x: m, y: logo.y + logo.h + 44, w: w - 2 * m, h: Math.round(h * 0.4) }
    : null;
  const cta: Box = { x: m, y: h - m - 88, w: w - 2 * m, h: 88 };
  const top = image ? image.y + image.h + 56 : Math.max(logo.y + logo.h + 120, Math.round(h * 0.3));
  const text: Box = { x: m, y: top, w: w - 2 * m, h: cta.y - 48 - top };
  return { logo, image, text, cta };
}

/** Wraps text at the largest size that fits `maxLines`; the last line gets an ellipsis when it still overflows. */
export function fitLines(
  measure: (text: string, size: number) => number,
  text: string,
  maxWidth: number,
  maxLines: number,
  sizes: number[],
) {
  const words = text.trim().split(/\s+/).filter(Boolean);
  let best = { size: sizes[sizes.length - 1] ?? 32, lines: [] as string[], truncated: false };
  if (!words.length || maxLines < 1) return best;
  for (const size of sizes) {
    const lines: string[] = [];
    let line = "";
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (line && measure(test, size) > maxWidth) {
        lines.push(line);
        line = word;
      } else line = test;
    }
    lines.push(line);
    best = { size, lines, truncated: lines.length > maxLines };
    if (!best.truncated && lines.every((l) => measure(l, size) <= maxWidth)) return best;
  }
  const kept = best.lines.slice(0, maxLines);
  let last = `${kept[maxLines - 1] ?? ""}…`;
  while (last.length > 2 && measure(last, best.size) > maxWidth)
    last = `${last.slice(0, -2).trimEnd()}…`;
  kept[maxLines - 1] = last;
  return { size: best.size, lines: kept, truncated: true };
}
